import { readings, readingById, readingGuideHtml, unitById, sidebarUnits } from '../data/index.js';
import { esc, icon, mdToHtml, progressRing } from '../utils.js';
import { state } from '../state.js';

const UNIT_ORDER = ['5', '12', '7', '9', '2', '11'];

function notFound() {
  return `<div class="view not-found"><span class="big-seal">卷</span><h1>没有找到这篇课文</h1><p>请从课文译读总览重新选择。</p><a class="btn btn-primary" href="#/reading">返回课文译读</a></div>`;
}

export const readingView = {
  render() {
    const groups = UNIT_ORDER.map((id) => ({
      unit: unitById[id],
      items: readings.filter((r) => r.unit === id),
    })).filter((g) => g.items.length && g.unit);
    const totalPages = readings.reduce((sum, r) => sum + r.paragraphs.length, 0);
    return `<div class="view reading-index-view">
      <header class="page-head page-head-reading">
        <div class="page-head-copy">
          <div class="eyebrow"><span class="eyebrow-line"></span>CLOSE READING · 课文译读</div>
          <h1>把课文读薄，把考点读厚</h1>
          <p>11 篇必读课文的中文译读与中英自测。按原文顺序逐段意译，保留主要细节，帮你把英文原句和中文逻辑对上。</p>
        </div>
        <div class="page-head-stats">
          <div><strong>${readings.length}</strong><span>篇课文</span></div>
          <div><strong>${totalPages}</strong><span>段译读</span></div>
          <div><strong>${readings.reduce((s, r) => s + r.selfTests.length, 0)}</strong><span>条中英自测</span></div>
        </div>
      </header>

      <details class="reading-guide">
        <summary><span>${icon('book', 18)} 复习导读：先抓住两条主线</span>${icon('chevronDown', 18)}</summary>
        <div class="prose reading-guide-body">${mdToHtml(readingGuideHtml)}</div>
      </details>

      <div class="reading-groups">
        ${groups.map((g) => `<section class="reading-group" style="--uc:${g.unit.color}">
          <div class="reading-group-head">
            <span class="reading-group-seal">${g.unit.glyph}</span>
            <div>
              <h2>Unit ${g.unit.id} · ${esc(g.unit.title)}</h2>
              <p>${esc(g.unit.scope)} · ${esc(g.unit.en)}</p>
            </div>
            <a class="text-link" href="#/unit/${g.unit.id}/background">回单元 ${icon('arrowRight', 15)}</a>
          </div>
          <div class="reading-card-list">
            ${g.items.map((r) => `<a class="reading-card" href="#/reading/${r.id}">
              <span class="reading-card-code">${r.id}</span>
              <div class="reading-card-main">
                <h3>${esc(r.title)}</h3>
                <p>p.${r.pages} · ${r.paragraphs.length} 段中文译读 · ${r.selfTests.length} 条中英自测</p>
              </div>
              <span class="reading-card-go">${icon('arrowRight', 18)}</span>
            </a>`).join('')}
          </div>
        </section>`).join('')}
      </div>
    </div>`;
  },
};

export const readingDetailView = {
  render(ctx) {
    const reading = readingById[ctx.parts[1]];
    if (!reading) return notFound();
    const unit = unitById[reading.unit];
    const idx = readings.findIndex((r) => r.id === reading.id);
    const prev = readings[idx - 1];
    const next = readings[idx + 1];
    const posPct = Math.round(((idx + 1) / readings.length) * 100);
    return `<div class="view reading-detail-view" style="--uc:${unit?.color || '#8a6a4a'}">
      <header class="reading-hero">
        <div class="reading-hero-main">
          <div class="unit-breadcrumb"><a href="#/reading">课文译读</a>${icon('chevronRight', 13)}<span>${reading.id}</span></div>
          <div class="reading-hero-meta">
            <span class="reading-big-code">${reading.id}</span>
            <span class="pill">Unit ${unit?.id} · ${esc(unit?.title || '')}</span>
            <span class="pill">课本 p.${reading.pages}</span>
          </div>
          <h1>${esc(reading.title)}</h1>
          <p>${reading.paragraphs.length} 段中文译读 · ${reading.selfTests.length} 条中英自测 · 读完可直接回单元词卡与题库</p>
        </div>
        <div class="reading-hero-side">
          <div class="reading-pos">${progressRing(posPct, 64, 6)}<div><strong>${idx + 1}<small> / ${readings.length}</small></strong><span>课文进度</span></div></div>
          <a class="btn btn-primary btn-sm" href="#/unit/${reading.unit}/core">看本单元考点 ${icon('arrowRight', 15)}</a>
        </div>
      </header>

      <div class="with-aside">
        <div class="reading-main">
          <div class="reading-paper">
            <div class="paper-head">
              <span class="paper-kicker">中文译读 · TRANSLATION</span>
              <span class="paper-note">${icon('info', 14)} 按原文顺序意译，保留主要细节</span>
            </div>
            <div class="translation-list">
              ${reading.paragraphs.map((p) => `<article class="translation-para">
                <span class="para-no">${String(p.n).padStart(2, '0')}</span>
                <p>${esc(p.text)}</p>
              </article>`).join('')}
            </div>
          </div>

          ${reading.selfTests.length ? `<section class="reading-selftest">
            <div class="reading-selftest-head">
              <div><span class="kicker">BILINGUAL CHECK</span><h2>中英自测</h2><p>先看英文原句，在心里说出中文与考点，再展开核对。</p></div>
              <span class="pill">${reading.selfTests.length} 条</span>
            </div>
            <div class="reading-test-list">
              ${reading.selfTests.map((t, i) => `<details class="reading-test">
                <summary><span class="test-no">${String(i + 1).padStart(2, '0')}</span><p>${esc(t.en)}</p>${icon('chevronDown', 17)}</summary>
                <div class="reading-test-answer"><span>参考中文</span><p>${esc(t.cn)}</p></div>
              </details>`).join('')}
            </div>
          </section>` : ''}

          <nav class="reading-pager">
            ${prev ? `<a class="pager-link prev" href="#/reading/${prev.id}"><span>${icon('arrowLeft', 16)} 上一篇</span><strong>${prev.id} · ${esc(prev.title)}</strong></a>` : '<span></span>'}
            ${next ? `<a class="pager-link next" href="#/reading/${next.id}"><span>下一篇 ${icon('arrowRight', 16)}</span><strong>${next.id} · ${esc(next.title)}</strong></a>` : '<span></span>'}
          </nav>
        </div>

        <aside class="unit-aside">
          <div class="aside-card">
            <span class="aside-title">本篇信息</span>
            <div class="aside-facts">
              <div><span>单元</span><strong>Unit ${unit?.id} ${esc(unit?.title || '')}</strong></div>
              <div><span>课本页序</span><strong>p.${reading.pages}</strong></div>
              <div><span>译读段落</span><strong>${reading.paragraphs.length} 段</strong></div>
              <div><span>中英自测</span><strong>${reading.selfTests.length} 条</strong></div>
            </div>
            <a class="btn btn-primary btn-sm btn-block" href="#/unit/${reading.unit}/background">回 Unit ${unit?.id} 单元页</a>
            <a class="btn btn-ghost btn-sm btn-block" href="#/unit/${reading.unit}/quiz">做本单元自测 ${icon('arrowRight', 15)}</a>
          </div>
          <div class="aside-card">
            <span class="aside-title">全部课文</span>
            <div class="aside-reading-list">
              ${readings.map((r) => {
                const u = unitById[r.unit];
                return `<a href="#/reading/${r.id}" class="${r.id === reading.id ? 'is-active' : ''}" style="--uc:${u?.color || '#8a6a4a'}">
                  <span class="aside-code">${r.id}</span>
                  <span><strong>${esc(r.title)}</strong><small>Unit ${r.unit} · p.${r.pages}</small></span>
                  ${icon('chevronRight', 14)}
                </a>`;
              }).join('')}
            </div>
          </div>
        </aside>
      </div>
    </div>`;
  },
};
