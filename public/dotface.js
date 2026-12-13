/* Dot's face on the Dot page: a field of blue squares with two eyes in it. Before you ask, it fills the page; once you're
   talking it's the band you type on. It watches the pointer and your words, ripples as you type and runs with light while it
   thinks. askdot.js tells it what to feel; this file only draws. The colours and the eyes are the login page's. */
(() => {
  const { $, clamp } = window.Seven;
  const foot = $('.dk__foot'), cv = $('canvas', foot), ctx = cv.getContext('2d'), box = $('.dk__box', foot), page = $('.dk');
  let blues = window.SevenTheme.fieldColors();
  let [eyeColor] = window.SevenTheme.colors('dot-eyes');
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16 - .5);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const COLLAPSE = 620;
  let W = 0, H = 0, dpr = 1, cell = 14, cols = 0, rows = 0;
  let full = true, height = 0, from = 0, turnAt = -1e9;            // the field's height in squares, and where it's coming from
  let eyes = null, was = null;
  let mood = 'open', hold = 0, look = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, shake = [], think = 0, ripples = [], blinkAt = 0, last = 0, raf = 0;

  // everything is counted in squares from the foot of the page, so the band is simply the bottom of the big face
  function size() {
    if (page.hidden) return;
    const b = foot.getBoundingClientRect(), moving = performance.now() - turnAt < COLLAPSE;
    W = b.width; H = moving ? Math.max(b.height, from * cell) : b.height;
    dpr = Math.min(devicePixelRatio || 1, 2); cell = W < 640 ? 10 : 14;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.height = `${H}px`; }
    height = b.height / cell;
    const brow = (b.bottom - box.getBoundingClientRect().top + (box.lift ?? 0)) / cell, mid = cols / 2;         // the top of the box
    eyes = full ? { x: mid, y: (brow + height) / 2 - 2, w: 4, h: cell === 14 ? 8 : 7, gap: cell === 14 ? 8 : 6 } : { x: mid, y: brow + 2.4, w: 2, h: 3, gap: 4 };
  }

  const ease = (t) => 1 - (1 - t) ** 3;
  function draw(now) {
    if (!W) return;
    const k = still.matches ? 1 : ease(clamp((now - turnAt) / COLLAPSE, 0, 1)), top = from + (height - from) * k, t = now / 1000;
    const mix = (key) => (was && k < 1 ? was[key] + (eyes[key] - was[key]) * k : eyes[key]);
    const buckets = blues.map(() => []), soft = full ? 7 : 4, cx = cols / 2;
    // the edge swells slowly, and each column has its own odd square or two
    // on the band it stands up around the eyes, so Dot looks over the box
    const head = (c) => (full ? 0 : clamp(Math.abs(c + .5 - cx - look.x) - 6, 0, 2));
    const edge = Array.from({ length: cols }, (_, c) => head(c) + (full || head(c) ? 1 : 0) * (Math.sin(c * .21 + (still.matches ? 0 : t) * .5) + Math.sin(c * .09 - (still.matches ? 0 : t) * .3) + 2) * (full ? .9 : .45) + ((c * 37) % 11) / (full ? 7 : 12));
    ripples = ripples.filter((r) => now - r.at < 900);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const grain = BAYER[(r & 3) * 4 + (c & 3)], depth = top - r - edge[c] + (k < 1 ? (1 - k) * ((c * 7) % 5) : 0);
      if (top - r <= 0 || depth <= 0) continue;
      const x = c / 22, y = r / 16;
      const n = still.matches ? 0 : Math.sin(x * 2.3 + t * .35 + Math.sin(y * 2.1 - t * .2) * 1.6) + Math.sin(y * 2.7 - t * .28 + Math.cos(x * 1.7 + t * .16) * 1.4);
      let g = 6 - Math.max(0, n * .95 + grain * 1.3 - .5);
      if (think) { const far = Math.hypot(c - cx, (r - 2) * 1.4); g -= Math.max(0, Math.sin(far * .42 - t * 8)) * 2.6 * think; }
      for (const p of ripples) { const age = (now - p.at) / 900, d = Math.abs(Math.hypot(c - p.x, r - p.y) - age * 15); if (d < 1) g -= 1.8 * (1 - age); }
      if (depth < soft) { const p = depth / soft + grain * .75; if (p < .22) continue; g = Math.min(g, p * 7.4); }            // the edge comes apart
      buckets[clamp(Math.round(g), 0, 6)].push(c, r);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    buckets.forEach((list, g) => {
      ctx.fillStyle = blues[g]; ctx.beginPath();
      for (let i = 0; i < list.length; i += 2) ctx.rect(list[i] * cell, H - (list[i + 1] + 1) * cell, cell - 1, cell - 1);
      ctx.fill();
    });

    // the eyes: solid white, so each reads as one shape
    const w = Math.round(mix('w')), h = Math.round(mix('h')), gap = Math.round(mix('gap')), jolt = shake.length ? shake.shift() : 0;
    const left = Math.round(mix('x') - (2 * w + gap) / 2) + look.x + jolt, mid = Math.round(mix('y')) - look.y;
    const block = (x, y, a, b) => { ctx.fillRect(x * cell - 1, H - (y + b) * cell - 1, a * cell + 1, b * cell + 1); };      // y is the foot of it
    const lids = blinkAt && now > blinkAt && now < blinkAt + 130, thick = w > 2 ? 2 : 1;
    const plainEyes = window.SevenLooks.paint(SevenData.state.profile?.look, { left, right: left + w + gap, w, h, foot: mid - Math.floor(h / 2), glance: look.x, feel: mood === 'open' && lids ? 'shut' : mood,
      block: (x, y, a, b, tone) => { ctx.fillStyle = tone === 'eye' ? eyeColor : tone; block(x, y, a, b); } });
    ctx.fillStyle = eyeColor;
    if (plainEyes) [left, left + w + gap].forEach((x, i) => {
      if (mood === 'happy') { block(x - 1, mid - thick, 1, thick); block(x + w, mid - thick, 1, thick); block(x, mid, w, 1); if (thick > 1) { block(x - 1, mid - 1, 2, 1); block(x + w - 1, mid - 1, 2, 1); } }
      else if (mood === 'sleep') block(x - 1, mid - 1, w + 2, 1);
      else if (mood === 'puzzled' && i) block(x, mid - 1, w, Math.max(1, Math.round(h * .3)));
      else if (lids) block(x, mid, w, 1);
      else block(x, mid - Math.floor(h / 2), w, h);
    });
  }

  function frame(now) {
    raf = 0;
    if (page.hidden || document.hidden) return;
    if (now - last >= 40) {                                        // about 24 a second: it steps rather than glides
      last = now;
      if (H > foot.offsetHeight + 1 && now - turnAt > COLLAPSE) size();
      look.x += Math.sign(aim.x - look.x); look.y += Math.sign(aim.y - look.y);
      if (!blinkAt || now > blinkAt + 130) blinkAt = now + 2600 + Math.random() * 3200;
      think += ((thinking ? 1 : 0) - think) * .25; if (think < .02) think = 0;
      draw(now);
    }
    raf = requestAnimationFrame(frame);
  }
  let thinking = false;
  function play() {
    if (page.hidden) return;
    if (still.matches) { look = { ...aim }; draw(performance.now()); } else if (!raf) raf = requestAnimationFrame(frame);
  }
  new ResizeObserver(() => { size(); if (W) draw(performance.now()); play(); }).observe(foot);
  document.addEventListener('seven:theme', () => {
    blues = window.SevenTheme.fieldColors();
    [eyeColor] = window.SevenTheme.colors('dot-eyes');
    if (!page.hidden) draw(performance.now());
  });
  document.addEventListener('visibilitychange', play);
  still.addEventListener('change', play);

  const reach = () => (full ? 4 : 2);
  window.Seven.face = {
    play: () => { size(); play(); },
    // the page opens up or closes down around a conversation; call it before the layout changes, and what it returns after
    turn(open) {
      size(); const before = height, old = eyes;
      return () => { full = open; from = before; was = old; turnAt = still.matches ? -1e9 : performance.now(); size(); draw(performance.now()); play(); };
    },
    feel(name, ms = 1700) { clearTimeout(hold); mood = name; if (name !== 'open') aim = { x: 0, y: 0 }; if (ms && name !== 'open') hold = setTimeout(() => { mood = 'open'; play(); }, ms); play(); },
    mood: () => mood,
    think(on) { thinking = on; if (on) { mood = 'open'; clearTimeout(hold); } play(); },
    // a look at a point on the screen
    at(x, y) {
      if (!eyes) return;
      const b = foot.getBoundingClientRect(), n = reach();
      aim = { x: clamp(Math.round((x - b.left - eyes.x * cell) / (full ? 90 : 160)), -n, n), y: clamp(Math.round((y - (b.bottom - eyes.y * cell)) / (full ? 70 : 120)), -1, full ? 2 : 0) };
      if (still.matches) play();
    },
    glance(x, y) { aim = { x: x * reach(), y: full ? y * 2 : 0 }; if (still.matches) play(); },
    ripple(x, y) { if (still.matches || performance.now() - (ripples.at(-1)?.at ?? 0) < 160) return; const b = foot.getBoundingClientRect(); ripples.push({ x: (x - b.left) / cell, y: (b.bottom - y) / cell, at: performance.now() }); if (ripples.length > 4) ripples.shift(); },
    no() { if (!still.matches) shake = [-1, -1, 1, 1, -1, -1, 1, 1, 0]; },
  };
})();
