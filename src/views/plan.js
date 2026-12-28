import { overview, unitById } from '../data/index.js';
import { state, toggleMap, getPlanProgress } from '../state.js';
import { esc, icon, bar } from '../utils.js';

function typeCards() {
  return `<div class="plan-types">
    ${overview.questionTypes.map((q, i) => `<article class="plan-type tone-${q.tone}">
      <div class="plan-type-top">
        <span class="type-index">0${i + 1}</span>
        <span class="plan-type-score">${q.score}<small>分</small></span>
      </div>
      <h3>${q.name}</h3>
      <span class="plan-type-meta">${q.count} · ${q.per}</span>
      <p>${esc(q.desc)}</p>
      <div class="plan-type-trick">${icon('lightbulb', 15)}<span>${esc(q.trick)}</span></div>
      <a class="text-link" href="${q.href}">进入专项 ${icon('arrowRight', 15)}</a>
    </article>`).join('')}
  </div>`;
}

function scopeTable() {
  return `<div class="scope-card">
    <div class="table-wrap">
      <table class="scope-table">
        <thead><tr><th>单元</th><th>必考篇目</th><th>不考 / 边界</th><th>优先级</th></tr></thead>
        <tbody>
          ${overview.scope.map((s) => {
            const u = unitById[s.unit];
            return `<tr>
              <td><a class="unit-cell" href="#/unit/${s.unit}/background"><span class="cell-seal" style="--uc:${u.color}">${u.glyph}</span><span><strong>Unit ${s.unit}</strong><small>${esc(s.title)}</small></span></a></td>
              <td><span class="required-pill">${esc(s.required)}</span></td>
              <td class="${s.boundary === '—' ? 'muted-cell' : ''}">${esc(s.boundary)}</td>
              <td><span class="priority-pill p${s.priority}">${esc(s.priorityLabel)}</span></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
    <div class="scope-notes">
      <div class="callout callout-info">${icon('info', 18)}<div><strong>${esc(overview.scopeNote.title)}</strong><p>${esc(overview.scopeNote.body)}</p></div></div>
      <div class="callout callout-warning">${icon('warning', 18)}<div><strong>个别口径差异</strong><p>${esc(overview.scopeNote.conflict)}</p></div></div>
    </div>
  </div>`;
}

function priorityRows() {
  return `<div class="priority-board">
    ${overview.priorityNote.map((p) => `<div class="priority-row rank-${p.rank}">
      <div class="priority-rank"><span>${p.rank === 4 ? '写' : `${p.rank}`}</span><small>${p.rank === 4 ? '例证' : '顺位'}</small></div>
      <div class="priority-info"><strong>${esc(p.label)}</strong><p>${esc(p.text)}</p></div>
      <div class="priority-units">
        ${p.units.map((id) => {
          const u = unitById[id];
          return `<a class="priority-unit" href="#/unit/${id}/background" style="--uc:${u.color}"><span>${u.glyph}</span><div><strong>Unit ${id}</strong><small>${esc(u.title)}</small></div></a>`;
        }).join('')}
      </div>
    </div>`).join('')}
  </div>`;
}

function stages() {
  const prog = getPlanProgress();
  return `<div class="plan-stages-head">
      <div>
        <span class="kicker">MY ROUTE</span>
        <h2>六步复习路线</h2>
        <p>每完成一步就打个勾，进度会自动保存在浏览器里。</p>
      </div>
      <div class="plan-stages-progress">
        <strong>${prog.done}<small> / ${prog.total} 步</small></strong>
        ${bar(prog.pct, '复习路线进度')}
      </div>
    </div>
    <div class="plan-stages">
      ${overview.planStages.map((s, i) => {
        const done = Boolean(state.plan[s.id]);
        return `<article class="plan-stage ${done ? 'is-done' : ''}">
          <div class="stage-rail">
            <span class="stage-num">${s.num}</span>
            ${i < overview.planStages.length - 1 ? '<span class="stage-line"></span>' : ''}
          </div>
          <div class="stage-body">
            <div class="stage-head">
              <div>
                <h3>${esc(s.title)}</h3>
                <span class="stage-time">${icon('clock', 14)} 建议 ${esc(s.time)}</span>
              </div>
              <button class="stage-check ${done ? 'is-done' : ''}" data-action="toggle-plan" data-id="${s.id}" aria-pressed="${done}" title="${done ? '标记为未完成' : '标记为已完成'}">
                ${icon(done ? 'check' : 'circle', 18)}
              </button>
            </div>
            <p>${esc(s.desc)}</p>
            <div class="stage-links">
              ${s.links.map((l) => `<a class="stage-link" href="${l.href}">${esc(l.label)} ${icon('arrowRight', 14)}</a>`).join('')}
            </div>
            <div class="stage-tip">${icon('lightbulb', 15)}<span>${esc(s.tip)}</span></div>
          </div>
        </article>`;
      }).join('')}
    </div>`;
}

export const planView = {
  render() {
    return `<div class="view plan-view">
      <header class="page-head page-head-plan">
        <div class="page-head-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>STUDY PLAN · 复习路线</div>
          <h1>先定路线，再下苦功</h1>
          <p>把 90 分钟的考试拆成可以每天完成的小步：知道考什么、先学哪章、怎么检测、最后怎么背。</p>
        </div>
        <div class="exam-facts">
          <div><strong>${overview.examInfo.duration}</strong><span>考试时长</span></div>
          <div><strong>${overview.examInfo.total}<small>分</small></strong><span>卷面满分</span></div>
          <div><strong>40<small>%</small></strong><span>占总成绩</span></div>
          <div><strong>4<small>类</small></strong><span>固定题型</span></div>
        </div>
      </header>

      <section class="section">
        <div class="section-head">
          <div>
            <span class="kicker">PAPER STRUCTURE</span>
            <h2>试卷结构：50 分客观 + 50 分写作</h2>
            <p>${esc(overview.examInfo.timePlan)}。先拿下能确定的分数，再用写作拉开差距。</p>
          </div>
        </div>
        ${typeCards()}
      </section>

      <section class="section" id="scope">
        <div class="section-head">
          <div>
            <span class="kicker">SCOPE & BOUNDARY</span>
            <h2>必考范围与边界</h2>
            <p>先把「不考什么」划掉，比多背十页更省时间。</p>
          </div>
        </div>
        ${scopeTable()}
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <span class="kicker">PRIORITY</span>
            <h2>复习优先级</h2>
            <p>Unit 5 与 Unit 12 是硬骨头，也是作文和客观题的最高频区。</p>
          </div>
        </div>
        ${priorityRows()}
      </section>

      <section class="section" id="route">
        ${stages()}
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <span class="kicker">EXAM ROOM</span>
            <h2>考场规则与时间分配</h2>
            <p>来自复习指导录音的硬提醒：会做，也要写对、写完整。</p>
          </div>
        </div>
        <div class="rules-grid">
          ${overview.examRules.map((r, i) => `<article class="rule-card">
            <div class="rule-top"><span class="rule-icon">${icon(r.icon || 'info', 20)}</span><span class="rule-no">0${i + 1}</span></div>
            <h3>${esc(r.title)}</h3>
            <ul>${r.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </article>`).join('')}
        </div>
      </section>

      <section class="section">
        <div class="writing-prep">
          <div class="writing-prep-copy">
            <span class="kicker">WRITING PREP</span>
            <h2>写作只准备两类素材</h2>
            <p>题目再变，也能把准备好的「节日价值」和「哲学理念」迁移过去。录音明确提醒：老师偏好哲学与节日单元，与 50 分主观题关系极大。</p>
            <a class="btn btn-primary" href="#/writing">去写作工坊 ${icon('arrowRight', 16)}</a>
          </div>
          <div class="prep-cards">
            ${overview.writingPreparation.map((p, i) => `<div class="prep-card"><span>0${i + 1}</span><strong>${esc(p.title)}</strong><p>${esc(p.body)}</p></div>`).join('')}
          </div>
        </div>
        <div class="plan-tips">
          ${overview.planTips.map((t) => `<div>${icon('checkCircle', 16)}<span>${esc(t)}</span></div>`).join('')}
        </div>
      </section>
    </div>`;
  },
  actions: {
    'toggle-plan'(el, ctx) {
      const id = el.dataset.id;
      const on = toggleMap('plan', id);
      ctx.toast(on ? '已完成这一步，继续保持' : '已取消完成标记');
      ctx.rerender({ preserveScroll: true });
    },
  },
};
