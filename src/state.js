import { stats, units, highFreqWords, essays, tfQuestions, mcQuestions, clozePassages } from './data/index.js';

const KEY = 'gdufs26PreEnglishFT-review-state-v1';

const defaults = () => ({
  version: 1,
  theme: null,
  units: {},
  plan: {},
  vocabKnown: {},
  termsKnown: {},
  essaysMastered: {},
  pitfallsKnown: {},
  unitSelftest: {},
  quiz: {
    tf: {},
    mc: {},
    cloze: {},
  },
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults();
    const base = defaults();
    return {
      ...base,
      ...parsed,
      units: parsed.units || {},
      plan: parsed.plan || {},
      vocabKnown: parsed.vocabKnown || {},
      termsKnown: parsed.termsKnown || {},
      essaysMastered: parsed.essaysMastered || {},
      pitfallsKnown: parsed.pitfallsKnown || {},
      unitSelftest: parsed.unitSelftest || {},
      quiz: {
        tf: parsed.quiz?.tf || {},
        mc: parsed.quiz?.mc || {},
        cloze: parsed.quiz?.cloze || {},
      },
    };
  } catch {
    return defaults();
  }
}

export const state = load();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* 本地存储不可用时仍可正常浏览 */
  }
}

export function initTheme() {
  const saved = state.theme;
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  return theme;
}

export function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  state.theme = next;
  save();
  return next;
}

export function toggleMap(mapName, id) {
  if (!state[mapName]) state[mapName] = {};
  if (state[mapName][id]) delete state[mapName][id];
  else state[mapName][id] = true;
  save();
  return Boolean(state[mapName][id]);
}

export function countMap(mapName) {
  return Object.keys(state[mapName] || {}).length;
}

export function getUnitProgress() {
  const done = units.filter((u) => state.units[u.id]).length;
  return { done, total: units.length, pct: Math.round((done / units.length) * 100) };
}

export function getVocabProgress() {
  const done = highFreqWords.filter((w) => state.vocabKnown[w.id]).length;
  return { done, total: highFreqWords.length, pct: Math.round((done / highFreqWords.length) * 100) };
}

export function getEssayProgress() {
  const done = essays.filter((e) => state.essaysMastered[e.id]).length;
  return { done, total: essays.length, pct: Math.round((done / essays.length) * 100) };
}

export function getPlanProgress() {
  const done = Object.keys(state.plan || {}).length;
  return { done, total: 6, pct: Math.round((Math.min(done, 6) / 6) * 100) };
}

export function quizStats(kind, set) {
  const list = kind === 'tf' ? tfQuestions : mcQuestions;
  const items = set ? list.filter((q) => q.set === set) : list;
  const answered = items.filter((q) => state.quiz[kind][q.id]);
  const correct = answered.filter((q) => state.quiz[kind][q.id].correct).length;
  return { answered: answered.length, correct, total: items.length, pct: items.length ? Math.round((answered.length / items.length) * 100) : 0, accuracy: answered.length ? Math.round((correct / answered.length) * 100) : 0 };
}

export function clozeStats(set) {
  const items = set ? clozePassages.filter((c) => c.set === set) : clozePassages;
  const submitted = items.filter((c) => state.quiz.cloze[c.id]?.submitted);
  const correct = submitted.reduce((sum, c) => sum + (state.quiz.cloze[c.id]?.score || 0), 0);
  const totalBlanks = submitted.length * 10;
  return { done: submitted.length, total: items.length, correct, totalBlanks, accuracy: totalBlanks ? Math.round((correct / totalBlanks) * 100) : 0, pct: items.length ? Math.round((submitted.length / items.length) * 100) : 0 };
}

export function getPracticeProgress() {
  const tf = quizStats('tf');
  const mc = quizStats('mc');
  const cz = clozeStats();
  const done = tf.answered + mc.answered + cz.done;
  const total = tf.total + mc.total + cz.total;
  return { done, total, pct: Math.round((done / total) * 100), tf, mc, cloze: cz };
}

export function getOverallProgress() {
  const unitsP = getUnitProgress();
  const vocabP = getVocabProgress();
  const essayP = getEssayProgress();
  const practiceP = getPracticeProgress();
  const pct = Math.round(unitsP.pct * 0.35 + vocabP.pct * 0.15 + practiceP.pct * 0.3 + essayP.pct * 0.2);
  return { pct, units: unitsP, vocab: vocabP, essays: essayP, practice: practiceP };
}

export function resetQuizAnswers(kind, set) {
  const list = kind === 'tf' ? tfQuestions : mcQuestions;
  for (const q of list) {
    if (!set || q.set === set) delete state.quiz[kind][q.id];
  }
  save();
}

export function recordObjective(kind, qid, choice, correct) {
  state.quiz[kind][qid] = { choice, correct: Boolean(correct), at: Date.now() };
  save();
}

export function getClozeState(id) {
  if (!state.quiz.cloze[id]) state.quiz.cloze[id] = { values: {}, submitted: false, score: null };
  if (!state.quiz.cloze[id].values) state.quiz.cloze[id].values = {};
  return state.quiz.cloze[id];
}

export function saveClozeState() {
  save();
}

export function resetCloze(id) {
  delete state.quiz.cloze[id];
  save();
}
