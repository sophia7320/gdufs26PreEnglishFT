import {
  essays, essayById, essayIntroHtml, essayPhrases, matrix, overview, mockWriting, unitById,
} from '../data/index.js';
import { state, toggleMap, getEssayProgress } from '../state.js';
import { esc, icon, mdToHtml, bar, progressRing } from '../utils.js';
import { ui } from '../uiState.js';

const MATRIX_META = {
  饮食: { unit: '2', glyph: '食' },
  建筑: { unit: '5', glyph: '筑' },
  节日: { unit: '7', glyph: '节' },
  书画: { unit: '9', glyph: '画' },
  哲学: { unit: '12', glyph: '哲' },
  '中医（写作例证）': { unit: '11', glyph: '医' },
};

function essayCard(e) {
  const done = Boolean(state.essaysMastered[e.id]);
  return `<article class="essay-card ${done ? 'is-done' : ''}">
    <div class="essay-card-top">
      <span class="essay-no">${e.id}</span>
      <span class="essay-words">${e.fullWords} 词</span>
      <button class="essay-check ${done ? 'is-on' : ''}" data-action="toggle-essay-mastered" data-id="${e.id}" aria-pressed="${done}" title="${done ? '取消已背标记' : '标记为已背'}">${icon(done ? 'checkCircle' : 'circle', 19)}</button>
    </div>
    <a class="essay-card-link" href="#/writing/${e.id}">
      <h3>${esc(e.title)}</h3>
      <span class="essay-takeaway">${esc(e.takeaway)}</span>
      <p class="essay-question">${esc(e.question)}</p>
      <span class="essay-more">读范文 ${icon('arrowRight', 15)}</span>
    </a>
  </article>`;
}

function matrixSection() {
  return `<section class="section" id="matrix">
    <div class="section-head">
      <div>
        <span class="kicker">COMPARISON MATRIX</span>
        <h2>中西对比与写作素材矩阵</h2>
        <p>题目二「跨文化对比 / 思辨论述」的快速提取表：每个主题抓特点、例证、儒道落点与英文表达。</p>
      </div>
    </div>
    <div class="matrix-grid">
      ${matrix.map((m) => {
        const meta = MATRIX_META[m.title] || { unit: '', glyph: '文' };
        const u = meta.unit ? unitById[meta.unit] : null;
        const color = u?.color || '#8a6a4a';
        return `<article class="matrix-card" style="--uc:${color}">
          <div class="matrix-card-head">
            <span class="matrix-seal">${meta.glyph}</span>
            <h3>${esc(m.title)}</h3>
            ${u ? `<a class="matrix-unit-link" href="#/unit/${meta.unit}/background">Unit ${meta.unit} ${icon('arrowUpRight', 13)}</a>` : ''}
          </div>
          <div class="matrix-body">
            <div class="matrix-row"><span>中国特点 / 例证</span><p>${esc(m['中国特点／例证'] || '')}</p></div>
            <div class="matrix-row"><span>可比对象 / 材料边界</span><p>${esc(m['可比对象／材料边界'] || '')}</p></div>
            <div class="matrix-row matrix-row-highlight"><span>儒道落点</span><p>${esc(m['儒道落点'] || '')}</p></div>
            <div class="matrix-row matrix-row-en"><span>英文可用表达</span><p><code>${esc(m['英文可用表达'] || '')}</code></p></div>
          </div>
        </article>`;
      }).join('')}
    </div>
  </section>`;
}

export const writingView = {
  render() {
    const prog = getEssayProgress();
    return `<div class="view writing-home-view">
      <header class="page-head page-head-writing">
        <div class="page-head-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>WRITING STUDIO · 写作工坊</div>
          <h1>把 50 分作文，变成提前准备过的题</h1>
          <p>10 篇可迁移范文、两种结构、6 个主题的中西对比矩阵，以及遇到新题时能直接套用的句式。先背结构，再背可迁移的段落。</p>
        </div>
        <div class="page-head-progress">
          ${progressRing(prog.pct, 74, 5)}
          <div><strong>${prog.done}<small> / ${prog.total}</small></strong><span>范文已背</span></div>
        </div>
      </header>

      <section class="writing-intro-grid">
        <div class="writing-intro-card">
          <span class="kicker">BRIEF</span>
          <h2>两道例题，十个写作方向</h2>
          <div class="prose">${mdToHtml(essayIntroHtml)}</div>
        </div>
        <div class="writing-structure-card">
          <span class="kicker">STRUCTURE</span>
          <h2>两套结构</h2>
          <div class="writing-structure-list">
            ${overview.writingGuide.map((g, i) => `<div class="structure-item">
              <div class="structure-head"><span>0${i + 1}</span><strong>${esc(g.title)}</strong><small>${esc(g.words)}</small></div>
              <ol>${g.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
            </div>`).join('')}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="writing-expression-grid">
          <div class="expression-card">
            <div class="mini-head"><span class="kicker">FRAMES</span><h3>现场改题可套用的句式</h3></div>
            <ul class="phrase-list">
              ${essayPhrases.map((p) => `<li>${icon('quote', 15)}<span>${esc(p)}</span></li>`).join('')}
            </ul>
          </div>
          <div class="expression-card">
            <div class="mini-head"><span class="kicker">MATERIAL ONLY</span><h3>英文表达只用材料词句</h3></div>
            <div class="expr-row"><span>开头</span><code>${esc(overview.writingExpressions.opening)}</code></div>
            <div class="expr-row"><span>主体可用</span><div class="expr-chips">${overview.writingExpressions.body.map((x) => `<code>${esc(x)}</code>`).join('')}</div></div>
            <div class="expr-row"><span>结尾</span><code>${esc(overview.writingExpressions.ending)}</code></div>
          </div>
        </div>
      </section>

      ${matrixSection()}

      <section class="section" id="essays">
        <div class="section-head">
          <div>
            <span class="kicker">MODEL ESSAYS</span>
            <h2>十篇范文</h2>
            <p>每篇都含英文原文、逐段中文翻译与「选写」段落标记。先背结构和例证，再替换题目里的关键词。</p>
          </div>
          <div class="essay-progress-inline">
            <strong>${prog.done}<small> / ${prog.total}</small></strong>
            ${bar(prog.pct, '范文已背进度')}
          </div>
        </div>
        <div class="essay-grid">
          ${essays.map((e) => essayCard(e)).join('')}
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <span class="kicker">MOCK PROMPTS</span>
            <h2>模拟卷写作题</h2>
            <p>甲/乙卷的写作题都可回范文册找对应素材：甲卷对应范文 01 / 03 / 08，乙卷对应 02 / 05 / 09。</p>
          </div>
        </div>
        <div class="mock-prompt-grid">
          ${['甲卷', '乙卷'].map((set) => `<article class="mock-prompt-card">
            <div class="mock-prompt-head"><span class="kicker">模拟${set}</span><span>三选二 · 每题 25 分</span></div>
            <ol>${(mockWriting[set] || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
          </article>`).join('')}
        </div>
      </section>
    </div>`;
  },
  actions: {
    'toggle-essay-mastered'(el, ctx) {
      const id = el.dataset.id;
      const on = toggleMap('essaysMastered', id);
      ctx.toast(on ? `范文 ${id} 已标记为已背` : `已取消范文 ${id} 的已背标记`);
      ctx.rerender({ preserveScroll: true });
    },
  },
};

export const essayView = {
  render(ctx) {
    const id = ctx.parts[1];
    const essay = essayById[id];
    if (!essay) {
      return `<div class="view not-found"><span class="big-seal">文</span><h1>没有找到这篇范文</h1><p>请从写作工坊重新选择。</p><a class="btn btn-primary" href="#/writing">返回写作工坊</a></div>`;
    }
    if (ui.essay.lastId !== id) {
      ui.essay.lastId = id;
      ui.essay.short = false;
    }
    const idx = essays.findIndex((e) => e.id === id);
    const prev = essays[idx - 1];
    const next = essays[idx + 1];
    const done = Boolean(state.essaysMastered[essay.id]);
    const optionalCount = essay.paragraphs.filter((p) => p.optional).length;
    const visible = essay.paragraphs.filter((p, i) => !ui.essay.short || !p.optional);
    const pct = Math.round(((idx + 1) / essays.length) * 100);
    return `<div class="view essay-view">
      <header class="essay-hero">
        <div class="essay-hero-main">
          <div class="unit-breadcrumb"><a href="#/writing">写作工坊</a>${icon('chevronRight', 13)}<span>范文 ${essay.id}</span></div>
          <div class="essay-hero-meta">
            <span class="essay-big-no">${essay.id}</span>
            <span class="pill">${essay.fullWords} 词</span>
            <span class="pill">删选写段后约 ${essay.shortWords} 词</span>
            <span class="pill pill-accent">${esc(essay.takeaway)}</span>
          </div>
          <h1>${esc(essay.title)}</h1>
          <blockquote class="essay-question-box">${esc(essay.question)}</blockquote>
        </div>
        <div class="essay-hero-side">
          <div class="essay-pos">${progressRing(pct, 64, 6)}<div><strong>${idx + 1}<small> / ${essays.length}</small></strong><span>范文进度</span></div></div>
          <button class="btn ${done ? 'btn-ghost' : 'btn-primary'} btn-sm btn-block" data-action="toggle-essay-mastered" data-id="${essay.id}">
            ${icon(done ? 'checkCircle' : 'circle', 16)} ${done ? '已背 · 点击取消' : '标记为已背'}
          </button>
        </div>
      </header>

      <div class="essay-toolbar">
        <div class="essay-toolbar-left">
          <button class="btn btn-sm ${ui.essay.showCn ? 'btn-primary' : 'btn-ghost'}" data-action="toggle-essay-cn">${icon('book', 16)} ${ui.essay.showCn ? '隐藏中文翻译' : '显示中文翻译'}</button>
          ${optionalCount ? `<button class="btn btn-sm ${ui.essay.short ? 'btn-primary' : 'btn-ghost'}" data-action="toggle-essay-short">${icon('scissors', 16)} ${ui.essay.short ? '显示完整版' : '精简版（隐藏选写段）'}</button>` : ''}
        </div>
        <span class="essay-toolbar-note">${ui.essay.short ? `当前为精简版：显示 ${visible.length} / ${essay.paragraphs.length} 段` : `完整版：${essay.paragraphs.length} 段`}</span>
      </div>

      <div class="with-aside">
        <div class="essay-main">
          <article class="essay-paper">
            <div class="paper-head">
              <span class="paper-kicker">MODEL ESSAY · 英文原文</span>
              <span class="paper-note">${icon('lightbulb', 14)} 标有「选写」的段落可按篇幅删去</span>
            </div>
            ${visible.map((p, i) => {
              const originalIndex = essay.paragraphs.indexOf(p);
              return `<section class="essay-para ${p.optional ? 'is-optional' : ''}">
                <div class="essay-para-head">
                  <span class="essay-para-no">${String(i + 1).padStart(2, '0')}</span>
                  ${p.optional ? '<span class="optional-tag">选写 · 可删</span>' : ''}
                </div>
                <p class="essay-en">${esc(p.en)}</p>
                ${ui.essay.showCn && p.cn ? `<div class="essay-cn"><span>中文参考</span><p>${esc(p.cn)}</p></div>` : ''}
              </section>`;
            }).join('')}
          </article>

          <div class="essay-phrase-card">
            <div class="mini-head"><span class="kicker">PHRASES</span><h3>现场改题可套用的句式</h3></div>
            <ul class="phrase-list">
              ${essayPhrases.map((p) => `<li>${icon('quote', 15)}<span>${esc(p)}</span></li>`).join('')}
            </ul>
          </div>

          <nav class="reading-pager">
            ${prev ? `<a class="pager-link prev" href="#/writing/${prev.id}"><span>${icon('arrowLeft', 16)} 上一篇</span><strong>${prev.id} · ${esc(prev.title)}</strong></a>` : '<span></span>'}
            ${next ? `<a class="pager-link next" href="#/writing/${next.id}"><span>下一篇 ${icon('arrowRight', 16)}</span><strong>${next.id} · ${esc(next.title)}</strong></a>` : '<span></span>'}
          </nav>
        </div>

        <aside class="unit-aside">
          <div class="aside-card">
            <span class="aside-title">本篇速记</span>
            <div class="essay-takeaway-box">${icon('spark', 18)}<strong>${esc(essay.takeaway)}</strong></div>
            <p class="aside-small">${esc(essay.question)}</p>
            <button class="btn ${done ? 'btn-ghost' : 'btn-primary'} btn-sm btn-block" data-action="toggle-essay-mastered" data-id="${essay.id}">
              ${icon(done ? 'checkCircle' : 'circle', 16)} ${done ? '已背 · 点击取消' : '标记为已背'}
            </button>
          </div>
          <div class="aside-card">
            <span class="aside-title">十篇范文</span>
            <div class="aside-essay-list">
              ${essays.map((e) => `<a href="#/writing/${e.id}" class="${e.id === essay.id ? 'is-active' : ''}">
                <span class="aside-code">${e.id}</span>
                <span><strong>${esc(e.title)}</strong><small>${esc(e.takeaway)}</small></span>
                ${state.essaysMastered[e.id] ? icon('checkCircle', 15) : icon('chevronRight', 14)}
              </a>`).join('')}
            </div>
          </div>
          <div class="aside-cta">
            <span class="aside-title">写作素材</span>
            <p>把这篇范文的例证迁移到新题：先立场，再例证，最后回扣。</p>
            <a class="btn btn-ghost btn-sm btn-block" href="#/writing?to=matrix">看素材矩阵 ${icon('arrowRight', 15)}</a>
            <a class="btn btn-ghost btn-sm btn-block" href="#/writing">回写作工坊</a>
          </div>
        </aside>
      </div>
    </div>`;
  },
  actions: {
    'toggle-essay-cn'(el, ctx) {
      ui.essay.showCn = !ui.essay.showCn;
      ctx.rerender({ preserveScroll: true });
    },
    'toggle-essay-short'(el, ctx) {
      ui.essay.short = !ui.essay.short;
      ctx.rerender({ preserveScroll: true });
    },
    'toggle-essay-mastered'(el, ctx) {
      const id = el.dataset.id;
      const on = toggleMap('essaysMastered', id);
      ctx.toast(on ? `范文 ${id} 已标记为已背` : `已取消范文 ${id} 的已背标记`);
      ctx.rerender({ preserveScroll: true });
    },
  },
};
