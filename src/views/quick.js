import {
  quickUnits, pitfalls, classics, unitById, overview,
} from '../data/index.js';
import { state, toggleMap } from '../state.js';
import { esc, icon, bar } from '../utils.js';

function unitFromQuickTitle(title) {
  const m = title.match(/^Unit (\d+)\s+(.*)$/);
  if (!m) return { id: '', topic: title };
  return { id: m[1], topic: m[2] };
}

export const quickView = {
  render() {
    const knownPitfalls = pitfalls.filter((_, i) => state.pitfallsKnown[String(i)]).length;
    return `<div class="view quick-view">
      <header class="page-head page-head-quick">
        <div class="page-head-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>FINAL SPRINT · 考前速记</div>
          <h1>最后一眼，只看最容易丢分的</h1>
          <p>不再开新题。把最容易写反的 12 组、5 个单元的速记清单、14 句古话名言过一遍；走进考场时，脑子里只剩下清楚的关键词。</p>
        </div>
        <div class="quick-brush" aria-hidden="true">
          <span>穩</span>
          <small>稳住，就会的</small>
        </div>
      </header>

      <section class="section" id="quick-list">
        <div class="section-head">
          <div>
            <span class="kicker">LAST-MINUTE NOTES</span>
            <h2>考前速记清单 · 五个必考单元</h2>
            <p>每个单元只留最容易被拿来出题的那几句话。进考场前扫一遍。</p>
          </div>
        </div>
        <div class="quick-unit-grid">
          ${quickUnits.map((q, i) => {
            const { id, topic } = unitFromQuickTitle(q.title);
            const u = unitById[id];
            return `<article class="quick-unit-card ${i === 0 || i === 1 ? 'is-featured' : ''}" style="--uc:${u?.color || '#8a6a4a'}">
              <div class="quick-unit-head">
                <span class="quick-unit-seal">${u?.glyph || '记'}</span>
                <div><span class="kicker">Unit ${id}</span><h3>${esc(topic)}</h3></div>
                ${u ? `<a class="text-link" href="#/unit/${id}/background">回单元 ${icon('arrowUpRight', 14)}</a>` : ''}
              </div>
              <ul class="quick-points">
                ${q.points.map((p) => `<li><span></span><p>${esc(p)}</p></li>`).join('')}
              </ul>
            </article>`;
          }).join('')}
        </div>
      </section>

      <section class="section" id="pitfalls">
        <div class="section-head">
          <div>
            <span class="kicker">TRAP CHECK</span>
            <h2>最容易写反的 12 组</h2>
            <p>这些不是「冷知识」，是专门用来抓「记混了」的陷阱。点一下卡片，标记为已记住。</p>
          </div>
          <div class="pitfall-progress">
            <strong>${knownPitfalls}<small> / ${pitfalls.length}</small></strong>
            ${bar(Math.round((knownPitfalls / pitfalls.length) * 100), '易错点掌握进度')}
          </div>
        </div>
        <div class="pitfall-grid">
          ${pitfalls.map((p, i) => {
            const done = Boolean(state.pitfallsKnown[String(i)]);
            return `<button class="pitfall-card ${done ? 'is-done' : ''}" data-action="toggle-pitfall-known" data-idx="${i}" aria-pressed="${done}">
              <span class="pitfall-num">${String(i + 1).padStart(2, '0')}</span>
              <p>${esc(p)}</p>
              <span class="pitfall-state">${icon(done ? 'checkCircle' : 'circle', 17)} ${done ? '已记住' : '标记已记住'}</span>
            </button>`;
          }).join('')}
        </div>
      </section>

      <section class="section" id="classics">
        <div class="section-head">
          <div>
            <span class="kicker">CLASSICAL LINES</span>
            <h2>古话、俗语与经典表达</h2>
            <p>英文采用便于写作的意译。作文里自然用上一句，比堆模板句更有分量。</p>
          </div>
          <a class="text-link" href="#/vocab?tab=classics">在词汇手册中查看 ${icon('arrowRight', 16)}</a>
        </div>
        <div class="classic-grid quick-classic-grid">
          ${classics.map((c) => {
            const u = unitById[String(Number(c.code))];
            return `<article class="classic-card" style="--uc:${u?.color || 'var(--accent)'}">
              <div class="classic-top"><span class="classic-code">${esc(c.code)}</span><span class="classic-mark">${icon('spark', 15)}</span></div>
              <blockquote>${esc(c.en)}</blockquote>
              <p>${esc(c.note)}</p>
            </article>`;
          }).join('')}
        </div>
      </section>

      <section class="section">
        <div class="exam-day-card">
          <div class="exam-day-head">
            <span class="kicker">EXAM DAY</span>
            <h2>进考场前，再确认三件事</h2>
          </div>
          <div class="exam-day-grid">
            <div class="exam-day-item"><span>01</span><strong>时间分配</strong><p>${esc(overview.examInfo.timePlan)}；写作优先保证切题、结构完整、字数充分。</p></div>
            <div class="exam-day-item"><span>02</span><strong>书写规范</strong><p>判断题写 T / F，不打勾叉；选词填空只填字母，不改词形；单选只选一个。</p></div>
            <div class="exam-day-item"><span>03</span><strong>作文结构</strong><p>把 2–3 个小问整合成一篇「总—分—总」小作文；有立场、有例证、有回扣。</p></div>
          </div>
          <div class="exam-day-actions">
            <a class="btn btn-primary" href="#/practice">最后刷一组判断 ${icon('arrowRight', 16)}</a>
            <a class="btn btn-ghost" href="#/writing">再过两篇范文</a>
            <a class="btn btn-ghost" href="#/">回首页</a>
          </div>
        </div>
      </section>
    </div>`;
  },
  actions: {
    'toggle-pitfall-known'(el, ctx) {
      const idx = el.dataset.idx;
      const on = toggleMap('pitfallsKnown', idx);
      ctx.toast(on ? '已标记为记住' : '已取消标记');
      ctx.rerender({ preserveScroll: true });
    },
  },
};
