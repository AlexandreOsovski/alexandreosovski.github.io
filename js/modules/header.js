/**
 * Header fixo: fundo ao rolar, inversão de cor sobre seções escuras,
 * esconde ao descer e reaparece ao subir, e marca o link da seção ativa.
 */
export function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const darkSections = [...document.querySelectorAll('[data-theme="dark"]')];
  const links = [...header.querySelectorAll('.nav__link')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const probe = header.offsetHeight / 2;

    header.classList.toggle('is-scrolled', y > 8);

    const overDark = darkSections.some((section) => {
      const r = section.getBoundingClientRect();
      return r.top <= probe && r.bottom >= probe;
    });
    header.classList.toggle('is-dark', overDark);

    const menuOpen = document.body.classList.contains('is-locked');
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (!menuOpen && goingDown && y > window.innerHeight * 0.6) header.classList.add('is-hidden');
    else if (goingUp || y < 80) header.classList.remove('is-hidden');

    const marker = window.innerHeight * 0.35;
    let current = null;
    for (const section of sections) {
      const r = section.getBoundingClientRect();
      if (r.top <= marker && r.bottom > marker) current = section.id;
    }
    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });

    lastY = y;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });

  // Ao focar via teclado, o header nunca fica escondido.
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  update();
}
