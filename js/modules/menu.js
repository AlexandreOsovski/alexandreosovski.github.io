import { t } from './i18n.js';

/**
 * Menu de tela cheia para tablet e celular.
 * Acessível: aria-expanded, Esc fecha, foco preso no menu enquanto aberto.
 */
export function initMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  if (!toggle || !menu) return;

  const links = [...menu.querySelectorAll('a')];
  let open = false;

  const setOpen = (value) => {
    open = value;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? t.menuClose : t.menuOpen);
    document.body.classList.toggle('is-locked', open);
    document.querySelector('[data-header]')?.classList.toggle('is-dark', open);

    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => menu.classList.add('is-open'));
    } else {
      menu.classList.remove('is-open');
      const hide = () => { if (!open) menu.hidden = true; };
      menu.addEventListener('transitionend', hide, { once: true });
      setTimeout(hide, 500);
    }
  };

  toggle.addEventListener('click', () => setOpen(!open));
  links.forEach((link) => link.addEventListener('click', () => setOpen(false)));

  document.addEventListener('keydown', (event) => {
    if (!open) return;
    if (event.key === 'Escape') {
      setOpen(false);
      toggle.focus();
    }
    if (event.key === 'Tab') {
      const focusables = [toggle, ...links];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => {
    if (e.matches && open) setOpen(false);
  });
}
