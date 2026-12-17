import { initHeader } from './modules/header.js';
import { initMenu } from './modules/menu.js';
import { initField } from './modules/field.js';
import { initProcess } from './modules/process.js';
import { initForm } from './modules/form.js';

const root = document.documentElement;
root.classList.add('js');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

initHeader();
initMenu();
initProcess();
initForm();
initField(document.querySelector('[data-field]'), { reducedMotion });

const themeLink = document.querySelector('[data-theme-link]');
if (themeLink && root.dataset.brand === 'xprz') {
  themeLink.href = location.pathname;
  themeLink.textContent = 'Ver versão monocromática';
}

document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

// Hero entrance: aguarda as fontes (com limite) para não animar com fonte de fallback.
const fontsReady = document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))]) : Promise.resolve();
fontsReady.then(() => requestAnimationFrame(() => root.classList.add('is-ready')));
