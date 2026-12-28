import { buildSearchIndex, renderSearchResults } from './search.js';
import {
  unitById, readingById, essayById, sidebarUnits,
} from './data/index.js';
import {
  state, initTheme, toggleTheme, getOverallProgress, getUnitProgress, getVocabProgress, getEssayProgress,
} from './state.js';
import { esc, icon, progressRing } from './utils.js';
import { ui } from './uiState.js';
import { homeView } from './views/home.js';
import { planView } from './views/plan.js';
import { unitsView, unitView } from './views/units.js';
import { readingView, readingDetailView } from './views/reading.js';
import { vocabView, flashcardsView } from './views/vocab.js';
import {
  practiceHomeView, practiceTfView, practiceMcView, practiceClozeView, practiceObjectiveActions,
} from './views/practice.js';
import { writingView, essayView } from './views/writing.js';
import { quickView } from './views/quick.js';

const appEl = document.getElementById('app');
let currentView = null;
let currentCtx = null;
let searchActiveIndex = 0;
let toastTimer = null;

const navGroups = [
  {
    title: '学习总览',
    items: [
      { label: '首页', href: '#/', match: 'home', icon: 'home' },
      { label: '复习路线', href: '#/plan', match: 'plan', icon: 'map' },
    ],
  },
  {
    title: '知识单元',
    items: [
      { label: '知识地图', href: '#/units', match: 'units', icon: 'grid' },
      ...sidebarUnits.map((u) => ({
        label: u.title,
        href: `#/unit/${u.id}`,
        match: `unit-${u.id}`,
        glyph: u.glyph,
        color: u.color,
        num: u.num,
      })),
    ],
  },
  {
    title: '深度资料',
    items: [
      { label: '课文译读', href: '#/reading', match: 'reading', icon: 'reading', meta: '11' },
      { label: '词汇手册', href: '#/vocab', match: 'vocab', icon: 'book', meta: '60+' },
      { label: '闪卡记忆', href: '#/flashcards', match: 'flashcards', icon: 'cards' },
    ],
  },
  {
    title: '实战输出',
    items: [
      { label: '专项训练', href: '#/practice', match: 'practice', icon: 'target', meta: '187' },
      { label: '写作工坊', href: '#/writing', match: 'writing', icon: 'pen', meta: '10' },
      { label: '考前速记', href: '#/quick', match: 'quick', icon: 'spark' },
    ],
  },
];

function sidebarNavHtml() {
  return navGroups.map((g) => `<div class="side-group">
    <span class="side-group-title">${g.title}</span>
    ${g.items.map((it) => {
      if (it.glyph) {
        return `<a class="side-link side-unit" href="${it.href}" data-match="${it.match}" style="--uc:${it.color}">
          <span class="side-seal">${it.glyph}</span>
          <span class="side-label">${esc(it.label)}</span>
          <span class="side-num">${it.num}</span>
        </a>`;
      }
      return `<a class="side-link" href="${it.href}" data-match="${it.match}">
        <span class="side-icon">${icon(it.icon, 17)}</span>
        <span class="side-label">${esc(it.label)}</span>
        ${it.meta ? `<span class="side-num">${it.meta}</span>` : ''}
      </a>`;
    }).join('')}
  </div>`).join('');
}

function shellHtml() {
  return `
    <a class="skip-link" href="#main">跳到主要内容</a>
    <header class="topbar">
      <button class="icon-btn menu-btn" data-action="toggle-nav" aria-label="打开导航" aria-expanded="false">${icon('menu', 21)}</button>
      <a class="brand" href="#/" aria-label="gdufs26PreEnglishFT · 首页">
        <span class="brand-seal">G</span>
        <span class="brand-text"><strong>gdufs26PreEnglishFT</strong><small>中国文化概况英语 · 期末复习</small></span>
      </a>
      <div class="topbar-crumb" id="topbarTitle"></div>
      <div class="topbar-actions">
        <button class="search-trigger" data-action="open-search" aria-label="全站搜索">
          ${icon('search', 17)}<span class="search-trigger-text">搜索知识、术语、范文…</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <button class="icon-btn theme-btn" id="themeBtn" data-action="toggle-theme" aria-label="切换主题"></button>
        <a class="top-progress" id="topProgress" href="#/plan" aria-label="总复习进度"></a>
      </div>
    </header>
    <div class="shell">
      <aside class="sidebar" id="sidebar" aria-label="主导航">
        <div class="sidebar-scroll">${sidebarNavHtml()}</div>
        <div class="sidebar-foot">
          <div class="sidebar-progress" id="sideProgress"></div>
          <div class="sidebar-quote">学而时习之，不亦说乎。</div>
        </div>
      </aside>
      <div class="sidebar-scrim" data-action="close-nav"></div>
      <main class="main" id="main" tabindex="-1"></main>
    </div>
    <div class="search-overlay" id="searchOverlay" hidden>
      <div class="search-modal" role="dialog" aria-modal="true" aria-label="全站搜索">
        <div class="search-box-row">
          ${icon('search', 20)}
          <input id="searchInput" class="search-input" type="search" placeholder="搜索单元、术语、范文、名言…" autocomplete="off" spellcheck="false" aria-label="搜索">
          <button class="search-close-btn" data-action="close-search" aria-label="关闭搜索">${icon('x', 18)}</button>
        </div>
        <div class="search-results" id="searchResults"></div>
        <div class="search-footer"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span><span class="search-source">内容来自课程复习资料</span></div>
      </div>
    </div>
    <div class="toast-root" id="toastRoot" aria-live="polite" aria-atomic="true"></div>
    <div class="nav-scrim" data-action="close-nav"></div>
  `;
}

function parseHash() {
  const raw = window.location.hash.slice(1) || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = '/' + pathPart.replace(/^\/+|\/+$/g, '');
  const parts = path.split('/').filter(Boolean).map((p) => {
    try { return decodeURIComponent(p); } catch { return p; }
  });
  const query = new URLSearchParams(queryPart);
  return { raw, path: path === '/' ? '/' : path, parts, query };
}

function notFoundView() {
  return {
    render() {
      return `<div class="view not-found"><span class="big-seal">寻</span><h1>这一页还没有内容</h1><p>可能是链接写错了，或者页面已经移动。</p><div class="not-found-actions"><a class="btn btn-primary" href="#/">回首页</a><a class="btn btn-ghost" href="#/units">看知识地图</a></div></div>`;
    },
  };
}

function routeMeta(route) {
  const { path, parts } = route;
  if (path === '/') return { view: homeView, title: '首页' };
  if (path === '/plan') return { view: planView, title: '复习路线' };
  if (path === '/units') return { view: unitsView, title: '知识地图' };
  if (parts[0] === 'unit') {
    const u = unitById[parts[1]];
    return { view: unitView, title: u ? `Unit ${u.id} · ${u.title}` : '知识单元' };
  }
  if (path === '/reading') return { view: readingView, title: '课文译读' };
  if (parts[0] === 'reading') {
    const r = readingById[parts[1]];
    return { view: readingDetailView, title: r ? `${r.id} · ${r.title}` : '课文译读' };
  }
  if (path === '/vocab') return { view: vocabView, title: '词汇手册' };
  if (path === '/flashcards') return { view: flashcardsView, title: '闪卡记忆' };
  if (path === '/practice') return { view: practiceHomeView, title: '专项训练' };
  if (parts[0] === 'practice' && parts[1] === 'tf') return { view: practiceTfView, title: '判断题专项' };
  if (parts[0] === 'practice' && parts[1] === 'mc') return { view: practiceMcView, title: '单项选择专项' };
  if (parts[0] === 'practice' && parts[1] === 'cloze') return { view: practiceClozeView, title: '选词填空专项' };
  if (path === '/writing') return { view: writingView, title: '写作工坊' };
  if (parts[0] === 'writing') {
    const e = essayById[parts[1]];
    return { view: essayView, title: e ? `范文 ${e.id} · ${e.title}` : '写作工坊' };
  }
  if (path === '/quick') return { view: quickView, title: '考前速记' };
  return { view: notFoundView(), title: '未找到页面' };
}

function updateShell(route, meta) {
  const { path } = route;
  document.querySelectorAll('.side-link').forEach((el) => {
    const match = el.dataset.match;
    let active = false;
    if (match === 'home') active = path === '/';
    else if (match === 'plan') active = path.startsWith('/plan');
    else if (match === 'units') active = path === '/units';
    else if (match.startsWith('unit-')) active = path.startsWith(`/unit/${match.slice(5)}`);
    else active = path.startsWith(`/${match}`);
    el.classList.toggle('is-active', active);
    if (active) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  const titleEl = document.getElementById('topbarTitle');
  if (titleEl) titleEl.innerHTML = `<span>${esc(meta.title)}</span>`;
  document.title = `${meta.title} · gdufs26PreEnglishFT | 中国文化概况英语复习`;

  const overall = getOverallProgress();
  const side = document.getElementById('sideProgress');
  if (side) {
    side.innerHTML = `${progressRing(overall.pct, 46, 4)}
      <div><strong>总复习进度 <span>${overall.pct}%</span></strong><small>单元 ${overall.units.done}/6 · 词 ${overall.vocab.done}/60 · 范文 ${overall.essays.done}/10</small></div>`;
  }
  const top = document.getElementById('topProgress');
  if (top) top.innerHTML = `${progressRing(overall.pct, 26, 3)}<span>${overall.pct}%</span>`;
  updateThemeButton();
}

function updateThemeButton() {
  const btn = document.getElementById('themeBtn');
  if (!btn) return;
  const dark = document.documentElement.dataset.theme === 'dark';
  btn.innerHTML = icon(dark ? 'sun' : 'moon', 19);
  btn.setAttribute('aria-label', dark ? '切换到日间模式' : '切换到夜间模式');
  btn.title = dark ? '切换到日间模式' : '切换到夜间模式';
}

function renderView(opts = {}) {
  const scrollY = window.scrollY;
  const route = parseHash();
  const meta = routeMeta(route);
  currentView = meta.view;
  currentCtx = {
    ...route,
    rerender: (o = {}) => renderView(o),
    navigate: (hash) => {
      if (window.location.hash === hash) renderView();
      else window.location.hash = hash;
    },
    toast,
  };
  const main = document.getElementById('main');
  main.innerHTML = currentView.render ? currentView.render(currentCtx) : notFoundView().render();
  updateShell(route, meta);
  closeNav();

  if (opts.preserveScroll) window.scrollTo(0, scrollY);
  else window.scrollTo(0, 0);

  const to = route.query.get('to');
  if (to) {
    requestAnimationFrame(() => {
      const target = document.getElementById(to);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  if (currentView.afterRender) currentView.afterRender(currentCtx);
}

function closeNav() {
  document.body.classList.remove('nav-open');
  const btn = document.querySelector('.menu-btn');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleNav() {
  const open = document.body.classList.toggle('nav-open');
  const btn = document.querySelector('.menu-btn');
  if (btn) btn.setAttribute('aria-expanded', String(open));
}

function toast(message) {
  const root = document.getElementById('toastRoot');
  if (!root) return;
  root.innerHTML = `<div class="toast">${esc(message)}</div>`;
  requestAnimationFrame(() => root.querySelector('.toast')?.classList.add('is-show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    const el = root.querySelector('.toast');
    if (el) el.classList.remove('is-show');
    setTimeout(() => { root.innerHTML = ''; }, 240);
  }, 2200);
}

/* ------------------------------- Search ------------------------------- */

function updateSearchSelection() {
  const overlay = document.getElementById('searchOverlay');
  if (!overlay || overlay.hidden) return;
  const items = [...overlay.querySelectorAll('.search-result, .search-quick-item')];
  items.forEach((el, i) => el.classList.toggle('is-selected', i === searchActiveIndex));
  const selected = items[searchActiveIndex];
  if (selected) selected.scrollIntoView({ block: 'nearest' });
}

function renderSearchResultsDom(q) {
  const box = document.getElementById('searchResults');
  if (!box) return;
  box.innerHTML = renderSearchResults(null, q);
  searchActiveIndex = 0;
  updateSearchSelection();
}

function openSearch() {
  const overlay = document.getElementById('searchOverlay');
  const input = document.getElementById('searchInput');
  if (!overlay || !input) return;
  overlay.hidden = false;
  document.body.classList.add('modal-open');
  input.value = '';
  renderSearchResultsDom('');
  requestAnimationFrame(() => input.focus());
  closeNav();
}

function closeSearch() {
  const overlay = document.getElementById('searchOverlay');
  if (!overlay) return;
  overlay.hidden = true;
  document.body.classList.remove('modal-open');
}

function moveSearch(delta) {
  const overlay = document.getElementById('searchOverlay');
  if (!overlay || overlay.hidden) return;
  const items = [...overlay.querySelectorAll('.search-result, .search-quick-item')];
  if (!items.length) return;
  searchActiveIndex = (searchActiveIndex + delta + items.length) % items.length;
  updateSearchSelection();
}

function activateSearchSelection() {
  const overlay = document.getElementById('searchOverlay');
  if (!overlay || overlay.hidden) return;
  const items = [...overlay.querySelectorAll('.search-result, .search-quick-item')];
  const target = items[searchActiveIndex];
  if (target) target.click();
}

/* ------------------------------- Events ------------------------------- */

const globalActions = {
  'toggle-nav': () => toggleNav(),
  'close-nav': () => closeNav(),
  'toggle-theme': () => {
    const theme = toggleTheme();
    updateThemeButton();
    toast(theme === 'dark' ? '已切换到墨夜模式' : '已切换到宣纸模式');
  },
  'open-search': () => openSearch(),
  'close-search': () => closeSearch(),
};

function handleClick(e) {
  const overlay = document.getElementById('searchOverlay');
  if (overlay && !overlay.hidden && e.target === overlay) {
    closeSearch();
    return;
  }
  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (globalActions[action]) {
      e.preventDefault();
      globalActions[action]();
      return;
    }
    if (currentView?.actions?.[action]) {
      e.preventDefault();
      currentView.actions[action](actionEl, currentCtx);
      return;
    }
    if (practiceObjectiveActions[action]) {
      e.preventDefault();
      practiceObjectiveActions[action](actionEl, currentCtx);
      return;
    }
  }
  const link = e.target.closest('a[href^="#"]');
  if (link) {
    closeNav();
    if (overlay && !overlay.hidden) closeSearch();
  }
}

function handleInput(e) {
  const el = e.target;
  if (el.id === 'searchInput') {
    renderSearchResultsDom(el.value);
    return;
  }
  const name = el.dataset?.input;
  if (name && currentView?.inputs?.[name]) {
    currentView.inputs[name](el, currentCtx);
  }
}

function handleKeydown(e) {
  const overlay = document.getElementById('searchOverlay');
  const modalOpen = overlay && !overlay.hidden;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (modalOpen) closeSearch();
    else openSearch();
    return;
  }
  if (e.key === 'Escape') {
    if (modalOpen) { closeSearch(); e.preventDefault(); return; }
    if (document.body.classList.contains('nav-open')) { closeNav(); return; }
  }
  if (modalOpen) {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveSearch(1); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); moveSearch(-1); return; }
    if (e.key === 'Enter') { e.preventDefault(); activateSearchSelection(); return; }
  }
  if (e.target.matches?.('input, textarea, select, [contenteditable="true"]')) return;
  if (currentView?.keydown) currentView.keydown(e, currentCtx);
}

function init() {
  initTheme();
  appEl.innerHTML = shellHtml();
  document.addEventListener('click', handleClick);
  document.addEventListener('input', handleInput);
  document.addEventListener('keydown', handleKeydown);
  window.addEventListener('hashchange', () => {
    closeSearch();
    renderView();
  });
  renderView();
  buildSearchIndex();
}

init();
