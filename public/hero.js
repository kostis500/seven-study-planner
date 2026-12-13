/* Seven's hero field: a grid of squares in seven blues, one per IB grade.
   - The field is slow noise plus a left-to-right lift, so the right side of the term sits nearer a 7.
   - An ordered (Bayer) dither breaks the edges between grades into the pixel texture.
   - On load the field develops from left to right.
   - Squares near the pointer move up a few grades and fall back.
   Reduced motion: one still frame, no drift, no pointer response. */
(() => {
  const hero = document.querySelector('.hx');
  const field = hero && hero.querySelector('.hx__field');
  const cv = field && field.querySelector('.hx__canvas');
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');

  let tones = window.SevenTheme.fieldColors();
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REVEAL_MS = reduce ? 0 : 1100;

  let W = 0, H = 0, dpr = 1, cell = 14, gap = 2, cols = 0, rows = 0, lift = new Float32Array(0);
  let start = 0, last = 0, raf = 0, visible = true;
  const buckets = tones.map(() => []);

  function size() {
    const r = field.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cell = W < 640 ? 10 : 14;
    gap = 1;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    lift = new Float32Array(cols * rows);
  }

  // smooth, slowly moving value in roughly 0..1, darker toward the right
  function value(c, r, t) {
    const x = c / Math.max(cols, 1), y = r / Math.max(rows, 1);
    const n =
      Math.sin(x * 5.1 + t * 0.32 + Math.sin(y * 3.2 - t * 0.18) * 1.5) +
      Math.sin(y * 6.0 - t * 0.25 + Math.cos(x * 4.3 + t * 0.14) * 1.3) +
      0.6 * Math.sin((x * 1.6 + y * 2.4) * 4.2 + t * 0.21);
    return 0.4 + 0.62 * (n / 2.6) + (x - 0.5) * 0.7;
  }

  function draw(now) {
    const t = reduce ? 0 : (now - start) / 1000;
    const reveal = REVEAL_MS ? Math.min(1, (now - start) / REVEAL_MS) : 1;
    for (const b of buckets) b.length = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        let v = value(c, r, t) + BAYER[(r & 3) * 4 + (c & 3)] * 0.14 + lift[i];
        let g = Math.max(0, Math.min(6, Math.floor(v * 7)));
        if (reveal < 1) {
          // a soft front sweeping left to right: squares ahead of it are still grade 1
          const front = reveal * 1.35 - c / cols;
          const cap = Math.floor(front / 0.35 * 7);
          if (cap <= 0) g = 0; else if (g > cap) g = cap;
        }
        buckets[g].push(c, r);
      }
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const s = cell - gap;
    for (let g = 0; g < 7; g++) {
      const b = buckets[g];
      if (!b.length) continue;
      ctx.fillStyle = tones[g];
      ctx.beginPath();
      for (let k = 0; k < b.length; k += 2) ctx.rect(b[k] * cell, b[k + 1] * cell, s, s);
      ctx.fill();
    }

  }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - last >= 42) {          // ~24 fps: the field steps rather than glides
      last = now;
      for (let i = 0; i < lift.length; i++) if (lift[i] > 0.002) lift[i] *= 0.93; else lift[i] = 0;
      draw(now);
    }
    raf = requestAnimationFrame(frame);
  }
  const play = () => { if (!raf && !reduce) raf = requestAnimationFrame(frame); };

  function onMove(e) {
    const r = field.getBoundingClientRect();
    const px = (e.clientX - r.left) / cell, py = (e.clientY - r.top) / cell;
    const R = 6;
    for (let rr = Math.max(0, Math.floor(py - R)); rr <= Math.min(rows - 1, Math.ceil(py + R)); rr++) {
      for (let cc = Math.max(0, Math.floor(px - R)); cc <= Math.min(cols - 1, Math.ceil(px + R)); cc++) {
        const d = Math.hypot(cc + 0.5 - px, rr + 0.5 - py);
        if (d < R) { const i = rr * cols + cc; lift[i] = Math.max(lift[i], (1 - d / R) * 0.5); }
      }
    }
  }

  size();
  start = performance.now();

  document.addEventListener('seven:theme', () => {
    tones = window.SevenTheme.fieldColors();
    draw(performance.now());
  });

  if (reduce) {
    draw(start);
    new ResizeObserver(() => { size(); draw(performance.now()); }).observe(field);
    return;
  }

  field.addEventListener('pointermove', onMove, { passive: true });
  new ResizeObserver(() => { size(); draw(performance.now()); }).observe(field);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) play(); }).observe(field);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
  play();
})();
