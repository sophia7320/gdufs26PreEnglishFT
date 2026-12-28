import {
  units, readings, essays, pitfalls, classics, highFreqWords, termCards, coreTerms, clozePassages,
} from './data/index.js';
import { esc, icon } from './utils.js';

let index = null;

export function buildSearchIndex() {
  if (index) return index;
  const items = [];
  for (const u of units) {
    items.push({
      type: '单元', tag: `Unit ${u.id}`,
      title: `${u.title} · ${u.en}`,
      subtitle: `${u.scope} · ${u.tagline}`,
      href: `#/unit/${u.id}/background`,
      hay: `${u.title} ${u.en} ${u.tagline} ${u.desc} ${u.hook} ${u.terms.map((t) => `${t.cn} ${t.en}`).join(' ')} ${u.chapters.join(' ')}`,
    });
    for (const t of u.terms) {
      items.push({
        type: '核心术语', tag: `Unit ${u.id}`,
        title: t.en || t.cn,
        subtitle: `${t.cn} · ${t.tip}`,
        href: `#/unit/${u.id}/terms`,
        hay: `${t.cn} ${t.en} ${t.tip} ${u.title}`,
      });
    }
    for (const t of u.coreTerms) {
      items.push({
        type: '考点词', tag: `Unit ${u.id}`,
        title: t.term,
        subtitle: `${t.meaning} · ${t.point}`,
        href: `#/unit/${u.id}/core`,
        hay: `${t.term} ${t.meaning} ${t.point} ${t.example} ${u.title}`,
      });
    }
  }
  for (const w of highFreqWords) {
    items.push({
      type: '高频词', tag: `Unit ${w.unit}`,
      title: w.word,
      subtitle: `${w.cn} · ${w.collocation}`,
      href: `#/vocab?tab=high&q=${encodeURIComponent(w.word)}`,
      hay: `${w.word} ${w.cn} ${w.collocation} Unit ${w.unit}`,
    });
  }
  for (const e of essays) {
    items.push({
      type: '范文', tag: `No. ${e.id}`,
      title: e.title,
      subtitle: e.takeaway,
      href: `#/writing/${e.id}`,
      hay: `${e.title} ${e.question} ${e.takeaway} ${e.paragraphs.map((p) => p.en + ' ' + p.cn).join(' ')}`,
    });
  }
  for (const r of readings) {
    items.push({
      type: '课文精读', tag: `Unit ${r.id}`,
      title: `${r.id} · ${r.title}`,
      subtitle: `p.${r.pages} · ${r.lineCount} 句逐行双语 · ${r.selfTests.length} 条自测`,
      href: `#/reading/${r.id}`,
      hay: `${r.id} ${r.title} ${r.titleEn} ${r.paragraphs.map((p) => p.lines.map(([en, cn]) => en + ' ' + cn).join(' ')).join(' ')}`,
    });
  }
  for (const p of pitfalls) {
    items.push({
      type: '易错', tag: '考前速记',
      title: p,
      subtitle: '最容易写反的 12 组',
      href: '#/quick?to=pitfalls',
      hay: p,
    });
  }
  for (const c of classics) {
    items.push({
      type: '名言', tag: c.code,
      title: c.en,
      subtitle: c.note,
      href: `#/vocab?tab=classics&q=${encodeURIComponent(c.en.split(' ').slice(0, 4).join(' '))}`,
      hay: `${c.code} ${c.note} ${c.en}`,
    });
  }
  for (const c of clozePassages) {
    items.push({
      type: '选词填空', tag: `Cloze ${c.id}`,
      title: `${c.title} · Cloze ${c.id}`,
      subtitle: `${c.set} · ${c.optionsList.length} 选 10`,
      href: `#/practice/cloze?id=${c.id}`,
      hay: `${c.title} Cloze ${c.id} ${c.set} ${Object.values(c.options).join(' ')}`,
    });
  }
  index = items;
  return index;
}

export function searchAll(raw) {
  const q = raw.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored = [];
  for (const item of buildSearchIndex()) {
    const hay = item.hay.toLowerCase();
    if (!tokens.every((t) => hay.includes(t))) continue;
    const title = item.title.toLowerCase();
    let score = 1;
    if (title === q) score += 20;
    if (title.startsWith(q)) score += 10;
    if (title.includes(q)) score += 6;
    if (item.subtitle.toLowerCase().includes(q)) score += 2;
    const order = { 考点词: 5, 核心术语: 4, 高频词: 4, 范文: 3, 单元: 3, 课文精读: 2, 易错: 2, 名言: 2, 选词填空: 1 };
    score += order[item.type] || 0;
    scored.push({ item, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, 28).map((x) => x.item);
}

const QUICK_LINKS = [
  { label: '刷判断题', desc: '50 道专项 + 甲乙卷', href: '#/practice/tf', icon: 'checkCircle' },
  { label: '背高频词', desc: '60 个 Language Focus 原词', href: '#/flashcards?deck=high', icon: 'cards' },
  { label: '练选词填空', desc: '12 篇 · 120 空', href: '#/practice/cloze', icon: 'fill' },
  { label: '看写作范文', desc: '10 篇可迁移范文', href: '#/writing', icon: 'pen' },
  { label: '考前 12 组易错', desc: '最容易写反的清单', href: '#/quick?to=pitfalls', icon: 'warning' },
];

export function renderSearchResults(view, raw) {
  const q = raw.trim();
  if (!q) {
    return `<div class="search-empty-hint">输入中文或英文关键词，例如「dietotherapy」「中庸」「清明」「石狮」</div>
      <div class="search-quick">
        ${QUICK_LINKS.map((x) => `<a class="search-quick-item" href="${x.href}">${icon(x.icon, 18)}<span><strong>${x.label}</strong><small>${x.desc}</small></span>${icon('arrowRight', 15)}</a>`).join('')}
      </div>`;
  }
  const results = searchAll(q);
  if (!results.length) {
    return `<div class="search-empty">${icon('search', 26)}<p>没有找到「${esc(q)}」</p><span>试试更短的关键词，或直接进入单元与词汇手册。</span></div>`;
  }
  return `<div class="search-count">找到 <strong>${results.length}</strong> 条结果</div>
    <div class="search-list">
      ${results.map((r) => `<a class="search-result" href="${r.href}">
        <span class="search-type">${esc(r.type)}</span>
        <span class="search-main"><strong>${esc(r.title)}</strong><small>${esc(r.subtitle)}</small></span>
        <span class="search-tag">${esc(r.tag)}</span>
        ${icon('arrowUpRight', 15)}
      </a>`).join('')}
    </div>`;
}
