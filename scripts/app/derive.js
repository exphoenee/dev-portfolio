/* ============================================================
   DERIVED VIEW DATA for the page descriptor (index.html #page).

   The source state is small: the project filter, the three view
   choices, the per-card tab, the open menus. Everything the
   descriptor shows is computed here from that state and the data
   files, in the current language (the $locale dependency), so the
   YAML only displays and never decides.

   createDOMBlocks recomputes a rule when one of its deps changes and
   writes only if the result changed structurally; list items keep
   their DOM nodes and are updated in place, so a language switch or a
   tab change does not reload a single image.
   ============================================================ */

import { PROJECTS, SKILLS, TIMELINE, CONTACT, categoriesOf } from '../../data/portfolio-data.js';
import { AVAILABLE_LANGS } from '../locale.js';
import { techIconSrc } from '../tech-icons.js';

const B = window.CreateDOMBlocks;
const t = (key) => B.t(key);

/* The filter chips, in the order the toolbar shows them. */
export const FILTER_KEYS = ['all', 'webapp', 'website', 'fullstack', 'api', 'library', 'game', 'tool'];

const CATEGORY_ICONS = {
  library: '📦',
  game: '🎮',
  api: '🔌',
  website: '🌐',
  fullstack: '🧱',
  webapp: '📲',
  tool: '🛠️'
};

export const LINK_ICONS = {
  repo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
  demo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
  npm: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1.76 1.76h20.48v20.48H1.76z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6.24H5.52v11.52H12V9.6h2.88v8.16h2.88V6.24z"/></svg>'
};

const LANGUAGE_NAMES = { en: 'English', de: 'Deutsch', hu: 'Magyar', fr: 'Français', it: 'Italiano', es: 'Español' };
const LANGUAGE_ORDER = ['en', 'de', 'hu', 'fr', 'it', 'es'];

/* The card title in the current language (the hero showcase uses it too). */
export function cardTitle(project, lang) {
  return (project.nameL10n && project.nameL10n[lang]) || project.name;
}

const visibleProjects = (filter) =>
  filter === 'all' ? PROJECTS : PROJECTS.filter((p) => categoriesOf(p).includes(filter));

/* One project card, ready to display. In the carousel the tech tags are
   icon-only (a single line keeps the slides the same height) and tags
   without an icon are dropped; the grid keeps the full chip. */
function projectCard(project, state) {
  const lang = state.$locale;
  const title = cardTitle(project, lang);
  const activeTab = (state.tabs && state.tabs[project.id]) || 'functional';
  const carousel = state.projectsView === 'carousel';
  const desc = project.desc[lang] || project.desc.en;
  return {
    id: project.id,
    title,
    categoryKeys: categoriesOf(project).join(' '),
    image: project.image,
    smallImage: project.image.replace('/large/', '/small/'),
    zoomAria: `${title}, ${t('image.zoomAria')}`,
    categories: categoriesOf(project).map((key) => ({ key, icon: CATEGORY_ICONS[key] || '📁', label: t('filters.' + key) })),
    tabs: ['functional', 'technical'].map((key) => ({
      key,
      id: `tab-${key}-${project.id}`,
      label: t('tab.' + key),
      cssClass: 'card-tab' + (key === activeTab ? ' active' : ''),
      selected: key === activeTab,
      tabindex: key === activeTab ? 0 : -1
    })),
    activeTabId: `tab-${activeTab}-${project.id}`,
    desc: desc[activeTab],
    techTags: project.tech
      .map((label) => ({ label, icon: techIconSrc(label) || '' }))
      .filter((tag) => !carousel || tag.icon)
      .map((tag) => ({ ...tag, showLabel: !carousel })),
    links: Object.entries(project.links)
      .filter(([, url]) => url)
      .map(([type, url]) => ({
        type,
        url,
        cssClass: 'card-link' + (type === 'demo' ? ' primary' : ''),
        label: t('link.' + type),
        aria: `${title}, ${t('link.' + type)}`,
        icon: LINK_ICONS[type] || ''
      }))
  };
}

/* The view toggle icons (the button content is icon + translated label). */
const VIEW_ICONS = {
  carousel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="9" height="16" rx="2"/><rect x="12" y="4" width="9" height="16" rx="2"/><path d="M3 9h18"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  detailed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16M4 10h16M4 15h12M4 20h8"/></svg>',
  compact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 17h16"/></svg>'
};

const viewButton = (current, value) => ({
  cssClass: 'view-toggle-btn' + (current === value ? ' active' : ''),
  pressed: current === value,
  html: `${VIEW_ICONS[value]}<span>${t('view.' + value)}</span>`
});

/**
 * The derived state rules (createDOMBlocks buildUI `derive`): key → { deps, fn }.
 * `$locale` is the library's current language; a rule that depends on it
 * recomputes on a language switch.
 */
export const DERIVED = {
  // navbar
  navLinksClass: { deps: ['menuOpen'], fn: (s) => 'nav-links' + (s.menuOpen ? ' open' : '') },
  hamburgerClass: { deps: ['menuOpen'], fn: (s) => 'hamburger' + (s.menuOpen ? ' open' : '') },
  langSwitcherClass: { deps: ['langOpen'], fn: (s) => 'lang-switcher' + (s.langOpen ? ' open' : '') },
  /* the mobile dropdown trigger: the current language code and the caret */
  langTriggerHtml: {
    deps: ['$locale'],
    fn: (s) =>
      `<span class="lang-current-code">${String(s.$locale).toUpperCase()}</span><svg class="lang-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`
  },
  languages: {
    deps: ['$locale'],
    fn: (s) =>
      LANGUAGE_ORDER.filter((code) => AVAILABLE_LANGS.includes(code)).map((code) => ({
        code,
        short: code.toUpperCase(),
        name: LANGUAGE_NAMES[code],
        cssClass: 'lang-btn' + (code === s.$locale ? ' active' : '')
      }))
  },

  // projects
  filterChips: {
    deps: ['filter'],
    fn: (s) => FILTER_KEYS.map((key) => ({ key, cssClass: 'filter-chip' + (key === s.filter ? ' active' : ''), pressed: key === s.filter }))
  },
  projectCards: {
    deps: ['filter', 'tabs', 'projectsView', '$locale'],
    fn: (s) => visibleProjects(s.filter).map((project) => projectCard(project, s))
  },
  ariaLabels: {
    deps: ['$locale'],
    fn: () => ({
      projectsView: t('view.ariaLabel'),
      skillsView: t('view.ariaLabelSkills'),
      timelineView: t('view.ariaLabelTimeline'),
      skillsCarousel: t('carousel.skillsStageAria')
    })
  },
  projectsViewButtons: {
    deps: ['projectsView', '$locale'],
    fn: (s) => ({ carousel: viewButton(s.projectsView, 'carousel'), grid: viewButton(s.projectsView, 'grid') })
  },
  projectsGridClass: { deps: ['projectsView'], fn: (s) => 'projects-grid' + (s.projectsView === 'carousel' ? ' is-carousel' : '') },

  // skills
  skillGroups: {
    deps: ['$locale'],
    fn: () =>
      SKILLS.map((group) => ({
        key: group.titleKey,
        title: t(group.titleKey),
        chips: group.chips.map((chip) => ({ label: chip.label, icon: techIconSrc(chip.label) || '' }))
      }))
  },
  skillsViewButtons: {
    deps: ['skillsView', '$locale'],
    fn: (s) => ({ carousel: viewButton(s.skillsView, 'carousel'), grid: viewButton(s.skillsView, 'grid') })
  },
  skillsGroupsClass: { deps: ['skillsView'], fn: (s) => 'skills-groups' + (s.skillsView === 'carousel' ? ' is-carousel' : '') },

  // timeline
  timelineItems: {
    deps: ['$locale'],
    fn: (s) =>
      TIMELINE.map((item, index) => ({
        key: `${item.company}-${index}`,
        period: item.period[s.$locale] || item.period.en,
        title: item.title[s.$locale] || item.title.en,
        company: item.company,
        desc: item.desc[s.$locale] || item.desc.en,
        current: !!item.current,
        currentLabel: t('timeline.current'),
        // the rail alternates sides, so each card comes in from its own side
        reveal: index % 2 === 0 ? 'fade-right' : 'fade-left'
      }))
  },
  timelineViewButtons: {
    deps: ['timelineView', '$locale'],
    fn: (s) => ({ detailed: viewButton(s.timelineView, 'detailed'), compact: viewButton(s.timelineView, 'compact') })
  },
  timelineListClass: { deps: ['timelineView'], fn: (s) => 'timeline-list' + (s.timelineView === 'compact' ? ' is-compact' : '') },

  // contact
  contactCards: {
    deps: ['$locale'],
    fn: () =>
      CONTACT.map((card, index) => {
        const name = t(card.nameKey);
        const value = card.valueKey ? t(card.valueKey) : card.value;
        return {
          key: card.nameKey,
          isButton: !!(card.openHire || card.openBooking),
          openHire: !!card.openHire,
          openBooking: !!card.openBooking,
          href: card.href,
          icon: card.icon,
          name,
          value,
          aria: `${name}, ${value}`,
          revealDelay: index * 60
        };
      })
  }
};
