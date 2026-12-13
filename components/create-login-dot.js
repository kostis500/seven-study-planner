export function createLoginDot(art) {
  const cv = art.querySelector('canvas');
  const ctx = cv.getContext('2d');
  let tones = window.SevenTheme.fieldColors();
  let [eyeColor] = window.SevenTheme.colors('dot-eyes');
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REVEAL_MS = 900,
    FILL_MS = 900,
    SHAKE = [-1, -2, -1, 1, 2, 1, -1, -1, 1, 1, 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  let W, H, dpr, cell, cols, rows;
  let D, ew, eh, gap, dx, dy, rx, ry; // Dot's side, its eyes, its place and how far the eyes travel, in squares
  let eye = { x: 0, y: 0 },
    aim = { x: 0, y: 0 },
    pointer = null;
  let mood = 'open'; // open, closed, peek, happy
  let blinkAt = 0,
    shakeAt = -1,
    fillAt = 0,
    start = performance.now(),
    last = 0,
    raf = 0,
    visible = true;

  function size() {
    W = art.clientWidth;
    H = art.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cell = W < 480 || H < 300 ? 10 : 14;
    cols = Math.ceil(W / cell);
    rows = Math.ceil(H / cell);
    D = clamp(Math.round(Math.min(cols, rows) * 0.44), 13, 21) | 1;
    ew = Math.round(D * 0.15);
    eh = Math.round(D * 0.3);
    gap = Math.max(5, Math.round(D * 0.2)) | 1;
    dx = Math.floor((W / cell - D) / 2);
    dy = Math.floor((H / cell - D) / 2);
    rx = Math.floor((D - 2 * ew - gap) / 2) - 1;
    ry = Math.floor((D - eh) / 2) - 1;
  }

  // the hero's slow noise, kept to the paler grades so Dot stands out
  function tone(c, r, t) {
    const x = c / cols,
      y = r / rows;
    const n =
      Math.sin(x * 4.1 + t * 0.32 + Math.sin(y * 4.2 - t * 0.18) * 1.5) +
      Math.sin(y * 6 - t * 0.25 + Math.cos(x * 3.3 + t * 0.14) * 1.3) +
      0.6 * Math.sin((x * 1.6 + y * 2.4) * 4.2 + t * 0.21);
    return clamp(
      Math.floor((0.24 + 0.34 * (n / 2.6) + x * 0.12 + BAYER[(r & 3) * 4 + (c & 3)] * 0.14) * 7),
      0,
      3,
    );
  }

  function draw(now) {
    const t = still ? 0 : (now - start) / 1000;
    const reveal = still ? 1 : Math.min(1, (now - start) / REVEAL_MS);
    const filled = !fillAt ? 0 : still ? 1 : Math.min(1, (now - fillAt) / FILL_MS);
    const shake = shakeAt < 0 ? 0 : SHAKE[shakeAt];
    const cx = dx + D / 2,
      cy = dy + D / 2;
    const far = Math.hypot(Math.max(cx, cols - cx), Math.max(cy, rows - cy)) + 8;
    const buckets = tones.map(() => []);

    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        let g;
        if (c >= dx + shake && c < dx + shake + D && r >= dy && r < dy + D) g = 6;
        else {
          g = tone(c, r, t);
          if (reveal < 1) g = Math.min(g, Math.max(0, Math.floor((reveal * 1.4 - c / cols) * 10)));
          if (filled) {
            // logged in: Dot's blue spreads until the field is all 7s
            const d = Math.hypot(c + 0.5 - cx, r + 0.5 - cy) + BAYER[(r & 3) * 4 + (c & 3)] * 5;
            g = Math.max(g, clamp(6 + Math.floor((filled * far - d) / 1.6), 0, 6));
            if (filled === 1) g = 6;
          }
        }
        buckets[g].push(c, r);
      }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const fill = (list, colour) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      for (let k = 0; k < list.length; k += 2)
        ctx.rect(list[k] * cell, list[k + 1] * cell, cell - 1, cell - 1);
      ctx.fill();
    };
    buckets.forEach((b, g) => fill(b, tones[g]));

    // the eyes: solid white, so they read as one shape each
    const blink = !still && blinkAt && now > blinkAt && now < blinkAt + 130;
    const lids = mood === 'closed' || mood === 'peek'; // shut eyes are a square wider each side, so they keep further in
    const lx = lids ? clamp(eye.x, 1 - rx, rx - 1) : eye.x,
      ly = lids ? Math.round(eye.y / 2) : eye.y;
    const ex = dx + shake + Math.floor((D - 2 * ew - gap) / 2) + lx,
      ey = dy + Math.floor((D - eh) / 2) + ly;
    ctx.fillStyle = eyeColor;
    const block = (c, r, w, h) => ctx.fillRect(c * cell - 1, r * cell - 1, w * cell + 1, h * cell + 1);
    [ex, ex + ew + gap].forEach((x, i) => {
      const mid = ey + Math.floor(eh / 2);
      if (mood === 'happy') {
        block(x, mid - 1, ew, 1);
        block(x - 1, mid, 1, 1);
        block(x + ew, mid, 1, 1);
      } else if (mood === 'closed' || (mood === 'peek' && i === 1)) {
        block(x - 1, mid, 1, 1);
        block(x + ew, mid, 1, 1);
        block(x, mid + 1, ew, 1);
      } else if (blink) block(x, mid, ew, 1);
      else block(x, ey, ew, eh);
    });
  }

  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - last >= 42) {
      // ~24 fps, as in the hero: it steps rather than glides
      last = now;
      const to = pointer && mood === 'open' ? pointer : aim;
      eye.x += Math.sign(to.x - eye.x);
      eye.y += Math.sign(to.y - eye.y);
      if (shakeAt >= 0 && ++shakeAt >= SHAKE.length) shakeAt = -1;
      if (!blinkAt || now > blinkAt + 130) blinkAt = now + 2600 + Math.random() * 3200;
      draw(now);
    }
    raf = requestAnimationFrame(frame);
  }
  const play = () => {
    if (still) {
      eye = { ...aim };
      draw(performance.now());
    } else if (!raf) raf = requestAnimationFrame(frame);
  };

  size();
  play();
  const listeners = new AbortController();
  const { signal } = listeners;
  document.addEventListener(
    'seven:theme',
    () => {
      tones = window.SevenTheme.fieldColors();
      [eyeColor] = window.SevenTheme.colors('dot-eyes');
      draw(performance.now());
    },
    { signal },
  );
  const resizeObserver = new ResizeObserver(() => {
    size();
    draw(performance.now());
  });
  resizeObserver.observe(art);
  let intersectionObserver;
  if (!still) {
    intersectionObserver = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) play();
    });
    intersectionObserver.observe(art);
    document.addEventListener('visibilitychange', play, { signal });
    art.addEventListener(
      'pointermove',
      (e) => {
        const b = art.getBoundingClientRect();
        const reach = D * cell * 0.8;
        pointer = {
          x: Math.round(clamp((e.clientX - b.left - (dx + D / 2) * cell) / reach, -1, 1) * rx),
          y: Math.round(clamp((e.clientY - b.top - (dy + D / 2) * cell) / reach, -1, 1) * ry),
        };
      },
      { passive: true, signal },
    );
    art.addEventListener(
      'pointerleave',
      () => {
        pointer = null;
      },
      { signal },
    );
  }

  return {
    dispose() {
      listeners.abort();
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      cancelAnimationFrame(raf);
    },
    /* look at a field; along is how far through it the text has got, 0 to 1 */
    look(el, along = 0) {
      if (!el) aim = { x: 0, y: 0 };
      else {
        const a = art.getBoundingClientRect(),
          b = el.getBoundingClientRect();
        const beside = b.right <= a.left;
        aim = beside
          ? {
              x: Math.round(-rx + along * rx * 0.7),
              y: Math.round(clamp((b.top + b.height / 2 - a.top - H / 2) / (H / 2), -1, 1) * ry),
            }
          : { x: Math.round((along * 2 - 1) * rx), y: ry };
      }
      play();
    },
    feel(m) {
      mood = m;
      play();
    },
    no() {
      if (!still) shakeAt = 0;
      play();
    },
    yes() {
      mood = 'happy';
      aim = { x: 0, y: 0 };
      pointer = null;
      fillAt = performance.now();
      play();
    },
  };
}
