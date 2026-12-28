import { units } from './units.js';
import { readings, readingGuideHtml } from './reading.js';
import { essays, essayIntroHtml, essayPhrases } from './essays.js';
import { cet4, classics } from './vocab.js';
import { quickUnits, pitfalls, matrix, writingGuide as reviewWritingGuide } from './review.js';
import * as overview from './overview.js';
import { tfQuestions, mcQuestions, clozePassages, mockWriting } from './questions.js';

export {
  units,
  readings,
  readingGuideHtml,
  essays,
  essayIntroHtml,
  essayPhrases,
  cet4,
  classics,
  quickUnits,
  pitfalls,
  matrix,
  overview,
  tfQuestions,
  mcQuestions,
  clozePassages,
  mockWriting,
};

export const unitById = Object.fromEntries(units.map((u) => [u.id, u]));
export const priorityOrder = ['5', '12', '7', '9', '2', '11'];
export const sidebarUnits = priorityOrder.map((id) => unitById[id]).filter(Boolean);
export const readingById = Object.fromEntries(readings.map((r) => [r.id, r]));
export const essayById = Object.fromEntries(essays.map((e) => [e.id, e]));

export const highFreqWords = units.flatMap((u) => u.highFreq);
export const termCards = units.flatMap((u) =>
  u.terms.map((t, i) => ({ ...t, unit: u.id, index: i, key: `${u.id}-${i}` }))
);
export const coreTerms = units.flatMap((u) =>
  u.coreTerms.map((t, i) => ({ ...t, unit: u.id, index: i, key: `${u.id}-${i}` }))
);

export const stats = {
  units: units.length,
  terms: termCards.length,
  coreTerms: coreTerms.length,
  highFreq: highFreqWords.length,
  cet4: cet4.length,
  essays: essays.length,
  readings: readings.length,
  tf: tfQuestions.length,
  mc: mcQuestions.length,
  cloze: clozePassages.length,
  classics: classics.length,
  objective: tfQuestions.length + mcQuestions.length,
};

export const unitTabs = {
  '2': ['background', 'terms', 'core', 'exam', 'vocab', 'quiz'],
  '5': ['background', 'terms', 'core', 'exam', 'vocab', 'quiz'],
  '7': ['background', 'terms', 'core', 'exam', 'vocab', 'quiz'],
  '9': ['background', 'terms', 'core', 'exam', 'vocab', 'quiz'],
  '12': ['background', 'terms', 'core', 'exam', 'vocab', 'quiz'],
  '11': ['background', 'terms', 'quiz'],
};
