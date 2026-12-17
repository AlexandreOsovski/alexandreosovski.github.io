/**
 * Abas do processo de trabalho (padrão WAI-ARIA Tabs, ativação manual por clique
 * e automática por setas do teclado).
 */
export function initProcess() {
  const root = document.querySelector('[data-process]');
  if (!root) return;

  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
  const progress = root.querySelector('[data-process-progress]');
  const cycle = root.querySelector('[data-cycle]');
  const cycleProgress = root.querySelector('[data-cycle-progress]');
  const cycleNum = root.querySelector('[data-cycle-num]');
  const cycleNodes = cycle ? [...cycle.querySelectorAll('[data-node]')] : [];
  const vertical = window.matchMedia('(max-width: 680px)');
  let current = 0;

  const placeProgress = () => {
    if (!progress) return;
    progress.style.transform = vertical.matches
      ? `translateY(${current * 100}%)`
      : `translateX(${current * 100}%)`;
  };

  const select = (index, focus = false) => {
    current = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const active = i === current;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    if (focus) tabs[current].focus();
    placeProgress();
    if (cycle) {
      cycleProgress.style.strokeDasharray = `${current * 20} 100`;
      cycleNum.textContent = String(current + 1).padStart(2, '0');
      cycleNodes.forEach((node, i) => {
        node.classList.toggle('is-done', i < current);
        node.classList.toggle('is-current', i === current);
      });
    }
  };

  cycleNodes.forEach((node, i) => node.addEventListener('click', () => select(i)));

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (event.key in keys) {
        event.preventDefault();
        select(current + keys[event.key], true);
      } else if (event.key === 'Home') {
        event.preventDefault();
        select(0, true);
      } else if (event.key === 'End') {
        event.preventDefault();
        select(tabs.length - 1, true);
      }
    });
  });

  vertical.addEventListener('change', placeProgress);
  select(0);
}
