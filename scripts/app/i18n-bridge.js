/* ============================================================
   I18N BRIDGE, the portfolio's LocaleManager ↔ createDOMBlocks.

   The labels stay where they are (data/locales/*-page.js, checked by
   tests/data.test.mjs); at start they are registered in the library's
   catalog, so the page descriptor (index.html #page) can use `t: key`
   and every such text follows a language switch by itself.

   The LocaleManager (scripts/locale.js) keeps its job: detection, the
   ?lang= URL, localStorage. switchLanguage() is the one entry point that
   keeps the two in step and refreshes what lives outside the descriptor
   (head meta tags, the modals' static markup).
   ============================================================ */

import { locale, AVAILABLE_LANGS } from '../locale.js';
import { EN_PAGE } from '../../data/locales/en-page.js';
import { DE_PAGE } from '../../data/locales/de-page.js';
import { HU_PAGE } from '../../data/locales/hu-page.js';
import { FR_PAGE } from '../../data/locales/fr-page.js';
import { IT_PAGE } from '../../data/locales/it-page.js';
import { ES_PAGE } from '../../data/locales/es-page.js';

const B = window.CreateDOMBlocks;
const PAGES = { en: EN_PAGE, de: DE_PAGE, hu: HU_PAGE, fr: FR_PAGE, it: IT_PAGE, es: ES_PAGE };

/* UI language → Open Graph locale. */
const OG_LOCALES = { en: 'en_US', de: 'de_DE', hu: 'hu_HU', fr: 'fr_FR', it: 'it_IT', es: 'es_ES' };

/* Every label with a string value goes into the library catalog (the typed
   roles array stays with the LocaleManager, typed.js reads it from there).
   The library's own carousel labels (cdb.carousel.*) come from the
   portfolio's wording, so its coverflow speaks all six languages. */
export function registerPortfolioMessages() {
  for (const lang of AVAILABLE_LANGS) {
    const labels = PAGES[lang].labels;
    const strings = Object.fromEntries(Object.entries(labels).filter(([, v]) => typeof v === 'string'));
    strings['cdb.carousel.stage'] = labels['carousel.stageAria'];
    strings['cdb.carousel.nav'] = labels['carousel.navAria'];
    strings['cdb.carousel.prev'] = labels['carousel.prevAria'];
    strings['cdb.carousel.next'] = labels['carousel.nextAria'];
    strings['cdb.carousel.dot'] = `${labels['carousel.dotLabel']} {n}`;
    B.registerMessages(lang, strings);
  }
  // the portfolio's fallback language is English
  B.setFallbackLocale('en');
  B.setLocale(locale.lang);
}

/* The markup outside the descriptor: head meta tags and the modals'
   static HTML still carry data-i18n attributes. */
export function applyStaticLabels() {
  const t = (key) => locale.t(key);
  document.documentElement.lang = locale.lang;
  const ogLocale = document.querySelector('meta[property="og:locale"]');
  if (ogLocale) ogLocale.setAttribute('content', OG_LOCALES[locale.lang] || OG_LOCALES.en);
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (el.tagName === 'META') el.setAttribute('content', t(key));
    else if (el.tagName === 'TITLE') el.textContent = t(key);
    else el.innerHTML = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
}

/* One language switch: storage + URL (LocaleManager), the descriptor's
   texts (setLocale), then the markup outside it. */
export function switchLanguage(lang) {
  if (!AVAILABLE_LANGS.includes(lang) || lang === locale.lang) return false;
  locale.setLang(lang);
  B.setLocale(lang);
  applyStaticLabels();
  return true;
}
