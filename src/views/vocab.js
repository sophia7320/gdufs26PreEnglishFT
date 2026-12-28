import {
  highFreqWords, termCards, cet4, classics, unitById, stats,
} from '../data/index.js';
import { state, save, toggleMap, getVocabProgress } from '../state.js';
import { esc, icon, bar, escapeRegExp, progressRing } from '../utils.js';
import { ui } from '../uiState.js';

const TABS = [
  { key: 'high', label: '高频词', en: 'Language Focus', icon: 'cards', count: highFreqWords.length, desc: '选词填空原词池' },
  { key: 'terms', label: '核心术语', en: 'Key Terms', icon: 'layers', count: termCards.length, desc: '中文常识 → 课文英文' },
  { key: 'cet4', label: 'CET-4+ 高阶词', en: 'Advanced', icon: 'book', count: cet4.length, desc: 'Unit 12A / B 超纲词汇' },
  { key: 'classics', label: '古话名言', en: 'Classics', icon: 'spark', count: classics.length, desc: '可写进作文的雅句' },
];

function highlight(text, query) {
  const safe = esc(text);
  const q = query.trim();
  if (!q) return safe;
  try {
    return safe.replace(new RegExp(`(${escapeRegExp(esc(q))})`, 'gi'), '<mark>$1</mark>');
  } catch {
    return safe;
  }
}

function matchText(hay, query) {
  if (!query.trim()) return true;
  return String(hay).toLowerCase().includes(query.trim().toLowerCase());
}

function unitOptions(tab) {
  if (tab === 'cet4') return [];
  if (tab === 'classics') {
    return [...new Set(classics.map((c) => c.code))];
  }
  const list = tab === 'high' ? highFreqWords : termCards;
  return [...new Set(list.map((x) => x.unit))];
}

function filterItems(tab, unit, query) {
  const inUnit = (u) => unit === 'all' || String(u) === String(unit);
  if (tab === 'high') {
    return highFreqWords.filter((w) => inUnit(w.unit) && matchText(`${w.word} ${w.ipa || ''} ${w.cn} ${w.collocation}`, query));
  }
  if (tab === 'terms') {
    return termCards.filter((t) => inUnit(t.unit) && matchText(`${t.cn} ${t.en} ${t.ipa || ''} ${t.tip}`, query));
  }
  if (tab === 'cet4') {
    return cet4.filter((w) => matchText(`${w.word} ${w.ipa || ''} ${w.cn} ${w.en} ${w.pos}`, query));
  }
  return classics.filter((c) => inUnit(c.code) && matchText(`${c.en} ${c.note} ${c.code}`, query));
}

function renderHighCards(items, query) {
  if (!items.length) return emptyResult();
  return `<div class="vocab-cards">
    ${items.map((w) => {
      const u = unitById[w.unit];
      const known = Boolean(state.vocabKnown[w.id]);
      return `<article class="vocab-card ${known ? 'is-known' : ''}" style="--uc:${u?.color || 'var(--accent)'}">
        <div class="vc-top">
          <a class="unit-badge" href="#/unit/${w.unit}/vocab">Unit ${w.unit} · ${esc(u?.title || '')}</a>
          <button class="vc-know ${known ? 'is-on' : ''}" data-action="toggle-vocab-word" data-id="${w.id}" aria-pressed="${known}" title="${known ? '移出已掌握' : '标记为已掌握'}">${icon(known ? 'checkCircle' : 'circle', 20)}</button>
        </div>
        <h3>${highlight(w.word, query)}</h3>
        ${w.ipa ? `<div class="vc-ipa">${esc(w.ipa)}</div>` : ''}
        <div class="vc-cn">${highlight(w.cn, query)}</div>
        <p class="vc-colloc">${icon('arrowRight', 13)}<span>${highlight(w.collocation, query)}</span></p>
      </article>`;
    }).join('')}
  </div>`;
}

function renderTermCards(items, query) {
  if (!items.length) return emptyResult();
  return `<div class="vocab-cards term-vocab-cards">
    ${items.map((t) => {
      const u = unitById[t.unit];
      const known = Boolean(state.termsKnown[t.key]);
      return `<article class="vocab-card term-vocab-card ${known ? 'is-known' : ''}" style="--uc:${u?.color || 'var(--accent)'}">
        <div class="vc-top">
          <a class="unit-badge" href="#/unit/${t.unit}/terms">Unit ${t.unit} · ${esc(u?.title || '')}</a>
          <button class="vc-know ${known ? 'is-on' : ''}" data-action="toggle-term-known" data-key="${t.key}" aria-pressed="${known}" title="${known ? '移出已掌握' : '标记为已掌握'}">${icon(known ? 'checkCircle' : 'circle', 20)}</button>
        </div>
        <div class="vc-term-cn">${highlight(t.cn, query)}</div>
        <h3>${highlight(t.en, query)}</h3>
        ${t.ipa ? `<div class="vc-ipa vc-term-ipa">${esc(t.ipa)}</div>` : ''}
        <p class="vc-tip">${highlight(t.tip, query)}</p>
      </article>`;
    }).join('')}
  </div>`;
}

function renderCet4(items, query) {
  if (!items.length) return emptyResult();
  return `<div class="cet-list">
    <div class="cet-head-row"><span>No.</span><span>词汇</span><span>中文</span><span>English definition</span></div>
    ${items.map((w) => `<div class="cet-row">
      <span class="cet-no">${String(w.no).padStart(3, '0')}</span>
      <div class="cet-word"><strong>${highlight(w.word, query)}</strong><span class="cet-meta"><em>${esc(w.pos)}</em>${w.ipa ? `<span class="cet-ipa">${esc(w.ipa)}</span>` : ''}</span></div>
      <div class="cet-cn">${highlight(w.cn, query)}</div>
      <div class="cet-en">${highlight(w.en, query)}</div>
    </div>`).join('')}
  </div>`;
}

function renderClassics(items, query) {
  if (!items.length) return emptyResult();
  return `<div class="classic-grid">
    ${items.map((c) => `<article class="classic-card">
      <span class="classic-code">${esc(c.code)}</span>
      <blockquote>${highlight(c.en, query)}</blockquote>
      <p>${highlight(c.note, query)}</p>
    </article>`).join('')}
  </div>`;
}

function emptyResult() {
  return `<div class="vocab-empty">${icon('search', 28)}<strong>没有匹配的词条</strong><p>换个关键词，或清除筛选再看。</p><button class="btn btn-sm btn-ghost" data-action="vocab-clear">清除搜索</button></div>`;
}

function renderVocabResults() {
  const { tab, unit, query } = ui.vocab;
  const items = filterItems(tab, unit, query);
  if (tab === 'high') return renderHighCards(items, query);
  if (tab === 'terms') return renderTermCards(items, query);
  if (tab === 'cet4') return renderCet4(items, query);
  return renderClassics(items, query);
}

function resultCount() {
  const { tab, unit, query } = ui.vocab;
  return filterItems(tab, unit, query).length;
}

function updateVocabResultsDom() {
  const box = document.getElementById('vocabResults');
  const count = document.getElementById('vocabResultCount');
  if (box) box.innerHTML = renderVocabResults();
  if (count) count.textContent = String(resultCount());
}

function renderChips(tab) {
  const opts = unitOptions(tab);
  if (!opts.length) return '';
  const allLabel = tab === 'classics' ? '全部出处' : '全部单元';
  return `<div class="filter-chips" role="group" aria-label="按单元筛选">
    <button class="chip ${ui.vocab.unit === 'all' ? 'is-active' : ''}" data-action="vocab-unit" data-unit="all">${allLabel}</button>
    ${opts.map((u) => {
      const label = tab === 'classics' ? u : `Unit ${u}`;
      return `<button class="chip ${String(ui.vocab.unit) === String(u) ? 'is-active' : ''}" data-action="vocab-unit" data-unit="${u}">${esc(label)}</button>`;
    }).join('')}
  </div>`;
}

export const vocabView = {
  render(ctx) {
    const routeTab = ctx.query.get('tab') || 'high';
    const routeQ = ctx.query.get('q') || '';
    const routeKey = `${ctx.path}|${routeTab}|${routeQ}`;
    if (ui.vocab.lastRouteKey !== routeKey) {
      const tabChanged = ui.vocab.tab !== routeTab;
      ui.vocab.tab = TABS.some((t) => t.key === routeTab) ? routeTab : 'high';
      ui.vocab.query = routeQ;
      if (tabChanged) ui.vocab.unit = 'all';
      ui.vocab.lastRouteKey = routeKey;
    }
    const tab = ui.vocab.tab;
    const progress = getVocabProgress();
    const tabDef = TABS.find((t) => t.key === tab) || TABS[0];
    return `<div class="view vocab-view">
      <header class="page-head page-head-vocab">
        <div class="page-head-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>VOCABULARY · 词汇手册</div>
          <h1>把词背成条件反射</h1>
          <p>高频词负责选词填空，核心术语负责单选与翻译，CET-4+ 高阶词补足 Text A/B 阅读，古话名言让作文多一句亮色。</p>
        </div>
        <div class="page-head-progress">
          ${progressRing(progress.pct, 72, 5)}
          <div><strong>${progress.done}<small> / ${progress.total}</small></strong><span>高频词已掌握</span></div>
        </div>
      </header>

      <nav class="vocab-tabs" aria-label="词汇分类">
        ${TABS.map((t) => `<a class="vocab-tab ${t.key === tab ? 'is-active' : ''}" href="#/vocab?tab=${t.key}">
          <span class="vt-icon">${icon(t.icon, 20)}</span>
          <span class="vt-text"><strong>${t.label}</strong><small>${t.desc}</small></span>
          <span class="vt-count">${t.count}</span>
        </a>`).join('')}
      </nav>

      <div class="vocab-toolbar">
        <div class="vocab-search-wrap">
          ${icon('search', 18)}
          <input id="vocabSearch" class="vocab-search" type="search" data-input="vocab-search" value="${esc(ui.vocab.query)}" placeholder="搜索英文、中文或固定搭配…" autocomplete="off" aria-label="搜索词汇">
          ${ui.vocab.query ? `<button class="vocab-clear" data-action="vocab-clear" aria-label="清除搜索">${icon('x', 15)}</button>` : ''}
        </div>
        ${renderChips(tab)}
      </div>

      <div class="vocab-status-row">
        <div class="vocab-current-cat"><span class="kicker">${tabDef.en}</span><strong>${tabDef.label}</strong><span>· 共 <b id="vocabResultCount">${resultCount()}</b> 条</span></div>
        <div class="vocab-status-actions">
          ${tab === 'high' ? `<a class="btn btn-sm btn-primary" href="#/flashcards?deck=high&unit=${ui.vocab.unit}">${icon('cards', 16)} 用闪卡背这组</a>` : ''}
          ${tab === 'terms' ? `<a class="btn btn-sm btn-primary" href="#/flashcards?deck=terms&unit=${ui.vocab.unit}">${icon('cards', 16)} 用闪卡背术语</a>` : ''}
        </div>
      </div>

      <div id="vocabResults" class="vocab-results">${renderVocabResults()}</div>

      ${tab === 'cet4' ? `<div class="callout callout-info vocab-note">${icon('info', 18)}<div><strong>165 条 CET-4+ 词汇</strong><p>来源：Text A 儒家思想 / Text B 道家思想超出 CET-4 难度的词汇与表达。原表编号 22、25 缺失，按原表保留。</p></div></div>` : ''}
    </div>`;
  },
  actions: {
    'toggle-vocab-word'(el, ctx) {
      const on = toggleMap('vocabKnown', el.dataset.id);
      ctx.toast(on ? '已标记为掌握' : '已移出已掌握');
      ctx.rerender({ preserveScroll: true });
    },
    'toggle-term-known'(el, ctx) {
      const on = toggleMap('termsKnown', el.dataset.key);
      ctx.toast(on ? '术语已标记为掌握' : '已移出已掌握');
      ctx.rerender({ preserveScroll: true });
    },
    'vocab-unit'(el, ctx) {
      ui.vocab.unit = el.dataset.unit;
      ctx.rerender({ preserveScroll: true });
    },
    'vocab-clear'(el, ctx) {
      ui.vocab.query = '';
      const input = document.getElementById('vocabSearch');
      if (input) input.value = '';
      ctx.rerender({ preserveScroll: true });
    },
  },
  inputs: {
    'vocab-search'(el) {
      ui.vocab.query = el.value;
      updateVocabResultsDom();
      const clear = document.querySelector('.vocab-clear');
      const wrap = el.closest('.vocab-search-wrap');
      if (wrap) {
        if (el.value && !clear) {
          wrap.insertAdjacentHTML('beforeend', `<button class="vocab-clear" data-action="vocab-clear" aria-label="清除搜索">${icon('x', 15)}</button>`);
        } else if (!el.value && clear) {
          clear.remove();
        }
      }
    },
  },
};

/* ------------------------------ Flashcards ------------------------------ */

function buildDeck(deckName, unit) {
  if (deckName === 'terms') {
    const list = termCards.filter((t) => unit === 'all' || String(t.unit) === String(unit));
    return list.map((t) => ({
      id: t.key,
      unit: t.unit,
      knownMap: 'termsKnown',
      hint: '说出英文术语与考点',
      front: t.cn,
      frontSmall: '中文术语',
      frontIpa: '',
      backMain: t.en,
      backIpa: t.ipa || '',
      backSub: t.tip,
    }));
  }
  const list = highFreqWords.filter((w) => unit === 'all' || String(w.unit) === String(unit));
  return list.map((w) => ({
    id: w.id,
    unit: w.unit,
    knownMap: 'vocabKnown',
    hint: '说出中文与固定搭配',
    front: w.word,
    frontSmall: 'English word',
    frontIpa: w.ipa || '',
    backMain: w.cn,
    backIpa: w.ipa || '',
    backSub: w.collocation,
  }));
}

function deckUnits(deckName) {
  const list = deckName === 'terms' ? termCards : highFreqWords;
  return [...new Set(list.map((x) => String(x.unit)))];
}

function renderFlashControl(deckName, unit) {
  const opts = deckUnits(deckName);
  return `<div class="flash-controls">
    <div class="seg-control">
      <a class="${deckName === 'high' ? 'is-active' : ''}" href="#/flashcards?deck=high&unit=all">${icon('cards', 16)} 高频词 <small>${stats.highFreq}</small></a>
      <a class="${deckName === 'terms' ? 'is-active' : ''}" href="#/flashcards?deck=terms&unit=all">${icon('layers', 16)} 核心术语 <small>${stats.terms}</small></a>
    </div>
    <div class="filter-chips">
      <a class="chip ${unit === 'all' ? 'is-active' : ''}" href="#/flashcards?deck=${deckName}&unit=all">全部</a>
      ${opts.map((u) => `<a class="chip ${String(unit) === u ? 'is-active' : ''}" href="#/flashcards?deck=${deckName}&unit=${u}">Unit ${u}</a>`).join('')}
    </div>
  </div>`;
}

export const flashcardsView = {
  render(ctx) {
    let deckName = ctx.query.get('deck') === 'terms' ? 'terms' : 'high';
    let unit = ctx.query.get('unit') || 'all';
    if (!['all', ...deckUnits(deckName)].includes(String(unit))) {
      unit = 'all';
    }
    const key = `${deckName}-${unit}`;
    if (ui.flash.lastKey !== key) {
      ui.flash.lastKey = key;
      ui.flash.deck = deckName;
      ui.flash.unit = unit;
      ui.flash.index = 0;
      ui.flash.flipped = false;
      ui.flash.done = false;
      ui.flash.knownRound = 0;
    }
    const deck = buildDeck(deckName, unit);
    const total = deck.length;
    const index = Math.min(ui.flash.index || 0, Math.max(0, total - 1));
    const known = deck.filter((c) => state[c.knownMap][c.id]).length;
    const pct = total ? Math.round((known / total) * 100) : 0;
    let stage = '';
    if (!total) {
      stage = `<div class="flash-empty">${icon('cards', 34)}<h2>这一组暂时没有卡片</h2><p>换一个单元，或回到「全部」。</p><a class="btn btn-primary" href="#/flashcards?deck=${deckName}&unit=all">看全部卡片</a></div>`;
    } else if (ui.flash.done) {
      stage = `<div class="flash-done">
        ${progressRing(100, 96, 6)}
        <span class="kicker">ROUND COMPLETE</span>
        <h2>这一轮过完了</h2>
        <p>本轮标记认识 <strong>${ui.flash.knownRound || 0}</strong> 张；当前整组已掌握 <strong>${known} / ${total}</strong> 张。</p>
        <div class="flash-done-actions">
          <button class="btn btn-primary" data-action="flash-restart">${icon('refresh', 16)} 再来一轮</button>
          <a class="btn btn-ghost" href="#/vocab?tab=${deckName === 'terms' ? 'terms' : 'high'}">回词汇表</a>
        </div>
      </div>`;
    } else {
      const card = deck[index];
      const u = unitById[card.unit];
      stage = `<div class="flash-card-wrap">
        <button class="flash-card ${ui.flash.flipped ? 'is-flipped' : ''}" data-action="flash-flip" aria-label="点击翻面" style="--uc:${u?.color || 'var(--accent)'}">
          <span class="flash-card-inner">
            <span class="flash-face flash-front">
              <span class="flash-face-top"><span class="unit-badge">Unit ${card.unit} · ${esc(u?.title || '')}</span><span class="flash-count">${index + 1} / ${total}</span></span>
              <span class="flash-hint">${esc(card.hint)}</span>
              <span class="flash-front-main">${esc(card.front)}</span>
              ${card.frontIpa ? `<span class="flash-front-ipa">${esc(card.frontIpa)}</span>` : ''}
              <span class="flash-front-small">${esc(card.frontSmall)}</span>
              <span class="flash-tap">${icon('refresh', 15)} 点击卡片翻面</span>
            </span>
            <span class="flash-face flash-back">
              <span class="flash-face-top"><span class="unit-badge">Unit ${card.unit} · ${esc(u?.title || '')}</span><span class="flash-count">${index + 1} / ${total}</span></span>
              <span class="flash-hint">答案</span>
              <span class="flash-back-main">${esc(card.backMain)}</span>
              ${card.backIpa ? `<span class="flash-back-ipa">${esc(card.backIpa)}</span>` : ''}
              <span class="flash-back-sub">${esc(card.backSub)}</span>
              <span class="flash-tap">点击卡片翻回</span>
            </span>
          </span>
        </button>
        <div class="flash-actions">
          <button class="btn btn-ghost flash-again" data-action="flash-again">${icon('arrowLeft', 17)} 再练一次</button>
          <button class="btn btn-primary flash-know" data-action="flash-known">认识了 ${icon('check', 17)}</button>
        </div>
        <p class="flash-kbd-hint">空格键翻面 · 左箭头再练 · 右箭头认识</p>
      </div>`;
    }
    return `<div class="view flashcards-view">
      <header class="page-head page-head-compact">
        <div class="page-head-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>FLASHCARDS · 闪卡记忆</div>
          <h1>一张一张，把不会的筛出去</h1>
          <p>先自己回忆，再翻面核对；认识的点「认识了」，不熟的留在下一轮。</p>
        </div>
        <div class="page-head-progress">
          ${progressRing(pct, 72, 5)}
          <div><strong>${known}<small> / ${total}</small></strong><span>本组已掌握</span></div>
        </div>
      </header>

      ${renderFlashControl(deckName, unit)}

      <div class="flash-progress-row">
        <span>本组进度</span>
        ${bar(total ? Math.round(((index + (ui.flash.done ? 1 : 0)) / total) * 100) : 0, '本轮闪卡进度')}
        <strong>${ui.flash.done ? total : index + 1} / ${total}</strong>
      </div>

      <div class="flash-stage">${stage}</div>
    </div>`;
  },
  actions: {
    'flash-flip'(el, ctx) {
      if (ui.flash.done) return;
      ui.flash.flipped = !ui.flash.flipped;
      ctx.rerender({ preserveScroll: true });
    },
    'flash-known'(el, ctx) {
      const deck = buildDeck(ui.flash.deck, ui.flash.unit);
      const card = deck[ui.flash.index];
      if (card) {
        if (!state[card.knownMap][card.id]) {
          state[card.knownMap][card.id] = true;
          ui.flash.knownRound = (ui.flash.knownRound || 0) + 1;
          save();
        }
        advanceFlash(ctx);
      }
    },
    'flash-again'(el, ctx) {
      advanceFlash(ctx);
    },
    'flash-restart'(el, ctx) {
      ui.flash.index = 0;
      ui.flash.flipped = false;
      ui.flash.done = false;
      ui.flash.knownRound = 0;
      ctx.rerender({ preserveScroll: true });
    },
  },
  keydown(e, ctx) {
    if (e.target.matches('input, textarea, select')) return;
    if (e.key === ' ') {
      e.preventDefault();
      if (!ui.flash.done) {
        ui.flash.flipped = !ui.flash.flipped;
        ctx.rerender({ preserveScroll: true });
      }
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const deck = buildDeck(ui.flash.deck, ui.flash.unit);
      const card = deck[ui.flash.index];
      if (card && !ui.flash.done) {
        if (!state[card.knownMap][card.id]) {
          state[card.knownMap][card.id] = true;
          ui.flash.knownRound = (ui.flash.knownRound || 0) + 1;
          save();
        }
        advanceFlash(ctx);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (!ui.flash.done) advanceFlash(ctx);
    }
  },
};

function advanceFlash(ctx) {
  const deck = buildDeck(ui.flash.deck, ui.flash.unit);
  if (!deck.length) return;
  if (ui.flash.index + 1 >= deck.length) {
    ui.flash.done = true;
    ui.flash.flipped = false;
  } else {
    ui.flash.index += 1;
    ui.flash.flipped = false;
  }
  ctx.rerender({ preserveScroll: true });
}
