/* ============================================================
   Developer Portfolio, Viktor Bozzay
   Vanilla JS · no frameworks · ES Modules · createDOMBlocks (vendor/)

   Entry point. The page body is built from the YAML descriptor in
   index.html (#page) by createDOMBlocks; the derived view data lives in
   scripts/app/derive.js, the handlers in scripts/app/handlers.js.
   This file wires the state, the persistence and the behaviours that
   are not part of the structure (scroll spy, back to top, modals).

   Development: ?debug in the URL turns on the descriptor's strict mode
   (misspelled names and fields are reported on the console).
   ============================================================ */

import { $, $$ } from './dom.js';
import { state as viewState, setView, setSkillsView, setTimelineView } from './state.js';

import { initTheme } from './ui/theme.js';
import { revealIn } from './ui/reveal.js';
import { initScrollSpy } from './ui/scrollspy.js';
import { installImageLoaders } from './ui/image-loader.js';
import { restartTyping } from './ui/typed.js';

import { registerPortfolioMessages, applyStaticLabels } from './app/i18n-bridge.js';
import { DERIVED, LINK_ICONS } from './app/derive.js';
import { handlers } from './app/handlers.js';
import { PROJECTS } from '../data/portfolio-data.js';
import { esc } from './dom.js';
import { computeStats } from './ui/stats.js';

import { initEscapeHandling } from './modals/modal.js';
import { loadTurnstileScript } from './modals/turnstile.js';
import { initImageModal } from './modals/image.js';
import { initBookingModal, openBookingModal } from './modals/booking.js';
import { initHireModal, openHireModal } from './modals/hire.js';

const B = window.CreateDOMBlocks;

const THEME_ICONS =
  '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
  '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
const ZOOM_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M11 8v6M8 11h6"/></svg>';
const ARROW_PREV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
const ARROW_NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

/* The decorative terminal `ls`: a data-driven subset, '… +N' hints at the
   rest; each name wrapped so hyphenated ids never break mid-word. */
function terminalLines() {
  const folders = PROJECTS.map((p) => `<span class="t-dir">${esc(p.id)}</span>`).slice(0, 9);
  const hidden = PROJECTS.length - 9;
  const s = computeStats();
  return {
    ls1: folders.slice(0, 4).join('&nbsp;&nbsp;'),
    ls2: folders.slice(4, 9).join('&nbsp;&nbsp;') + (hidden > 0 ? `&nbsp;&nbsp;<span class="t-dir">… +${hidden}</span>` : ''),
    stats: `✓ ${s.projects} projects · ${s.npm} npm packages · ${s.demos} demos`
  };
}

/* "© 2026 …" while the current year is 2026, then "© 2026-2027 …" from 2027 on. */
function footerYear() {
  const yearStart = 2026;
  const yearNow = new Date().getFullYear();
  return yearNow > yearStart ? `${yearStart}-${yearNow}` : String(yearStart);
}

function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;
  const onScroll = () => btn.classList.toggle('visible', window.scrollY > 500);
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* Images stay put: no dragging one out of the page (Firefox honours this,
   the CSS covers Chrome and Safari). */
function initImageDragGuard() {
  document.addEventListener('dragstart', (e) => {
    if (e.target instanceof HTMLImageElement) e.preventDefault();
  });
}

function initModals() {
  loadTurnstileScript();
  // Registration order is the Escape priority: image → booking → hire.
  initImageModal();
  initBookingModal();
  initHireModal();
  initEscapeHandling();
  // Opening is delegated, so the descriptor's buttons and cards work too.
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-hire]')) openHireModal();
    if (e.target.closest('[data-open-booking]')) openBookingModal();
  });
}

let started = false;
function start() {
  if (started) return; // some extensions fire DOMContentLoaded twice
  started = true;

  installImageLoaders();
  initTheme();
  registerPortfolioMessages();
  applyStaticLabels();

  const ui = B.mountYaml('app', '#page', {
    handlers,
    data: {
      icons: { ...LINK_ICONS, prev: ARROW_PREV, next: ARROW_NEXT, theme: THEME_ICONS, zoom: ZOOM_ICON },
      terminal: terminalLines(),
      year: footerYear()
    },
    state: {
      menuOpen: false,
      langOpen: false,
      filter: 'all',
      tabs: {},
      projectsView: viewState.view,
      skillsView: viewState.skillsView,
      timelineView: viewState.timelineView
    },
    derive: DERIVED,
    strict: /[?&]debug\b/.test(location.search)
  });
  window.ui = ui;
  const state = ui.state;

  // persistence of the view choices (state.js validates and stores them)
  state.subscribe(['projectsView'], () => setView(state.get('projectsView')));
  state.subscribe(['skillsView'], () => setSkillsView(state.get('skillsView')));
  state.subscribe(['timelineView'], () => setTimelineView(state.get('timelineView')));

  // the language menu (a dropdown below 768px) closes on an outside click and on Escape
  document.addEventListener('click', (e) => {
    if (state.get('langOpen') && !e.target.closest('.lang-switcher')) state.set('langOpen', false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.get('langOpen')) state.set('langOpen', false);
  });

  // after the first build: the static reveals, the typed role, the scroll spy
  queueMicrotask(() => {
    revealIn(document);
    restartTyping();
    initScrollSpy();
  });
  initImageDragGuard();
  initBackToTop();
  initModals();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
