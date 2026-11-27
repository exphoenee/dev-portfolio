/* ============================================================
   HANDLERS for the page descriptor ("@name" in index.html #page).

   Each receives the createDOMBlocks handler context
   ({ state, el, event, ui, args }). Simple state changes (filters,
   view switches, opening the menu) are written as built-in actions in
   the YAML itself; what needs the DOM or another module lives here.
   ============================================================ */

import { switchLanguage } from './i18n-bridge.js';
import { revealIn } from '../ui/reveal.js';
import { wireImageLoaders } from '../ui/image-loader.js';
import { initStats } from '../ui/stats.js';
import { renderShowcase } from '../ui/showcase.js';
import { restartTyping } from '../ui/typed.js';
import { toggleTheme } from '../ui/theme.js';
import { openImageModal } from '../modals/image.js';
import { bkUpdateText } from '../modals/booking.js';

/* Scroll reveal for an element built by the descriptor: the direction and
   delay come from data attributes the YAML sets, the reveal module does the
   rest (and strips the attributes once it has played). */
function reveal(el, direction, delay) {
  if (!direction) return;
  el.setAttribute('data-reveal', direction);
  if (delay) el.setAttribute('data-reveal-delay', String(delay));
  revealIn(el.parentElement || el);
}

export const handlers = {
  /* ---------- navbar ---------- */
  chooseLanguage({ state, el }) {
    if (switchLanguage(el.dataset.lang)) {
      restartTyping();
      bkUpdateText();
    }
    state.set('langOpen', false);
  },
  toggleTheme() {
    toggleTheme();
  },
  /* the carousel / grid and detailed / compact toggles: data-key is the state key */
  setView({ state, el }) {
    state.set(el.dataset.key, el.dataset.value);
  },

  /* ---------- projects ---------- */
  /* A card was built: reveal it in the grid (staggered across a row), wire
     the image loaders. In the carousel the coverflow positions the slides
     itself, a reveal transform would fight it. */
  projectCardMounted({ state, el }) {
    wireImageLoaders(el);
    if (state.get('projectsView') === 'grid') reveal(el, 'fade-up', (Number(el.dataset.index) % 3) * 60);
  },
  openImage({ el }) {
    openImageModal(el.dataset.imgSrc, el.dataset.imgAlt);
  },
  /* Card tabs, the WAI Tabs pattern: click or arrow keys select (automatic
     activation), arrows wrap around, Home / End jump to the ends. */
  selectTab({ state, el }) {
    selectCardTab(state, el);
  },
  cardTabKeydown({ state, event, el }) {
    const tabs = [...el.parentElement.querySelectorAll('.card-tab')];
    const i = tabs.indexOf(el);
    let next;
    if (event.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    else if (event.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    else if (event.key === 'Home') next = tabs[0];
    else if (event.key === 'End') next = tabs[tabs.length - 1];
    else return;
    event.preventDefault();
    next.focus();
    selectCardTab(state, next);
  },

  /* ---------- skills, timeline, contact ---------- */
  skillGroupMounted({ state, el }) {
    wireImageLoaders(el);
    if (state.get('skillsView') === 'grid') reveal(el, 'fade-up', (Number(el.dataset.index) % 3) * 60);
  },
  timelineCardMounted({ el }) {
    reveal(el, el.dataset.revealDirection, 0);
  },
  contactCardMounted({ el }) {
    wireImageLoaders(el);
    reveal(el, 'fade-up', Number(el.dataset.revealDelay) || 0);
  },

  /* ---------- hero ---------- */
  statsMounted() {
    initStats();
  },
  showcaseMounted() {
    renderShowcase();
  }
};

function selectCardTab(state, tab) {
  const projectId = tab.dataset.projectId;
  if (state.get(`tabs.${projectId}`) === tab.dataset.tab) return;
  state.set(`tabs.${projectId}`, tab.dataset.tab);
  // restart the fade on the (same) description node
  const desc = document.getElementById(`desc-${projectId}`);
  if (desc) {
    desc.classList.remove('fade-in');
    void desc.offsetWidth;
    desc.classList.add('fade-in');
  }
}
