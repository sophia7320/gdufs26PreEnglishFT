import {
  units, unitById, unitTabs, readings, sidebarUnits, overview,
} from '../data/index.js';
import {
  state, save, toggleMap, getUnitProgress,
} from '../state.js';
import { esc, icon, bar, normalizeAnswer, progressRing } from '../utils.js';
import { ui } from '../uiState.js';

const TAB_DEFS = {
  background: { label: '背景先修', icon: 'book' },
  terms: { label: '核心术语', icon: 'layers' },
  core: { label: '必考词卡', icon: 'spark' },
  exam: { label: '出题示例', icon: 'lightbulb' },
  vocab: { label: '高频搭配', icon: 'fill' },
  quiz: { label: '本单元自测', icon: 'checkCircle' },
};

function tabCount(unit, key) {
  if (key === 'background') return unit.background.length;
  if (key === 'terms') return unit.terms.length;
  if (key === 'core') return unit.coreTerms.length;
  if (key === 'exam') return unit.examBlocks.length;
  if (key === 'vocab') return unit.highFreq.length;
  if (key === 'quiz') return unit.selfTest.length;
  return 0;
}

function unitTabsFor(unit) {
  return unitTabs[unit.id].map((key) => ({
    key,
    ...TAB_DEFS[key],
    count: tabCount(unit, key),
  }));
}

export const unitsView = {
  render() {
    const prog = getUnitProgress();
    return `<div class="view units-index-view">
      <header class="page-head">
        <div class="page-head-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>KNOWLEDGE MAP · 知识地图</div>
          <h1>六个单元，一条文化脉络</h1>
          <p>从餐桌到宫殿，从节令到笔墨，再到儒道思想与中医。按优先级铺开，每一卷都从背景、术语、考点一路深入到自测。</p>
        </div>
        <div class="page-head-progress">
          ${progressRing(prog.pct, 72, 5)}
          <div><strong>${prog.done} / ${prog.total}</strong><span>单元已完成</span></div>
        </div>
      </header>

      ${overview.priorityNote.map((p, groupIndex) => {
        const groupUnits = p.units.map((id) => unitById[id]).filter(Boolean);
        return `<section class="unit-group">
          <div class="group-head">
            <span class="group-rank">${p.rank === 4 ? '写' : `0${p.rank}`}</span>
            <div>
              <h2>${esc(p.label)}</h2>
              <p>${esc(p.text)}</p>
            </div>
          </div>
          <div class="unit-index-grid ${groupUnits.length === 1 ? 'single' : ''}">
            ${groupUnits.map((u) => {
              const done = Boolean(state.units[u.id]);
              const t = unitTabsFor(u);
              return `<article class="unit-index-card ${done ? 'is-done' : ''}" style="--uc:${u.color}">
                <div class="uic-top">
                  <span class="uic-seal">${u.glyph}</span>
                  <span class="uic-num">Unit ${u.num}</span>
                  <span class="uic-done">${icon(done ? 'checkCircle' : 'circle', 18)} ${done ? '已复习' : '未标记'}</span>
                </div>
                <div class="uic-title">
                  <h3><a href="#/unit/${u.id}/background">${esc(u.title)}</a></h3>
                  <span>${esc(u.en)}</span>
                </div>
                <p class="uic-desc">${esc(u.desc)}</p>
                <div class="uic-tags">
                  <span class="scope-pill">${esc(u.scope)}</span>
                  ${u.chapters.map((c) => `<span>${esc(c)}</span>`).join('')}
                </div>
                <div class="uic-bottom">
                  <div class="uic-meter">${bar(done ? 100 : 0, `${u.title} 学习进度`)}<small>${done ? '本单元已掌握' : `${t.length} 个学习层次`}</small></div>
                  <a class="btn btn-sm ${done ? 'btn-ghost' : 'btn-primary'}" href="#/unit/${u.id}/background">进入单元 ${icon('arrowRight', 15)}</a>
                </div>
                <div class="uic-quick">
                  ${t.map((x) => `<a href="#/unit/${u.id}/${x.key}">${esc(x.label)} <small>${x.count}</small></a>`).join('')}
                </div>
              </article>`;
            }).join('')}
          </div>
        </section>`;
      }).join('')}
    </div>`;
  },
};

function renderBackground(unit) {
  return `
    <div class="panel-head">
      <span class="kicker">CONTEXT FIRST</span>
      <h2>先读中文，再看英文词表</h2>
      <p>把文化逻辑理顺，英文术语才不是死记硬背。每一节可展开，读完后用右侧「本单元自测」检查。</p>
    </div>
    <div class="bg-accordion">
      ${unit.background.map((s, i) => `<details class="bg-section" ${i === 0 ? 'open' : ''}>
        <summary>
          <span class="bg-no">${String(i + 1).padStart(2, '0')}</span>
          <span class="bg-title">${esc(s.title.replace(/^[一二三四五六七八九十]+、/, ''))}</span>
          <span class="bg-chev">${icon('chevronDown', 18)}</span>
        </summary>
        <div class="prose">${s.html}</div>
      </details>`).join('')}
    </div>
    ${unit.hook ? `<div class="callout callout-accent"><div><span class="callout-label">记忆钩子</span><p>${esc(unit.hook)}</p></div></div>` : ''}
    ${unit.writing ? `<div class="callout callout-info"><div><span class="callout-label">写作提示</span><p>${esc(unit.writing)}</p></div></div>` : ''}`;
}

function renderTerms(unit) {
  return `
    <div class="panel-head panel-head-row">
      <div>
        <span class="kicker">KEY TERMS</span>
        <h2>核心术语：中文常识 → 课文英文</h2>
        <p>这些是选择题、翻译题与填空题的共同词库。${unit.terms.length} 张卡片，先认中文，再对应英文。</p>
      </div>
      <button class="btn btn-sm btn-ghost" data-action="toggle-terms-blur" aria-pressed="${ui.termsBlur}">
        ${icon(ui.termsBlur ? 'eye' : 'eyeOff', 16)} ${ui.termsBlur ? '显示释义' : '遮住自测'}
      </button>
    </div>
    <div class="term-grid ${ui.termsBlur ? 'is-blurred' : ''}">
      ${unit.terms.map((t, i) => `<article class="term-card" tabindex="0" style="--i:${i}">
        <span class="term-no">${String(i + 1).padStart(2, '0')}</span>
        <div class="term-cn">${esc(t.cn)}</div>
        <div class="term-en">${esc(t.en)}</div>
        ${t.ipa ? `<div class="term-ipa">${esc(t.ipa)}</div>` : ''}
        <div class="term-tip">${icon('lightbulb', 14)}<span>${esc(t.tip)}</span></div>
      </article>`).join('')}
    </div>`;
}

function renderCore(unit) {
  return `
    <div class="panel-head panel-head-row">
      <div>
        <span class="kicker">EXAM TERMS</span>
        <h2>必考词卡：${unit.coreTerms.length} 个考点词</h2>
        <p>每张卡含「考点提示」与「出题示例」。先自己回忆，再展开核对，别一眼把答案看完。</p>
      </div>
      <button class="btn btn-sm btn-ghost" data-action="toggle-all-details" data-target="coreDetails">${icon('layers', 16)} 全部展开</button>
    </div>
    ${unit.focusHtml ? `<div class="core-focus">
      <div class="core-focus-head"><span>${icon('target', 17)}</span><strong>本单元考点总览</strong></div>
      <div class="prose prose-tight">${unit.focusHtml}</div>
    </div>` : ''}
    <div class="core-list" id="coreDetails">
      ${unit.coreTerms.map((t, i) => `<details class="core-card">
        <summary>
          <span class="core-no">${String(i + 1).padStart(2, '0')}</span>
          <span class="core-main"><strong>${esc(t.term)}</strong>${t.ipa ? `<small class="core-ipa">${esc(t.ipa)}</small>` : ''}<em>${esc(t.meaning)}</em></span>
          <span class="core-chev">${icon('chevronDown', 18)}</span>
        </summary>
        <div class="core-body">
          ${t.point ? `<div class="core-row"><span class="core-tag">考点</span><p>${esc(t.point)}</p></div>` : ''}
          ${t.example ? `<div class="core-row core-row-example"><span class="core-tag">出题示例</span><p>${esc(t.example)}</p></div>` : ''}
        </div>
      </details>`).join('')}
    </div>`;
}

function renderExam(unit) {
  return `
    <div class="panel-head">
      <span class="kicker">HOW IT IS TESTED</span>
      <h2>出题示例：把知识变成题感</h2>
      <p>这些示例覆盖判断、单选、匹配、翻译与填空。看题干时先圈出关键词，再看为什么对、为什么错。</p>
    </div>
    <div class="exam-blocks">
      ${unit.examBlocks.map((b, i) => `<section class="exam-block">
        <div class="exam-block-head"><span class="exam-block-no">${String(i + 1).padStart(2, '0')}</span><h3>${esc(b.title)}</h3></div>
        <div class="prose prose-tight">${b.html}</div>
      </section>`).join('')}
    </div>
    <div class="next-step-card">
      <div>${icon('target', 22)}</div>
      <div><strong>想用整卷的方式检验？</strong><p>去专项训练做判断题、单项选择与选词填空，系统会即时批改并给出解析。</p></div>
      <a class="btn btn-primary btn-sm" href="#/practice">去刷题 ${icon('arrowRight', 15)}</a>
    </div>`;
}

function renderVocab(unit) {
  const known = unit.highFreq.filter((w) => state.vocabKnown[w.id]).length;
  const total = unit.highFreq.length;
  return `
    <div class="panel-head panel-head-row">
      <div>
        <span class="kicker">LANGUAGE FOCUS</span>
        <h2>高频词与固定搭配</h2>
        <p>选词填空的原词池。考前盖住中文，只读英文词与搭配；标记「已掌握」的词会同步到闪卡与总进度。</p>
      </div>
      <div class="hf-progress">
        <strong>${known}<small> / ${total}</small></strong>
        ${bar(total ? Math.round((known / total) * 100) : 0, '本单元高频词掌握进度')}
      </div>
    </div>
    <div class="hf-list">
      ${unit.highFreq.map((w) => {
        const isKnown = Boolean(state.vocabKnown[w.id]);
        return `<div class="hf-row ${isKnown ? 'is-known' : ''}">
          <button class="hf-toggle" data-action="toggle-vocab" data-id="${w.id}" aria-pressed="${isKnown}" title="${isKnown ? '标记为未掌握' : '标记为已掌握'}">${icon(isKnown ? 'checkCircle' : 'circle', 19)}</button>
          <div class="hf-word"><strong>${esc(w.word)}</strong>${w.ipa ? `<em class="hf-ipa">${esc(w.ipa)}</em>` : ''}<span>${esc(w.cn)}</span></div>
          <p class="hf-colloc">${esc(w.collocation)}</p>
        </div>`;
      }).join('')}
    </div>
    <div class="next-step-card">
      <div>${icon('cards', 22)}</div>
      <div><strong>用闪卡筛出不会的词</strong><p>翻面回忆中文和搭配，只留下「还不熟」的那一摞反复过。</p></div>
      <a class="btn btn-primary btn-sm" href="#/flashcards?deck=high&unit=${unit.id}">背本单元闪卡 ${icon('arrowRight', 15)}</a>
    </div>`;
}

function selftestProgress(unit) {
  const store = state.unitSelftest[unit.id] || {};
  let checked = 0, correct = 0;
  unit.selfTest.forEach((item, idx) => {
    const s = store[idx];
    if (!s || !s.checked) return;
    checked++;
    if (item.type === 'tf') {
      if (s.answer === item.answer) correct++;
    } else {
      const vals = s.values || [];
      if (item.answers.every((a, i) => normalizeAnswer(vals[i] || '') === normalizeAnswer(a))) correct++;
    }
  });
  return { checked, correct, total: unit.selfTest.length, store };
}

function renderSelftestItem(unit, item, idx, store) {
  const s = store[idx] || {};
  const isTf = item.type === 'tf';
  let correct = false;
  if (s.checked) {
    if (isTf) correct = s.answer === item.answer;
    else correct = item.answers.every((a, i) => normalizeAnswer(s.values?.[i] || '') === normalizeAnswer(a));
  }
  const cls = s.checked ? (correct ? 'is-correct' : 'is-wrong') : '';
  let body = '';
  if (isTf) {
    const chosen = s.answer;
    const trueCls = s.checked ? (item.answer === true ? 'is-answer' : '') : '';
    const falseCls = s.checked ? (item.answer === false ? 'is-answer' : '') : '';
    const chosenClsTrue = chosen === true ? (correct ? 'is-correct' : 'is-wrong') : '';
    const chosenClsFalse = chosen === false ? (correct ? 'is-correct' : 'is-wrong') : '';
    body = `<div class="selftest-tf">
      <button class="tf-option ${chosenClsTrue} ${trueCls}" data-action="selftest-tf" data-unit="${unit.id}" data-idx="${idx}" data-value="true" ${s.checked ? 'disabled' : ''}><strong>T</strong><span>正确</span></button>
      <button class="tf-option ${chosenClsFalse} ${falseCls}" data-action="selftest-tf" data-unit="${unit.id}" data-idx="${idx}" data-value="false" ${s.checked ? 'disabled' : ''}><strong>F</strong><span>错误</span></button>
      ${s.checked ? `<span class="selftest-mark ${correct ? 'ok' : 'bad'}">${icon(correct ? 'checkCircle' : 'x', 19)} ${correct ? '回答正确' : `正确答案：${item.answer ? 'T' : 'F'}`}</span>` : ''}
    </div>`;
  } else {
    body = `<div class="selftest-fill">
      ${item.answers.map((_, i) => `<input class="text-input" type="text" data-input="selftest" data-unit="${unit.id}" data-idx="${idx}" data-field="${i}" value="${esc(s.values?.[i] || '')}" placeholder="第 ${i + 1} 空" autocomplete="off" spellcheck="false" ${s.checked ? 'disabled' : ''} aria-label="第 ${i + 1} 空答案">`).join('')}
      ${s.checked
        ? `<span class="selftest-mark ${correct ? 'ok' : 'bad'}">${icon(correct ? 'checkCircle' : 'x', 19)} ${correct ? '回答正确' : `参考答案：${esc(item.answers.join(' / '))}`}</span>`
        : `<button class="btn btn-sm btn-primary" data-action="selftest-check" data-unit="${unit.id}" data-idx="${idx}">${icon('check', 15)} 检查答案</button>`}
    </div>`;
  }
  return `<li class="selftest-item ${cls}">
    <div class="selftest-meta">
      <span class="selftest-no">Q${idx + 1}</span>
      <span class="tag">${isTf ? '判断' : item.answers.length > 1 ? '两空填空' : '选词填空'}</span>
    </div>
    <p class="selftest-q">${esc(item.q)}</p>
    ${body}
    ${s.checked ? `<div class="selftest-explain"><span>解析</span><p>${esc(item.explain)}</p></div>` : ''}
  </li>`;
}

function renderQuiz(unit) {
  const prog = selftestProgress(unit);
  const allDone = prog.checked === prog.total && prog.total > 0;
  return `
    <div class="panel-head panel-head-row">
      <div>
        <span class="kicker">SELF CHECK</span>
        <h2>本单元自测</h2>
        <p>盖住答案做：判断直接点 T / F，填空输入英文原词（不区分大小写，连字符与空格等价）。</p>
      </div>
      <div class="selftest-summary">
        <strong>${prog.checked}<small> / ${prog.total}</small></strong>
        <span>${prog.checked ? `正确 ${prog.correct}` : '尚未作答'}</span>
        <button class="btn btn-sm ${ui.selftestReveal[unit.id] ? 'btn-primary' : 'btn-ghost'}" data-action="toggle-selftest-reveal" data-unit="${unit.id}" aria-pressed="${Boolean(ui.selftestReveal[unit.id])}">
          ${icon(ui.selftestReveal[unit.id] ? 'eyeOff' : 'eye', 15)} ${ui.selftestReveal[unit.id] ? '收起答案' : '查看答案解析'}
        </button>
        <button class="btn btn-sm btn-text" data-action="reset-selftest" data-unit="${unit.id}">${icon('refresh', 15)} 重做</button>
      </div>
    </div>
    <div class="selftest-progress">${bar(prog.total ? Math.round((prog.checked / prog.total) * 100) : 0, '自测完成进度')}</div>
    ${ui.selftestReveal[unit.id] ? `<div class="answer-key">
      <div class="answer-key-head"><span>${icon('eye', 16)} 本单元自测 · 答案与解析</span><button class="btn btn-sm btn-text" data-action="toggle-selftest-reveal" data-unit="${unit.id}">收起</button></div>
      <ol>
        ${unit.selfTest.map((item, idx) => `<li><span class="answer-key-no">Q${idx + 1}</span><div><strong>${item.type === 'tf' ? (item.answer ? 'T · 正确' : 'F · 错误') : esc(item.answers.join(' / '))}</strong><p>${esc(item.explain)}</p></div></li>`).join('')}
      </ol>
    </div>` : ''}
    <ol class="selftest-list">
      ${unit.selfTest.map((item, idx) => renderSelftestItem(unit, item, idx, prog.store)).join('')}
    </ol>
    ${allDone ? `<div class="selftest-result">
      ${icon('spark', 22)}
      <div><strong>本单元自测完成：${prog.correct} / ${prog.total} 正确</strong><p>${prog.correct === prog.total ? '漂亮。去专项训练看看跨单元题目，保持手感。' : '把错题对应的考点卡再展开看一遍，然后重做。'}</p></div>
      <a class="btn btn-primary btn-sm" href="#/practice">去专项训练 ${icon('arrowRight', 15)}</a>
    </div>` : ''}`;
}

function renderTabBody(unit, tab) {
  if (tab === 'background') return renderBackground(unit);
  if (tab === 'terms') return renderTerms(unit);
  if (tab === 'core') return renderCore(unit);
  if (tab === 'exam') return renderExam(unit);
  if (tab === 'vocab') return renderVocab(unit);
  if (tab === 'quiz') return renderQuiz(unit);
  return renderBackground(unit);
}

function renderAside(unit, tab) {
  const tabs = unitTabsFor(unit);
  const unitReadings = readings.filter((r) => r.unit === unit.id);
  const done = Boolean(state.units[unit.id]);
  return `
    <aside class="unit-aside">
      <div class="aside-card">
        <span class="aside-title">本单元导航</span>
        <nav class="aside-nav">
          ${tabs.map((t) => `<a href="#/unit/${unit.id}/${t.key}" class="${t.key === tab ? 'is-active' : ''}">
            ${icon(t.icon, 16)}<span>${esc(t.label)}</span><small>${t.count}</small>
          </a>`).join('')}
        </nav>
      </div>
      <div class="aside-hook" style="--uc:${unit.color}">
        <span class="aside-title">记忆钩子</span>
        <p>${esc(unit.hook)}</p>
      </div>
      ${unitReadings.length ? `<div class="aside-card">
        <span class="aside-title">对应课文全文</span>
        <div class="aside-reading-list">
          ${unitReadings.map((r) => `<a href="#/reading/${r.id}"><span class="aside-code">${r.id}</span><span><strong>${esc(r.title)}</strong><small>p.${r.pages} · ${r.paragraphCount} 段 · ${r.lineCount} 句</small></span>${icon('chevronRight', 14)}</a>`).join('')}
        </div>
      </div>` : ''}
      <div class="aside-cta">
        <span class="aside-title">学习状态</span>
        <p>${done ? '本单元已标记为掌握。记得用题库检验。' : '过完背景、词卡与自测后，把它标记为已复习。'}</p>
        <button class="btn ${done ? 'btn-ghost' : 'btn-primary'} btn-sm btn-block" data-action="toggle-unit" data-id="${unit.id}">
          ${icon(done ? 'checkCircle' : 'circle', 16)} ${done ? '已复习 · 点击取消' : '标记本单元已复习'}
        </button>
        <a class="btn btn-ghost btn-sm btn-block" href="#/practice">去专项训练 ${icon('arrowRight', 15)}</a>
      </div>
      <p class="aside-source">来源：${esc(unit.source)}</p>
    </aside>`;
}

export const unitView = {
  render(ctx) {
    const id = ctx.parts[1];
    const unit = unitById[id];
    if (!unit) {
      return `<div class="view not-found"><span class="big-seal">无</span><h1>没有找到这个单元</h1><p>请从知识地图重新进入。</p><a class="btn btn-primary" href="#/units">返回知识地图</a></div>`;
    }
    const allowed = unitTabs[unit.id];
    let tab = ctx.parts[2] || 'background';
    if (!allowed.includes(tab)) tab = 'background';
    const tabs = unitTabsFor(unit);
    const done = Boolean(state.units[unit.id]);
    const readingCount = readings.filter((r) => r.unit === unit.id).length;
    return `<div class="view unit-view" style="--uc:${unit.color}">
      <header class="unit-hero">
        <div class="unit-hero-copy">
          <div class="unit-breadcrumb"><a href="#/units">知识地图</a>${icon('chevronRight', 13)}<span>Unit ${unit.id}</span></div>
          <div class="unit-hero-eyebrow"><span class="hero-seal-sm">${unit.glyph}</span><span>Unit ${unit.num}</span><span class="dot-sep"></span><span>${esc(unit.priorityLabel)}</span><span class="dot-sep"></span><span>${esc(unit.scope)}</span></div>
          <h1>${esc(unit.title)}</h1>
          <div class="unit-en">${esc(unit.en)}</div>
          <p class="unit-tagline">${esc(unit.tagline)}</p>
          <p class="unit-desc">${esc(unit.desc)}</p>
          <div class="unit-chapters">${unit.chapters.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
        </div>
        <div class="unit-hero-side">
          <div class="unit-ring-card">
            ${progressRing(done ? 100 : 0, 92, 6)}
            <div class="unit-ring-text">
              <strong>${done ? '已掌握' : '待复习'}</strong>
              <span>${tabs.length} 个学习层次</span>
            </div>
          </div>
          <div class="unit-hero-actions">
            <button class="btn ${done ? 'btn-ghost' : 'btn-primary'} btn-block" data-action="toggle-unit" data-id="${unit.id}">
              ${icon(done ? 'checkCircle' : 'circle', 17)} ${done ? '已复习 · 点击取消' : '标记本单元已复习'}
            </button>
            <a class="btn btn-ghost btn-block" href="#/unit/${unit.id}/quiz">${icon('checkCircle', 16)} 直接自测</a>
          </div>
        </div>
      </header>
      <nav class="unit-tabs" aria-label="单元学习层次">
        ${tabs.map((t) => `<a href="#/unit/${unit.id}/${t.key}" class="unit-tab ${t.key === tab ? 'is-active' : ''}">
          ${icon(t.icon, 16)}<span>${esc(t.label)}</span><small>${t.count}</small>
        </a>`).join('')}
      </nav>
      <div class="with-aside">
        <div class="unit-panel">${renderTabBody(unit, tab)}</div>
        ${renderAside(unit, tab)}
      </div>
    </div>`;
  },
  actions: {
    'toggle-unit'(el, ctx) {
      const id = el.dataset.id || ctx.parts[1];
      const on = toggleMap('units', id);
      const u = unitById[id];
      ctx.toast(on ? `Unit ${id} 已标记为复习完成` : `已取消 Unit ${id} 的完成标记`);
      ctx.rerender({ preserveScroll: true });
    },
    'toggle-terms-blur'(el, ctx) {
      ui.termsBlur = !ui.termsBlur;
      ctx.rerender({ preserveScroll: true });
    },
    'toggle-all-details'(el) {
      const root = document.getElementById(el.dataset.target);
      if (!root) return;
      const all = [...root.querySelectorAll('details')];
      const shouldOpen = all.some((d) => !d.open);
      all.forEach((d) => { d.open = shouldOpen; });
      el.innerHTML = `${icon('layers', 16)} ${shouldOpen ? '全部收起' : '全部展开'}`;
    },
    'toggle-vocab'(el, ctx) {
      const on = toggleMap('vocabKnown', el.dataset.id);
      ctx.toast(on ? '已加入「已掌握」' : '已移出「已掌握」');
      ctx.rerender({ preserveScroll: true });
    },
    'selftest-tf'(el, ctx) {
      const uid = el.dataset.unit;
      const idx = Number(el.dataset.idx);
      const answer = el.dataset.value === 'true';
      if (!state.unitSelftest[uid]) state.unitSelftest[uid] = {};
      state.unitSelftest[uid][idx] = { answer, checked: true };
      save();
      ctx.rerender({ preserveScroll: true });
    },
    'selftest-check'(el, ctx) {
      const uid = el.dataset.unit;
      const idx = Number(el.dataset.idx);
      const unit = unitById[uid];
      const item = unit.selfTest[idx];
      if (!state.unitSelftest[uid]) state.unitSelftest[uid] = {};
      const existing = state.unitSelftest[uid][idx] || {};
      const values = item.answers.map((_, i) => existing.values?.[i] || '');
      state.unitSelftest[uid][idx] = { values, checked: true };
      save();
      ctx.rerender({ preserveScroll: true });
    },
    'toggle-selftest-reveal'(el, ctx) {
      const uid = el.dataset.unit;
      ui.selftestReveal[uid] = !ui.selftestReveal[uid];
      ctx.rerender({ preserveScroll: true });
    },
    'reset-selftest'(el, ctx) {
      const uid = el.dataset.unit;
      delete state.unitSelftest[uid];
      save();
      ctx.toast('已重置本单元自测');
      ctx.rerender({ preserveScroll: true });
    },
  },
  inputs: {
    selftest(el) {
      const uid = el.dataset.unit;
      const idx = Number(el.dataset.idx);
      const field = Number(el.dataset.field);
      if (!state.unitSelftest[uid]) state.unitSelftest[uid] = {};
      const existing = state.unitSelftest[uid][idx] || { values: [], checked: false };
      if (!existing.values) existing.values = [];
      existing.values[field] = el.value;
      state.unitSelftest[uid][idx] = existing;
    },
  },
};
