import {
  units, unitById, highFreqWords, pitfalls, overview, stats,
} from '../data/index.js';
import {
  state, getOverallProgress, getUnitProgress, getPlanProgress, getVocabProgress, getEssayProgress,
} from '../state.js';
import { esc, icon, bar, progressRing } from '../utils.js';
import { ui } from '../uiState.js';

const UNIT_LAYOUT = {
  5: { span: 'span-7', feature: true, note: '最难、考点最密；建筑 + 数字 9 + 石狮。' },
  12: { span: 'span-5', feature: true, note: '作文最高频：仁礼德治 + 无为自然。' },
  7: { span: 'span-4', feature: false, note: '只考 Text A；六大节日与双历法。' },
  9: { span: 'span-4', feature: false, note: '只考 A/B；绘画象征 + 书法七体。' },
  2: { span: 'span-4', feature: false, note: '较易拿分；写作词汇与饮食礼俗。' },
  11: { span: 'span-12', feature: false, note: '客观题不单独考，写作思辨一例双用。' },
};

function homeWord() {
  if (ui.home.wordIndex == null) {
    ui.home.wordIndex = Math.floor(Math.random() * highFreqWords.length);
  }
  return highFreqWords[ui.home.wordIndex];
}

function heroArt() {
  return `
  <div class="hero-art" aria-hidden="true">
    <div class="hero-art-frame">
      <svg class="hero-svg" viewBox="0 0 620 500" role="presentation">
        <circle class="sun-halo" cx="462" cy="128" r="112"/>
        <circle class="sun-halo sun-halo-2" cx="462" cy="128" r="84"/>
        <circle class="sun" cx="462" cy="128" r="58"/>
        <path class="cloud cloud-1" d="M74 132c28-18 54-16 72-4 20-14 48-12 62 2 17-7 35-4 44 8H74c-9-2-9-3 0-6z"/>
        <path class="cloud cloud-2" d="M330 72c18-10 39-9 52 0 15-11 35-8 45 2 12-5 26-2 33 6h-130c-6-2-6-5 0-8z"/>
        <path class="bird" d="M142 178c8-7 15-7 22 0 7-7 14-7 22 0"/>
        <path class="bird bird-2" d="M206 148c5-5 10-5 15 0 5-5 10-5 15 0"/>
        <path class="mountain far" d="M0 348 78 270l54 46 76-108 72 96 64-62 84 80 64-48 128 94v132H0z"/>
        <path class="mountain mid" d="M0 392 92 320l64 48 64-58 76 70 82-88 68 68 62-38 112 108v70H0z"/>
        <path class="mountain near" d="M0 448 96 396l72 44 82-54 70 50 94-74 82 60 56-30 68 58v50H0z"/>
        <path class="mist mist-1" d="M0 382c95-24 185-12 280 6 96 18 212 8 340-18v26c-118 25-230 33-335 15C184 393 94 386 0 410z"/>
        <path class="mist mist-2" d="M0 432c120-18 236-8 318 6 100 16 204 8 302-12v20c-102 19-202 27-300 12-94-15-202-21-320-4z"/>
        <path class="river" d="M250 500c44-32 82-38 120-52 42-15 76-32 112-58-22 36-60 62-108 80-46 17-74 24-92 30z"/>
        <g class="pavilion" transform="translate(364 300)">
          <path d="M-46 18c20-3 38-12 46-28 8 16 26 25 46 28-16 1-32 4-46 10-14-6-30-9-46-10z"/>
          <path d="M-31 23v42M31 23v42M-10 25v36M10 25v36"/>
          <path d="M-39 65h78"/>
        </g>
        <path class="path-line" d="M330 500c18-28 28-56 22-82-5-22-24-34-36-48"/>
      </svg>
      <div class="hero-vertical">观乎人文<br>以化成天下</div>
      <div class="hero-seal"><span>期</span><span>末</span></div>
      <div class="hero-stamp">中国文化概况英语</div>
    </div>
    <div class="hero-art-caption">
      <span>食 · 筑 · 节 · 画 · 哲</span>
      <span>六卷合订 · 期末复习长卷</span>
    </div>
  </div>`;
}

function examPanorama() {
  return `
  <section class="section home-exam">
    <div class="section-head">
      <div>
        <span class="kicker">EXAM MAP</span>
        <h2>先看清战场</h2>
        <p>闭卷 90 分钟、满分 100 分。客观题 50 分，写作 50 分——写作才是半壁江山。</p>
      </div>
      <a class="text-link" href="#/plan">完整考试说明 ${icon('arrowRight', 16)}</a>
    </div>
    <div class="exam-panorama">
      <div class="exam-panel">
        <div class="score-ribbon" aria-label="分值构成">
          ${overview.questionTypes.map((q) => `<span class="ribbon-seg tone-${q.tone}" style="width:${q.score}%" title="${q.name} ${q.score} 分"></span>`).join('')}
        </div>
        <div class="ribbon-legend">
          ${overview.questionTypes.map((q) => `<span><i class="dot tone-${q.tone}"></i>${q.name} <strong>${q.score}</strong></span>`).join('')}
        </div>
        <div class="type-rows">
          ${overview.questionTypes.map((q, i) => `
            <a class="type-row" href="${q.href}">
              <span class="type-index">0${i + 1}</span>
              <span class="type-body">
                <strong>${q.name} <em>${q.count} · ${q.per}</em></strong>
                <span>${esc(q.desc)}</span>
              </span>
              <span class="type-score">${q.score}<small>分</small></span>
              ${icon('arrowUpRight', 17, 'type-go')}
            </a>`).join('')}
        </div>
      </div>
      <aside class="exam-scope-panel">
        <div class="mini-head">
          <span class="kicker">SCOPE</span>
          <h3>必考范围</h3>
        </div>
        <div class="scope-list">
          ${overview.scope.map((s) => {
            const u = unitById[s.unit];
            return `<a class="scope-row" href="#/unit/${s.unit}/background">
              <span class="scope-seal" style="--uc:${u.color}">${u.glyph}</span>
              <span class="scope-main"><strong>Unit ${s.unit} ${esc(s.title)}</strong><small>${esc(s.required)}</small></span>
              <span class="scope-arrow">${icon('chevronRight', 15)}</span>
            </a>`;
          }).join('')}
        </div>
        <div class="scope-foot">
          ${icon('info', 15)}
          <span>Unit 11 只作写作例证；口径以最新书面资料为准。</span>
        </div>
      </aside>
    </div>
  </section>`;
}

function roadmap() {
  const plan = getPlanProgress();
  return `
  <section class="section">
    <div class="section-head">
      <div>
        <span class="kicker">STUDY ROUTE</span>
        <h2>复习路线</h2>
        <p>六步走完一轮，从「看懂」走到「写得出」。</p>
      </div>
      <div class="plan-mini-progress">
        <span>已完成 <strong>${plan.done}</strong> / ${plan.total}</span>
        ${bar(plan.pct, '复习路线进度')}
        <a class="text-link" href="#/plan">调整我的路线 ${icon('arrowRight', 16)}</a>
      </div>
    </div>
    <div class="roadmap">
      ${overview.planStages.map((s, i) => {
        const done = Boolean(state.plan[s.id]);
        return `<a class="road-step ${done ? 'is-done' : ''}" href="${s.href}">
          <span class="road-num">${s.num}</span>
          <span class="road-status">${icon(done ? 'checkCircle' : 'circle', 19)}</span>
          <strong>${esc(s.title)}</strong>
          <small>${esc(s.time)}</small>
          <p>${esc(s.desc)}</p>
          <span class="road-go">${done ? '已完成' : '去学习'} ${icon('arrowRight', 14)}</span>
        </a>`;
      }).join('')}
    </div>
  </section>`;
}

function unitBento() {
  const order = ['5', '12', '7', '9', '2', '11'];
  return `
  <section class="section">
    <div class="section-head">
      <div>
        <span class="kicker">KNOWLEDGE SCROLL</span>
        <h2>六卷知识长卷</h2>
        <p>不是平均用力：按考频与难度排好先后，把时间压在高分单元上。</p>
      </div>
      <a class="text-link" href="#/units">查看全部单元 ${icon('arrowRight', 16)}</a>
    </div>
    <div class="unit-bento">
      ${order.map((id) => {
        const u = unitById[id];
        const layout = UNIT_LAYOUT[id];
        const done = Boolean(state.units[id]);
        const tags = u.terms.slice(0, 3).map((t) => t.en || t.cn);
        return `<a class="unit-tile ${layout.span} ${layout.feature ? 'is-feature' : ''} ${id === '11' ? 'is-banner' : ''} ${done ? 'is-done' : ''}"
          href="#/unit/${id}/background" style="--uc:${u.color}">
          <span class="tile-ghost">${u.num}</span>
          <div class="tile-top">
            <span class="tile-seal">${u.glyph}</span>
            <span class="tile-priority">${esc(u.priorityLabel)}</span>
            <span class="tile-check">${icon(done ? 'checkCircle' : 'circle', 18)}</span>
          </div>
          <div class="tile-main">
            <span class="tile-unit">Unit ${u.id} · ${esc(u.scope)}</span>
            <h3>${esc(u.title)}</h3>
            <span class="tile-en">${esc(u.en)}</span>
            <p>${esc(layout.feature ? layout.note : u.desc)}</p>
          </div>
          <div class="tile-tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
          <div class="tile-foot">
            <span class="tile-enter">进入 ${icon('arrowRight', 15)}</span>
          </div>
        </a>`;
      }).join('')}
    </div>
  </section>`;
}

function toolbox() {
  const tools = [
    { icon: 'reading', title: '课文精读', en: 'READING', count: `${stats.readings} 篇`, desc: '英文全文 + 逐句中英对照 + 中英自测，回到出题原句。', href: '#/reading', cta: '精读课文全文' },
    { icon: 'cards', title: '词汇与闪卡', en: 'VOCAB', count: `${stats.highFreq} 高频词 · ${stats.terms} 术语`, desc: '高频搭配、核心术语、165 个 CET-4+ 词，一张张筛。', href: '#/vocab?tab=high', cta: '进词汇手册' },
    { icon: 'target', title: '专项训练', en: 'PRACTICE', count: `${stats.tf} 判断 · ${stats.mc} 单选`, desc: '即时批改与解析，选词填空 12 篇，含甲乙卷。', href: '#/practice', cta: '开始刷题' },
    { icon: 'pen', title: '写作工坊', en: 'WRITING', count: `${stats.essays} 篇范文`, desc: '两种结构、素材矩阵、可迁移段落与改题句式。', href: '#/writing', cta: '进入写作工坊' },
  ];
  return `
  <section class="section">
    <div class="section-head">
      <div>
        <span class="kicker">TOOLBOX</span>
        <h2>用四种方式吃透资料</h2>
        <p>同一套内容，换四种输入方式：读、背、练、写。</p>
      </div>
    </div>
    <div class="tool-grid">
      ${tools.map((t, i) => `<a class="tool-card" href="${t.href}">
        <div class="tool-head"><span class="tool-icon">${icon(t.icon, 22)}</span><span class="tool-no">0${i + 1}</span></div>
        <span class="kicker">${t.en}</span>
        <h3>${t.title}</h3>
        <strong class="tool-count">${t.count}</strong>
        <p>${t.desc}</p>
        <span class="tool-cta">${t.cta} ${icon('arrowRight', 15)}</span>
      </a>`).join('')}
    </div>
  </section>`;
}

function spotlight() {
  const w = homeWord();
  const u = unitById[w.unit];
  return `
  <section class="section spotlight-section">
    <div class="spotlight-grid">
      <div class="draw-card" style="--uc:${u.color}">
        <div class="draw-head">
          <span class="kicker">DAILY DRAW</span>
          <span class="draw-source">Language Focus · Unit ${w.unit}</span>
        </div>
        <span class="draw-seal">${u.glyph}</span>
        <div class="draw-word">${esc(w.word)}</div>
        <div class="draw-reveal ${ui.home.revealed ? 'is-open' : ''}">
          ${ui.home.revealed
            ? `<strong>${esc(w.cn)}</strong><p>${esc(w.collocation)}</p>`
            : '<span class="draw-placeholder">先在心里说出中文与固定搭配，再翻面。</span>'}
        </div>
        <div class="draw-actions">
          <button class="btn btn-sm btn-primary" data-action="home-reveal">${icon(ui.home.revealed ? 'eyeOff' : 'eye', 16)} ${ui.home.revealed ? '收起释义' : '翻面看释义'}</button>
          <button class="btn btn-sm btn-ghost" data-action="home-draw">${icon('refresh', 16)} 换一张</button>
          <a class="btn btn-sm btn-text" href="#/flashcards?deck=high&unit=${w.unit}">Unit ${w.unit} 闪卡 ${icon('arrowRight', 14)}</a>
        </div>
      </div>
      <div class="pitfall-preview">
        <div class="mini-head">
          <span class="kicker">TRAP CHECK</span>
          <h3>最容易写反的 12 组</h3>
          <p>考前最后一眼，先把这些「反着考」的坑填平。</p>
        </div>
        <ol class="pitfall-list">
          ${pitfalls.slice(0, 4).map((p, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span><p>${esc(p)}</p></li>`).join('')}
        </ol>
        <a class="text-link" href="#/quick?to=pitfalls">看完 12 组易错 ${icon('arrowRight', 16)}</a>
      </div>
    </div>
  </section>`;
}

export const homeView = {
  render() {
    const overall = getOverallProgress();
    const statsRow = [
      { value: '6', unit: '个', label: '知识单元', sub: '按考频排优先级' },
      { value: String(stats.coreTerms), unit: '张', label: '考点词卡', sub: '含出题示例' },
      { value: String(stats.objective), unit: '题', label: '客观题', sub: `另 ${stats.cloze} 篇选词填空` },
      { value: String(stats.essays), unit: '篇', label: '写作范文', sub: '中英对照 · 可迁移' },
      { value: `${overall.pct}%`, unit: '', label: '我的总进度', sub: '保存在本机浏览器' },
    ];
    return `
    <div class="view home-view">
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>中国文化概况英语 · 期末复习</div>
          <h1>把中国文化<br><em>读成一幅长卷</em></h1>
          <p class="hero-lead">把散落在复习资料里的饮食、建筑、节日、书画、哲学与中医，串成一条能理解、能背、能练、能写的复习路线。</p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-lg" href="#/plan">开始复习路线 ${icon('arrowRight', 18)}</a>
            <a class="btn btn-ghost btn-lg" href="#/practice">直接刷题 ${icon('target', 17)}</a>
          </div>
          <div class="hero-meta">
            <span>${icon('clock', 15)} 90 分钟</span>
            <span>${icon('file', 15)} 100 分</span>
            <span>${icon('book', 15)} 闭卷笔试</span>
            <span>${icon('layers', 15)} 4 大题型</span>
          </div>
        </div>
        ${heroArt()}
      </section>

      <div class="stat-ribbon">
        ${statsRow.map((s) => `<div class="stat-item">
          <strong>${s.value}<small>${s.unit}</small></strong>
          <span>${s.label}</span>
          <em>${s.sub}</em>
        </div>`).join('')}
      </div>

      ${examPanorama()}
      ${roadmap()}
      ${unitBento()}
      ${toolbox()}
      ${spotlight()}

      <section class="final-cta">
        <div class="final-seal">中</div>
        <div class="final-copy">
          <span class="kicker">FINAL SPRINT</span>
          <h2>最后 24 小时，只看会考的</h2>
          <p>5 页速记清单 · 12 组易错 · 14 句古话名言 · 考场时间分配</p>
        </div>
        <div class="final-actions">
          <a class="btn btn-primary" href="#/quick">进入考前速记 ${icon('arrowRight', 17)}</a>
          <a class="btn btn-ghost" href="#/writing">再过一遍范文</a>
        </div>
      </section>
    </div>`;
  },
  actions: {
    'home-draw'(el, ctx) {
      let next = ui.home.wordIndex;
      const total = highFreqWords.length;
      while (next === ui.home.wordIndex && total > 1) next = Math.floor(Math.random() * total);
      ui.home.wordIndex = next;
      ui.home.revealed = false;
      ctx.rerender({ preserveScroll: true });
    },
    'home-reveal'(el, ctx) {
      ui.home.revealed = !ui.home.revealed;
      ctx.rerender({ preserveScroll: true });
    },
  },
};
