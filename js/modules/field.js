/**
 * Campo de pontos do hero: uma superfície que ondula lentamente,
 * desenhada como uma malha de pontos em tons de cinza. Os pontos próximos
 * ao cursor se acendem. Pausa fora da tela e respeita reduced-motion.
 */
export function initField(canvas, { reducedMotion = false } = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const SPACING = 22;
  let BG = '#0a0a0a';
  let colColors = [];
  let gain = 1;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let raf = 0;
  let running = false;
  let start = performance.now();
  const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

  // --field-bg e --field-dots ("r,g,b" ou várias paradas "r,g,b|r,g,b|...") vêm do CSS.
  const readColors = () => {
    const cs = getComputedStyle(canvas);
    BG = cs.getPropertyValue('--field-bg').trim() || '#0a0a0a';
    gain = parseFloat(cs.getPropertyValue('--field-gain')) || 1;
    const stops = (cs.getPropertyValue('--field-dots').trim() || '255,255,255')
      .split('|').map((stop) => stop.split(',').map(Number));
    colColors = Array.from({ length: cols }, (_, i) => {
      if (stops.length === 1) return stops[0].join(',');
      const t = (i / Math.max(1, cols - 1)) * (stops.length - 1);
      const k = Math.min(stops.length - 2, Math.floor(t));
      const f = t - k;
      return stops[k].map((c, j) => Math.round(c + (stops[k + 1][j] - c) * f)).join(',');
    });
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(width / SPACING) + 1;
    readColors();
    rows = Math.ceil(height / SPACING) + 1;
    if (!running) draw(performance.now());
  };

  const draw = (now) => {
    const t = (now - start) / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, width, height);

    const offsetX = (width - (cols - 1) * SPACING) / 2;
    const offsetY = (height - (rows - 1) * SPACING) / 2;
    const radius = Math.min(260, width * 0.3);

    for (let j = 0; j < rows; j++) {
      const y = offsetY + j * SPACING;
      const ny = y / height;
      for (let i = 0; i < cols; i++) {
        const x = offsetX + i * SPACING;
        const nx = x / width;

        // Superfície: soma de ondas lentas, mais intensa à direita e no topo.
        const wave =
          Math.sin(nx * 5.2 + t * 0.35) * 0.5 +
          Math.sin(ny * 6.4 - t * 0.28 + nx * 2.2) * 0.35 +
          Math.sin((nx + ny) * 9 + t * 0.5) * 0.15;
        const h = (wave + 1) / 2; // 0..1
        const bias = Math.min(1, Math.max(0.12, nx * 1.3 - 0.05)) * (1 - ny * 0.45);

        let a = (0.12 + h * h * 0.95) * bias;
        let r = 1 + h * 1.8;

        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < radius) {
          const k = 1 - dist / radius;
          a += k * k * 0.55;
          r += k * 0.9;
        }
        a *= gain;
        if (a < 0.02) continue;

        ctx.fillStyle = `rgba(${colColors[i]},${Math.min(a, 0.9).toFixed(3)})`;
        ctx.fillRect(x - r / 2, y - r / 2, r, r);
      }
    }
  };

  const loop = (now) => {
    draw(now);
    raf = requestAnimationFrame(loop);
  };

  const play = () => {
    if (running || reducedMotion) return;
    running = true;
    raf = requestAnimationFrame(loop);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const hero = canvas.parentElement;
  hero.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = e.clientX - rect.left;
    pointer.ty = e.clientY - rect.top;
    if (pointer.x < -999) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
    if (reducedMotion) draw(performance.now());
  });
  hero.addEventListener('pointerleave', () => { pointer.tx = -9999; pointer.ty = -9999; });

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause())).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));

  resize();
  start = performance.now();
}
