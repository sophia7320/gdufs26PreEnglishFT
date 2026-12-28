import {
  tfQuestions, mcQuestions, clozePassages, mockWriting, unitById,
} from '../data/index.js';
import {
  state, save, quizStats, clozeStats, getPracticeProgress, resetQuizAnswers,
  recordObjective, getClozeState, saveClozeState, resetCloze,
} from '../state.js';
import { esc, icon, bar, progressRing } from '../utils.js';
import { ui } from '../uiState.js';

const SETS = ['专项', '甲卷', '乙卷'];
const setLabel = (s) => (s === '专项' ? '专项练习' : `模拟${s}`);

function notFound(msg = '没有找到对应题目') {
  return `<div class="view not-found"><span class="big-seal">题</span><h1>${esc(msg)}</h1><p>请从专项训练总览重新进入。</p><a class="btn btn-primary" href="#/practice">返回专项训练</a></div>`;
}

function practiceHead(title, desc, kicker, extra = '') {
  return `<header class="page-head page-head-compact page-head-practice">
    <div class="page-head-copy">
      <div class="eyebrow"><span class="eyebrow-line"></span>${kicker}</div>
      <h1>${title}</h1>
      <p>${desc}</p>
    </div>
    ${extra}
  </header>`;
}

function setTabs(kind, current) {
  const list = kind === 'tf' ? tfQuestions : mcQuestions;
  return `<div class="set-tabs" role="tablist" aria-label="题目组别">
    ${SETS.map((s) => {
      const count = list.filter((q) => q.set === s).length;
      return `<a class="set-tab ${s === current ? 'is-active' : ''}" href="#/practice/${kind}?set=${encodeURIComponent(s)}" role="tab" aria-selected="${s === current}">
        <span>${setLabel(s)}</span><small>${count} 题</small>
      </a>`;
    }).join('')}
  </div>`;
}

function objectiveStatsRow(kind, set) {
  const st = quizStats(kind, set);
  return `<div class="quiz-stats-row">
    <div class="quiz-stat"><strong>${st.answered}<small> / ${st.total}</small></strong><span>已作答</span></div>
    <div class="quiz-stat"><strong>${st.correct}</strong><span>答对</span></div>
    <div class="quiz-stat"><strong>${st.accuracy}<small>%</small></strong><span>正确率</span></div>
    <div class="quiz-progress">${bar(st.pct, '作答进度')}<small>本组完成 ${st.pct}%</small></div>
  </div>`;
}

function unitLink(code, unit) {
  if (!code) return '';
  const u = unitById[unit];
  if (!u) return `<span class="q-unit">Unit ${esc(code)}</span>`;
  return `<a class="q-unit" href="#/unit/${unit}/core">Unit ${esc(code)} · 去单元看考点 ${icon('arrowUpRight', 13)}</a>`;
}

function answerPanel(kind, q, revealed) {
  if (!q) return '';
  let answerValue = '';
  let answerExtra = '';
  if (kind === 'tf') {
    answerValue = q.answer ? 'T · 正确' : 'F · 错误';
    answerExtra = q.answer ? 'True' : 'False';
  } else {
    answerValue = `${q.answer} · ${q.options[q.answer] || ''}`;
  }
  return `<div class="answer-panel ${revealed ? 'is-open' : ''}">
    <div class="answer-panel-head">
      <span class="aside-title">${icon('eye', 16)} 答案解析</span>
      <button class="btn btn-sm ${revealed ? 'btn-ghost' : 'btn-primary'} answer-toggle" data-action="toggle-answer-reveal" data-kind="${kind}" data-qid="${q.id}">
        ${icon(revealed ? 'eyeOff' : 'eye', 15)} ${revealed ? '收起' : '查看'}
      </button>
    </div>
    ${revealed
      ? `<div class="answer-panel-body">
          <span class="answer-label">正确答案</span>
          <div class="answer-value">${esc(answerValue)}</div>
          ${answerExtra ? `<span class="answer-extra">${esc(answerExtra)}</span>` : ''}
          <div class="answer-note"><span>解析</span><p>${esc(q.note)}</p></div>
          ${q.unitCode ? `<div class="answer-unit">${unitLink(q.unitCode, q.unit)}</div>` : ''}
          <p class="answer-caution">${icon('info', 14)} 先作答再看，印象更深；本按钮随时可展开核对。</p>
        </div>`
      : `<p class="answer-peek-hint">答案与解析随时可查。点击右上角「查看」，或先独立作答，再对照解析。</p>`}
  </div>`;
}

function answerSheet(kind, list, currentIdx, set) {
  return `<div class="answer-sheet">
    <div class="answer-sheet-head">
      <span class="aside-title">答题卡</span>
      <small>${list.filter((q) => state.quiz[kind][q.id]).length} / ${list.length}</small>
    </div>
    <div class="sheet-grid">
      ${list.map((q, i) => {
        const a = state.quiz[kind][q.id];
        const cls = [a ? (a.correct ? 'ok' : 'bad') : '', i === currentIdx ? 'current' : ''].filter(Boolean).join(' ');
        return `<button class="sheet-dot ${cls}" data-action="quiz-jump" data-kind="${kind}" data-index="${i}" aria-label="第 ${i + 1} 题${a ? (a.correct ? '，答对' : '，答错') : '，未作答'}">${i + 1}</button>`;
      }).join('')}
    </div>
    <div class="sheet-legend">
      <span><i class="dot ok"></i>答对</span><span><i class="dot bad"></i>答错</span><span><i class="dot"></i>未答</span>
    </div>
    <button class="btn btn-ghost btn-sm btn-block" data-action="quiz-reset" data-kind="${kind}" data-set="${esc(set)}">${icon('refresh', 15)} 重置本组</button>
  </div>`;
}


function completeBanner(kind, set, st) {
  if (st.answered < st.total || !st.total) return '';
  return `<div class="quiz-complete-banner">
    ${icon('spark', 21)}
    <div><strong>本组已完成：答对 ${st.correct} / ${st.total}，正确率 ${st.accuracy}%</strong><p>回看错题解析，记下对应的文化概念；也可以重置后再刷一遍。</p></div>
    <button class="btn btn-sm btn-ghost" data-action="quiz-reset" data-kind="${kind}" data-set="${esc(set)}">${icon('refresh', 15)} 重做本组</button>
  </div>`;
}

/* ------------------------------- TF view ------------------------------- */

export const practiceTfView = {
  render(ctx) {
    const qset = ctx.query.get('set');
    const stored = ui.practice.tf;
    const set = SETS.includes(qset) ? qset : stored.set;
    if (stored.set !== set) { stored.set = set; stored.index = 0; }
    const list = tfQuestions.filter((q) => q.set === set);
    if (!list.length) return notFound();
    const idx = Math.max(0, Math.min(stored.index || 0, list.length - 1));
    stored.index = idx;
    const q = list[idx];
    const a = state.quiz.tf[q.id];
    const revealedMap = (stored.revealed ||= {});
    const revealed = Boolean(revealedMap[q.id]);
    const st = quizStats('tf', set);
    return `<div class="view practice-view">
      ${practiceHead('判断题专项', '写 T / F，不写勾叉。先独立判断，再核对「为什么」；需要时，旁边随时可查看答案与解析。', 'PRACTICE · 判断题')}
      ${setTabs('tf', set)}
      ${objectiveStatsRow('tf', set)}
      <div class="practice-grid">
        <div class="quiz-main">
          <article class="quiz-card">
            <header class="quiz-card-head">
              <div class="quiz-meta">
                <span class="tag">判断</span>
                <span>第 ${idx + 1} / ${list.length} 题</span>
                ${q.unitCode ? `<span class="q-unit">Unit ${esc(q.unitCode)}</span>` : ''}
              </div>
              <button class="btn btn-sm btn-answer-inline ${revealed ? 'is-active' : ''}" data-action="toggle-answer-reveal" data-kind="tf" data-qid="${q.id}" aria-pressed="${revealed}">${icon('eye', 15)} ${revealed ? '收起解析' : '查看答案解析'}</button>
            </header>
            <p class="quiz-stem">${esc(q.stmt)}</p>
            <div class="tf-answer-row">
              ${['T', 'F'].map((choice) => {
                const isCorrectChoice = q.answer ? choice === 'T' : choice === 'F';
                let cls = '';
                if (a) {
                  if (a.choice === choice) cls = a.correct ? 'is-correct' : 'is-wrong';
                  else if (isCorrectChoice) cls = 'is-correct';
                }
                return `<button class="quiz-option tf-option ${cls}" data-action="answer-tf" data-qid="${q.id}" data-choice="${choice}" ${a ? 'disabled' : ''}>
                  <span class="option-key">${choice}</span>
                  <span class="option-text"><strong>${choice === 'T' ? '正确' : '错误'}</strong><small>${choice === 'T' ? 'True' : 'False'}</small></span>
                  ${a && isCorrectChoice ? icon('checkCircle', 20, 'option-mark') : ''}
                </button>`;
              }).join('')}
            </div>
            ${a
              ? `<div class="quiz-feedback ${a.correct ? 'ok' : 'bad'}">
                  <div class="feedback-head">${icon(a.correct ? 'checkCircle' : 'x', 19)}<strong>${a.correct ? '回答正确' : '回答错误'}</strong><span>正确答案：${q.answer ? 'T' : 'F'}</span></div>
                  <div class="feedback-note"><span>解析</span><p>${esc(q.note)}</p></div>
                  ${q.unit ? `<div class="feedback-unit">${unitLink(q.unitCode, q.unit)}</div>` : ''}
                </div>`
              : `<p class="quiz-tip">${icon('info', 15)} 基础题与常识题为主；把「反着说」的选项圈出来，再判断。</p>`}
            ${completeBanner('tf', set, st)}
            <footer class="quiz-nav">
              <button class="btn btn-ghost" data-action="quiz-prev" data-kind="tf" ${idx === 0 ? 'disabled' : ''}>${icon('arrowLeft', 16)} 上一题</button>
              <span class="quiz-pos">${idx + 1} / ${list.length}</span>
              <button class="btn btn-primary" data-action="quiz-next" data-kind="tf">${idx + 1 === list.length ? '回到第 1 题' : '下一题'} ${icon('arrowRight', 16)}</button>
            </footer>
          </article>
        </div>
        <aside class="practice-side">
          ${answerPanel('tf', q, revealed)}
          ${answerSheet('tf', list, idx, set)}
        </aside>
      </div>
    </div>`;
  },
  actions: {
    'answer-tf'(el, ctx) {
      const q = tfQuestions.find((x) => x.id === el.dataset.qid);
      if (!q || state.quiz.tf[q.id]) return;
      const choice = el.dataset.choice;
      const correct = (choice === 'T') === q.answer;
      recordObjective('tf', q.id, choice, correct);
      ctx.rerender({ preserveScroll: true });
    },
  },
};

/* ------------------------------- MC view ------------------------------- */

export const practiceMcView = {
  render(ctx) {
    const qset = ctx.query.get('set');
    const stored = ui.practice.mc;
    const set = SETS.includes(qset) ? qset : stored.set;
    if (stored.set !== set) { stored.set = set; stored.index = 0; }
    const list = mcQuestions.filter((q) => q.set === set);
    if (!list.length) return notFound();
    const idx = Math.max(0, Math.min(stored.index || 0, list.length - 1));
    stored.index = idx;
    const q = list[idx];
    const a = state.quiz.mc[q.id];
    const revealedMap = (stored.revealed ||= {});
    const revealed = Boolean(revealedMap[q.id]);
    const st = quizStats('mc', set);
    return `<div class="view practice-view">
      ${practiceHead('单项选择专项', '四选一，选最优。题干常问 NOT / conflicts / needs correction；旁边的「查看」按钮可随时核对答案与解析。', 'PRACTICE · 单项选择')}
      ${setTabs('mc', set)}
      ${objectiveStatsRow('mc', set)}
      <div class="practice-grid">
        <div class="quiz-main">
          <article class="quiz-card">
            <header class="quiz-card-head">
              <div class="quiz-meta">
                <span class="tag">单选</span>
                <span>第 ${idx + 1} / ${list.length} 题</span>
                ${q.unitCode ? `<span class="q-unit">Unit ${esc(q.unitCode)}</span>` : ''}
              </div>
              <button class="btn btn-sm btn-answer-inline ${revealed ? 'is-active' : ''}" data-action="toggle-answer-reveal" data-kind="mc" data-qid="${q.id}" aria-pressed="${revealed}">${icon('eye', 15)} ${revealed ? '收起解析' : '查看答案解析'}</button>
            </header>
            <p class="quiz-stem mc-stem">${esc(q.prompt)}</p>
            <div class="mc-options">
              ${['A', 'B', 'C', 'D'].map((key) => {
                const isCorrectOption = key === q.answer;
                let cls = '';
                if (a) {
                  if (a.choice === key) cls = a.correct ? 'is-correct' : 'is-wrong';
                  else if (isCorrectOption) cls = 'is-correct';
                }
                return `<button class="quiz-option mc-option ${cls}" data-action="answer-mc" data-qid="${q.id}" data-choice="${key}" ${a ? 'disabled' : ''}>
                  <span class="option-key">${key}</span>
                  <span class="option-text">${esc(q.options[key] || '')}</span>
                  ${a && isCorrectOption ? icon('checkCircle', 20, 'option-mark') : ''}
                </button>`;
              }).join('')}
            </div>
            ${a
              ? `<div class="quiz-feedback ${a.correct ? 'ok' : 'bad'}">
                  <div class="feedback-head">${icon(a.correct ? 'checkCircle' : 'x', 19)}<strong>${a.correct ? '回答正确' : '回答错误'}</strong><span>正确答案：${q.answer}</span></div>
                  <div class="feedback-note"><span>解析</span><p>${esc(q.note)}</p></div>
                </div>`
              : `<p class="quiz-tip">${icon('info', 15)} 先圈出题干中的否定词或「选正确/选错误」，再逐一排除。</p>`}
            ${completeBanner('mc', set, st)}
            <footer class="quiz-nav">
              <button class="btn btn-ghost" data-action="quiz-prev" data-kind="mc" ${idx === 0 ? 'disabled' : ''}>${icon('arrowLeft', 16)} 上一题</button>
              <span class="quiz-pos">${idx + 1} / ${list.length}</span>
              <button class="btn btn-primary" data-action="quiz-next" data-kind="mc">${idx + 1 === list.length ? '回到第 1 题' : '下一题'} ${icon('arrowRight', 16)}</button>
            </footer>
          </article>
        </div>
        <aside class="practice-side">
          ${answerPanel('mc', q, revealed)}
          ${answerSheet('mc', list, idx, set)}
        </aside>
      </div>
    </div>`;
  },
  actions: {
    'answer-mc'(el, ctx) {
      const q = mcQuestions.find((x) => x.id === el.dataset.qid);
      if (!q || state.quiz.mc[q.id]) return;
      const choice = el.dataset.choice;
      recordObjective('mc', q.id, choice, choice === q.answer);
      ctx.rerender({ preserveScroll: true });
    },
  },
};

/* ------------------------------ Cloze view ------------------------------ */

function clozeSelection(ctx) {
  const idParam = Number(ctx.query.get('id'));
  const setParam = ctx.query.get('set');
  if (idParam && clozePassages.some((c) => c.id === idParam)) {
    return clozePassages.find((c) => c.id === idParam);
  }
  if (setParam === '甲卷') return clozePassages.find((c) => c.id === 11);
  if (setParam === '乙卷') return clozePassages.find((c) => c.id === 12);
  if (setParam === '专项') return clozePassages.find((c) => c.id === 1);
  return clozePassages.find((c) => c.id === 1);
}

function renderClozeParagraphs(passage, values, submitted, active) {
  const answerMap = Object.fromEntries(passage.answers.map((a) => [a.n, a]));
  return passage.text.split('\n').filter(Boolean).map((line) => {
    const rawParts = line.split(/(\{\{\d+\}\})/);
    const parts = rawParts.map((seg, idx) => {
      const m = seg.match(/^\{\{(\d+)\}\}$/);
      if (!m) {
        let text = seg;
        if (rawParts[idx + 1]?.startsWith('{{')) text = text.replace(/\s+$/, '');
        if (rawParts[idx - 1]?.startsWith('{{')) text = text.replace(/^\s+/, '');
        return esc(text);
      }
      const n = Number(m[1]);
      const chosen = values[n] || values[String(n)] || '';
      const ans = answerMap[n];
      const word = chosen ? (passage.options[chosen] || '') : '';
      if (submitted) {
        const correct = chosen === ans.letter;
        return `<span class="cloze-blank is-submitted ${correct ? 'is-correct' : 'is-wrong'}">
          <span class="blank-num">${n}</span><b>${esc(chosen || '—')}</b><small>${esc(word)}</small>
          ${correct ? '' : `<em>应选 ${ans.letter} · ${esc(ans.word)}</em>`}
        </span>`;
      }
      return `<button class="cloze-blank ${chosen ? 'is-filled' : ''} ${active === n ? 'is-active' : ''}" data-action="cloze-focus" data-n="${n}" aria-label="第 ${n} 空">
        <span class="blank-num">${n}</span>${chosen ? `<b>${esc(chosen)}</b><small>${esc(word)}</small>` : '<em>选词</em>'}
      </button>`;
    }).join('');
    return `<p class="cloze-paragraph">${parts}</p>`;
  }).join('');
}

function clozeAnswersPanel(passage, revealed, submitted, score) {
  return `<div class="answer-panel ${revealed ? 'is-open' : ''}">
    <div class="answer-panel-head">
      <span class="aside-title">${icon('eye', 16)} 答案解析</span>
      <button class="btn btn-sm ${revealed ? 'btn-ghost' : 'btn-primary'} answer-toggle" data-action="toggle-cloze-answer">
        ${icon(revealed ? 'eyeOff' : 'eye', 15)} ${revealed ? '收起' : '查看'}
      </button>
    </div>
    ${revealed
      ? `<div class="answer-panel-body">
          <div class="cloze-answer-grid">
            ${passage.answers.map((a) => `<span><small>${a.n}</small><b>${a.letter}</b><em>${esc(a.word)}</em></span>`).join('')}
          </div>
          <div class="answer-note"><span>解析</span><p>${esc(passage.note)}</p></div>
          <p class="answer-caution">${icon('info', 14)} 答案随时可看；建议先填完再提交。</p>
        </div>`
      : `<p class="answer-peek-hint">12 个词选 10 空，每词最多用一次。答案与解析随时可查。</p>`}
    ${submitted ? `<div class="cloze-score ${score === 10 ? 'is-perfect' : ''}"><strong>${score}<small> / 10</small></strong><span>${score === 10 ? '全对，漂亮。' : '对照解析看错空。'}</span></div>` : ''}
  </div>`;
}

function clozePassagePicker(passage) {
  const list = clozePassages.filter((c) => c.set === '专项');
  return `<div class="cloze-picker">
    <span class="picker-label">专项 10 篇</span>
    <div class="picker-list">
      ${list.map((c) => {
        const done = state.quiz.cloze[c.id]?.submitted;
        return `<a class="picker-chip ${c.id === passage.id ? 'is-active' : ''} ${done ? 'is-done' : ''}" href="#/practice/cloze?id=${c.id}" title="Cloze ${c.id} · ${esc(c.title)}">
          <span>${c.id}</span><small>${esc(c.title)}</small>${done ? icon('check', 12) : ''}
        </a>`;
      }).join('')}
    </div>
  </div>`;
}

export const practiceClozeView = {
  render(ctx) {
    const passage = clozeSelection(ctx);
    if (!passage) return notFound();
    const stored = ui.practice.cloze;
    const passageChanged = stored.passageId !== passage.id;
    if (passageChanged) {
      stored.passageId = passage.id;
      stored.set = passage.set;
      stored.active = null;
    }
    const cz = getClozeState(passage.id);
    cz.values = cz.values || {};
    if (!cz.submitted) {
      if (!stored.active) {
        const firstEmpty = passage.answers.map((a) => a.n).find((n) => !cz.values[n] && !cz.values[String(n)]);
        stored.active = firstEmpty || 1;
      }
    }
    const active = stored.active || 1;
    const revealedMap = (stored.revealed ||= {});
    const revealed = Boolean(revealedMap[passage.id]);
    const submitted = Boolean(cz.submitted);
    const filled = passage.answers.filter((a) => cz.values[a.n] || cz.values[String(a.n)]).length;
    const stSet = clozeStats(passage.set);
    const usedBy = {};
    for (const [n, letter] of Object.entries(cz.values)) if (letter) usedBy[letter] = Number(n);

    return `<div class="view practice-view cloze-view">
      ${practiceHead('选词填空专项', '12 个词选 10 空，只填字母、不改词形；每词最多用一次。旁边可随时查看答案与解析。', 'PRACTICE · 选词填空')}
      <div class="set-tabs cloze-set-tabs" role="tablist" aria-label="选词填空组别">
        <a class="set-tab ${passage.set === '专项' ? 'is-active' : ''}" href="#/practice/cloze?set=${encodeURIComponent('专项')}"><span>专项练习</span><small>10 篇</small></a>
        <a class="set-tab ${passage.set === '甲卷' ? 'is-active' : ''}" href="#/practice/cloze?id=11"><span>模拟甲卷</span><small>Cloze 11</small></a>
        <a class="set-tab ${passage.set === '乙卷' ? 'is-active' : ''}" href="#/practice/cloze?id=12"><span>模拟乙卷</span><small>Cloze 12</small></a>
      </div>
      ${passage.set === '专项' ? clozePassagePicker(passage) : ''}
      <div class="quiz-stats-row cloze-stats-row">
        <div class="quiz-stat"><strong>${stSet.done}<small> / ${stSet.total}</small></strong><span>已提交篇数</span></div>
        <div class="quiz-stat"><strong>${stSet.accuracy}<small>%</small></strong><span>填空正确率</span></div>
        <div class="quiz-progress">${bar(stSet.pct, '选词填空完成进度')}<small>${passage.set === '专项' ? '专项 10 篇进度' : `${setLabel(passage.set)}进度`}</small></div>
      </div>

      <div class="practice-grid cloze-grid">
        <div class="quiz-main">
          <article class="quiz-card cloze-card">
            <header class="quiz-card-head">
              <div class="quiz-meta">
                <span class="tag">Cloze ${passage.id}</span>
                <span>${esc(passage.title === '甲卷' || passage.title === '乙卷' ? `模拟${passage.title}` : passage.title)}</span>
              </div>
              <button class="btn btn-sm btn-answer-inline ${revealed ? 'is-active' : ''}" data-action="toggle-cloze-answer" aria-pressed="${revealed}">${icon('eye', 15)} ${revealed ? '收起解析' : '查看答案解析'}</button>
            </header>
            <div class="cloze-text">${renderClozeParagraphs(passage, cz.values, submitted, active)}</div>

            <div class="word-bank-head"><span>词库 · 12 选 10</span><small>${submitted ? '已提交，答案已锁定' : '先点空格，再点单词；每词只用一次'}</small></div>
            <div class="word-bank">
              ${passage.optionsList.map((o) => {
                const usedAt = usedBy[o.key];
                return `<button class="word-chip ${usedAt ? 'is-used' : ''}" data-action="cloze-pick" data-letter="${o.key}" ${submitted ? 'disabled' : ''}>
                  <span class="chip-key">${o.key}</span><span class="chip-word">${esc(o.word)}</span>${usedAt ? `<small>${usedAt}</small>` : ''}
                </button>`;
              }).join('')}
            </div>

            ${submitted
              ? `<div class="cloze-result ${cz.score === 10 ? 'is-perfect' : ''}">
                  ${icon(cz.score === 10 ? 'spark' : 'target', 22)}
                  <div><strong>答对 ${cz.score} / 10</strong><p>${cz.score === 10 ? '全对。可以进入下一篇或模拟卷。' : '看错空的词性、搭配和上下文线索，再重做一遍。'}</p></div>
                  <div class="cloze-result-actions">
                    <button class="btn btn-sm btn-ghost" data-action="cloze-reset">${icon('refresh', 15)} 重做本篇</button>
                    ${passage.set === '专项' ? `<a class="btn btn-sm btn-primary" href="#/practice/cloze?id=${passage.id < 10 ? passage.id + 1 : 1}">${passage.id < 10 ? '下一篇' : '回到第 1 篇'} ${icon('arrowRight', 15)}</a>` : `<a class="btn btn-sm btn-primary" href="#/practice/cloze?id=1">回专项练习 ${icon('arrowRight', 15)}</a>`}
                  </div>
                </div>`
              : `<div class="cloze-actions">
                  <div class="cloze-action-left">
                    <button class="btn btn-sm btn-ghost" data-action="cloze-clear">${icon('x', 15)} 清空当前空</button>
                    <span class="cloze-fill-count">已填 <strong>${filled}</strong> / 10</span>
                  </div>
                  <button class="btn btn-primary" data-action="cloze-submit" ${filled < 10 ? 'disabled' : ''}>${icon('check', 16)} ${filled < 10 ? `还差 ${10 - filled} 空` : '提交本篇'}</button>
                </div>`}
          </article>
        </div>

        <aside class="practice-side">
          ${clozeAnswersPanel(passage, revealed, submitted, cz.score)}
          <div class="answer-sheet cloze-guide">
            <span class="aside-title">做题提示</span>
            <ul>
              <li>先通读全文，判断空格需要名词、动词还是形容词。</li>
              <li>词库可能跨单元：节日 + 饮食、哲学 + 书画都可能混合。</li>
              <li>填字母即可，不需要改词形；每词最多用一次。</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>`;
  },
  actions: {
    'toggle-cloze-answer'(el, ctx) {
      const id = ui.practice.cloze.passageId;
      const map = (ui.practice.cloze.revealed ||= {});
      const next = !map[id];
      map[id] = next;
      ctx.rerender({ preserveScroll: true });
      revealIfNarrow(next);
    },
    'cloze-focus'(el, ctx) {
      if (state.quiz.cloze[ui.practice.cloze.passageId]?.submitted) return;
      ui.practice.cloze.active = Number(el.dataset.n);
      ctx.rerender({ preserveScroll: true });
    },
    'cloze-pick'(el, ctx) {
      const id = ui.practice.cloze.passageId;
      const cz = getClozeState(id);
      if (cz.submitted) return;
      const letter = el.dataset.letter;
      const passage = clozePassages.find((c) => c.id === id);
      const active = ui.practice.cloze.active || 1;
      const usedAt = Object.entries(cz.values).find(([, v]) => v === letter)?.[0];
      if (usedAt && Number(usedAt) !== active) {
        ctx.toast(`「${passage.options[letter]}」已用于第 ${usedAt} 空，先点击那一空清空，或换一个词`);
        return;
      }
      if (cz.values[active] === letter) {
        delete cz.values[active];
      } else {
        cz.values[active] = letter;
      }
      // move focus to next empty blank
      const nextEmpty = passage.answers.map((a) => a.n).find((n) => !cz.values[n]);
      ui.practice.cloze.active = nextEmpty || active;
      saveClozeState();
      ctx.rerender({ preserveScroll: true });
    },
    'cloze-clear'(el, ctx) {
      const id = ui.practice.cloze.passageId;
      const cz = getClozeState(id);
      if (cz.submitted) return;
      const active = ui.practice.cloze.active || 1;
      delete cz.values[active];
      saveClozeState();
      ctx.rerender({ preserveScroll: true });
    },
    'cloze-submit'(el, ctx) {
      const id = ui.practice.cloze.passageId;
      const passage = clozePassages.find((c) => c.id === id);
      const cz = getClozeState(id);
      if (cz.submitted) return;
      let score = 0;
      for (const a of passage.answers) {
        if (cz.values[a.n] === a.letter) score++;
      }
      cz.submitted = true;
      cz.score = score;
      saveClozeState();
      ctx.toast(`本篇答对 ${score} / 10`);
      ctx.rerender({ preserveScroll: true });
    },
    'cloze-reset'(el, ctx) {
      const id = ui.practice.cloze.passageId;
      resetCloze(id);
      ui.practice.cloze.active = null;
      ctx.toast('已重置本篇，可以重做');
      ctx.rerender({ preserveScroll: true });
    },
  },
};

/* ------------------------- Shared objective actions ------------------------- */

function revealIfNarrow(revealed) {
  if (!revealed) return;
  requestAnimationFrame(() => {
    if (window.innerWidth <= 980) {
      document.querySelector('.answer-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}


function currentObjective(kind) {
  const store = ui.practice[kind];
  const list = (kind === 'tf' ? tfQuestions : mcQuestions).filter((q) => q.set === store.set);
  return { store, list };
}

export const practiceObjectiveActions = {
  'toggle-answer-reveal'(el, ctx) {
    const kind = el.dataset.kind;
    const store = ui.practice[kind];
    const map = (store.revealed ||= {});
    const next = !map[el.dataset.qid];
    map[el.dataset.qid] = next;
    ctx.rerender({ preserveScroll: true });
    revealIfNarrow(next);
  },
  'quiz-prev'(el, ctx) {
    const kind = el.dataset.kind;
    const { store, list } = currentObjective(kind);
    if (!list.length) return;
    store.index = (Math.max(0, store.index || 0) - 1 + list.length) % list.length;
    ctx.rerender({ preserveScroll: true });
  },
  'quiz-next'(el, ctx) {
    const kind = el.dataset.kind;
    const { store, list } = currentObjective(kind);
    if (!list.length) return;
    store.index = ((store.index || 0) + 1) % list.length;
    ctx.rerender({ preserveScroll: true });
  },
  'quiz-jump'(el, ctx) {
    const kind = el.dataset.kind;
    const { store, list } = currentObjective(kind);
    const i = Number(el.dataset.index);
    if (i >= 0 && i < list.length) store.index = i;
    ctx.rerender({ preserveScroll: true });
  },
  'quiz-reset'(el, ctx) {
    const kind = el.dataset.kind;
    const set = el.dataset.set;
    resetQuizAnswers(kind, set);
    const store = ui.practice[kind];
    store.index = 0;
    store.revealed = {};
    ctx.toast('已重置本组答案');
    ctx.rerender({ preserveScroll: true });
  },
};

/* ----------------------------- Practice home ----------------------------- */

function practiceSetLinks(kind, set) {
  const base = kind === 'tf' ? 'tf' : 'mc';
  return `${SETS.map((s) => {
    const st = quizStats(kind, s);
    return `<a class="practice-set-link" href="#/practice/${base}?set=${encodeURIComponent(s)}">
      <span>${setLabel(s)}</span><small>${st.answered}/${st.total} 已答</small>${icon('chevronRight', 14)}
    </a>`;
  }).join('')}`;
}

function mockCard(name, clozeId) {
  const set = name;
  const tf = tfQuestions.filter((q) => q.set === set).length;
  const mc = mcQuestions.filter((q) => q.set === set).length;
  const prompts = mockWriting[set] || [];
  return `<article class="mock-card">
    <div class="mock-card-head">
      <div><span class="kicker">MOCK PAPER</span><h3>模拟${set}</h3></div>
      <span class="mock-tag">90 分钟 · 100 分</span>
    </div>
    <div class="mock-parts">
      <a href="#/practice/tf?set=${encodeURIComponent(set)}"><span class="mock-part-name">判断题</span><span>${tf} 题 · 10 分</span>${icon('arrowRight', 15)}</a>
      <a href="#/practice/mc?set=${encodeURIComponent(set)}"><span class="mock-part-name">单项选择</span><span>${mc} 题 · 30 分</span>${icon('arrowRight', 15)}</a>
      <a href="#/practice/cloze?id=${clozeId}"><span class="mock-part-name">选词填空</span><span>Cloze ${clozeId} · 10 分</span>${icon('arrowRight', 15)}</a>
      <div class="mock-part disabled"><span class="mock-part-name">写作</span><span>三选二 · 50 分</span></div>
    </div>
    <details class="mock-writing">
      <summary>查看写作题 ${icon('chevronDown', 15)}</summary>
      <ol>${prompts.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
    </details>
  </article>`;
}

export const practiceHomeView = {
  render() {
    const tf = quizStats('tf');
    const mc = quizStats('mc');
    const cz = clozeStats();
    const overall = getPracticeProgress();
    const cards = [
      {
        kind: 'tf', href: `#/practice/tf?set=${encodeURIComponent('专项')}`, icon: 'checkCircle', title: '判断题',
        en: 'TRUE / FALSE', desc: '写 T / F，不写勾叉。专项 50 题，另有甲/乙卷各 10 题。',
        stats: tf, statLine: `已答 ${tf.answered}/${tf.total} · 正确率 ${tf.accuracy}%`, setLinks: practiceSetLinks('tf'),
      },
      {
        kind: 'mc', href: `#/practice/mc?set=${encodeURIComponent('专项')}`, icon: 'list', title: '单项选择',
        en: 'MULTIPLE CHOICE', desc: '四选一，题干与选项较长；专项 75 题，另有甲/乙卷各 15 题。',
        stats: mc, statLine: `已答 ${mc.answered}/${mc.total} · 正确率 ${mc.accuracy}%`, setLinks: practiceSetLinks('mc'),
      },
      {
        kind: 'cloze', href: '#/practice/cloze', icon: 'fill', title: '选词填空',
        en: 'CLOZE', desc: '12 词选 10 空，只填字母；专项 10 篇 + 甲/乙卷各 1 篇。',
        stats: { ...cz, total: cz.total, pct: cz.pct }, statLine: `已提交 ${cz.done}/${cz.total} 篇 · 填空正确率 ${cz.accuracy}%`, setLinks: '',
      },
    ];
    return `<div class="view practice-home-view">
      <header class="page-head page-head-practice-home">
        <div class="page-head-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>PRACTICE LAB · 专项训练</div>
          <h1>把知识变成题感</h1>
          <p>${tf.total} 道判断、${mc.total} 道单选、${cz.total} 篇选词填空，再加甲/乙两套模拟卷。每题即时解析，答案解析随时可查。</p>
        </div>
        <div class="page-head-progress">
          ${progressRing(overall.pct, 78, 5)}
          <div><strong>${overall.pct}<small>%</small></strong><span>客观题进度</span></div>
        </div>
      </header>

      <div class="practice-cards">
        ${cards.map((c, i) => `<article class="practice-card practice-${c.kind}">
          <div class="practice-card-head">
            <span class="practice-card-icon">${icon(c.icon, 24)}</span>
            <div class="practice-card-title"><span class="kicker">${c.en}</span><h2>${c.title}</h2></div>
            <span class="practice-card-no">0${i + 1}</span>
          </div>
          <p class="practice-card-desc">${c.desc}</p>
          <div class="practice-card-stats">
            <strong>${c.statLine}</strong>
            ${bar(c.stats.pct, `${c.title}进度`)}
          </div>
          ${c.kind === 'cloze'
            ? `<div class="practice-set-links">
                <a class="practice-set-link" href="#/practice/cloze?set=${encodeURIComponent('专项')}"><span>专项练习</span><small>10 篇</small>${icon('chevronRight', 14)}</a>
                <a class="practice-set-link" href="#/practice/cloze?id=11"><span>模拟甲卷</span><small>Cloze 11</small>${icon('chevronRight', 14)}</a>
                <a class="practice-set-link" href="#/practice/cloze?id=12"><span>模拟乙卷</span><small>Cloze 12</small>${icon('chevronRight', 14)}</a>
              </div>`
            : `<div class="practice-set-links">${c.setLinks}</div>`}
          <a class="btn btn-primary practice-card-cta" href="${c.href}">${c.stats.pct ? '继续练习' : '开始练习'} ${icon('arrowRight', 16)}</a>
        </article>`).join('')}
      </div>

      <section class="section">
        <div class="section-head">
          <div>
            <span class="kicker">MOCK EXAMS</span>
            <h2>甲卷 / 乙卷 · 分项演练</h2>
            <p>按 90 分钟考试结构拆分：判断 10 + 单选 15 + 选词 10 + 写作三选二。可以分项练，也可以自己计时整套过。</p>
          </div>
        </div>
        <div class="mock-grid">
          ${mockCard('甲卷', 11)}
          ${mockCard('乙卷', 12)}
        </div>
      </section>

      <section class="section">
        <div class="practice-tips-card">
          <div class="practice-tips-copy">
            <span class="kicker">EXAM TIPS</span>
            <h2>刷题时记住这三件事</h2>
            <ul>
              <li>${icon('checkCircle', 16)} 判断题写 <strong>T / F</strong>，不要打勾叉；单选只选一个。</li>
              <li>${icon('checkCircle', 16)} 选词填空<strong>可能跨单元</strong>：节日 + 饮食、哲学 + 书画都可能混合。</li>
              <li>${icon('checkCircle', 16)} 错题不要只看答案，回到<strong>单元考点卡</strong>把「为什么」补上。</li>
            </ul>
          </div>
          <div class="practice-tips-side">
            <span class="aside-title">答案与解析</span>
            <p>每一道题、每一篇选词填空的旁边都有「查看答案解析」按钮，<strong>任何时候</strong>都可以打开核对，不必先提交。</p>
            <a class="btn btn-ghost btn-sm" href="#/practice/tf?set=${encodeURIComponent('专项')}">从判断题开始 ${icon('arrowRight', 15)}</a>
          </div>
        </div>
      </section>
    </div>`;
  },
};
