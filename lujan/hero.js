/* Hojas de sauce con brisa – canvas liviano para el banner */
(function () {
  const canvas = document.querySelector('.hero-lujan__leaves');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  const COLORS = ['#3f9a3a', '#5fb04a', '#2f7d32', '#7cc35a', '#a9c94a', '#d9b04a']; // verdes + toque dorado
  let w = 0, h = 0, dpr = 1, leaves = [], running = false, last = 0;

  const rand = (a, b) => a + Math.random() * (b - a);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(26, Math.max(10, w / 70)));
    leaves = Array.from({ length: count }, () => newLeaf(true));
  }

  function newLeaf(anywhere) {
    const depth = rand(0.45, 1);                 // 1 = cerca (más grande y rápida)
    return {
      x: rand(-40, w),
      y: anywhere ? rand(-20, h) : rand(-60, -10),
      len: rand(20, 36) * depth,                 // hoja larga y fina, como de sauce
      wid: rand(4.5, 7) * depth,
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.025, 0.025),
      vy: rand(0.35, 0.8) * depth,
      sway: rand(0.4, 1.1),
      phase: rand(0, Math.PI * 2),
      depth,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      alpha: rand(0.55, 0.92) * (0.5 + depth * 0.5)
    };
  }

  function drawLeaf(l) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.globalAlpha = l.alpha;
    ctx.fillStyle = l.color;
    ctx.beginPath();
    ctx.moveTo(-l.len / 2, 0);
    ctx.quadraticCurveTo(0, -l.wid, l.len / 2, 0);
    ctx.quadraticCurveTo(0, l.wid, -l.len / 2, 0);
    ctx.fill();
    ctx.globalAlpha = l.alpha * 0.45;           // nervadura central
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-l.len / 2, 0);
    ctx.lineTo(l.len / 2, 0);
    ctx.stroke();
    ctx.restore();
  }

  function frame(t) {
    if (!running) return;
    const dt = Math.min((t - last) / 16.67, 3);  // normalizado a 60 fps
    last = t;

    // brisa: viento base + ráfagas lentas
    const gust = Math.max(0, Math.sin(t * 0.00045)) * Math.max(0, Math.sin(t * 0.0011 + 1.3));
    const wind = 0.28 + gust * 1.1;

    ctx.clearRect(0, 0, w, h);
    for (const l of leaves) {
      l.phase += 0.018 * dt * l.sway;
      l.x += (wind * l.depth + Math.sin(l.phase) * 0.45 * l.sway) * dt;
      l.y += (l.vy + Math.cos(l.phase * 0.8) * 0.12) * dt;
      l.rot += (l.vr + gust * 0.01) * dt;
      if (l.y > h + 30 || l.x > w + 40) Object.assign(l, newLeaf(false), { x: rand(-60, w * 0.6) });
      drawLeaf(l);
    }
    requestAnimationFrame(frame);
  }

  function start() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  function stop()  { running = false; }

  resize();
  new ResizeObserver(resize).observe(hero);
  // solo anima mientras el banner se ve en pantalla
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.05 }).observe(hero);
})();
