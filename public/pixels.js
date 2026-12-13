/* Seven's pixel seam. A section marked [data-px] opens with a band of big squares in its own
   space above the words (never over them). As you scroll the section in, a solid blue wall breaks
   up from the bottom: squares flick to ink or a pale grade blue just before they go, a few go early
   and leave white holes in the wall, and a few linger as strays under the edge. What stays is a
   stepped dither (the top row nearly whole, thinning row by row), the seam from the page above. It follows the scroll both ways. The
   section's words wait for it (grades.js). With reduced motion the seam rests in that last shape. */
(() => {
  const sections = [...document.querySelectorAll('[data-px]')];
  if (!sections.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ROWS = 4;
  const FLICK = .2;     // how long, in progress, a square shows its colour before it goes
  const STRAY = .09;    // how long a stray stays under the edge after its square has gone

  const rand = (i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

  sections.forEach((sec) => {
    const cv = document.createElement('canvas');
    cv.className = 'px';
    cv.setAttribute('aria-hidden', 'true');
    sec.prepend(cv);
    const ctx = cv.getContext('2d');
    // "rise": the seam sits above the element and builds up into it as you arrive (the close)
    const rise = sec.dataset.px === 'rise';
    let cols, cell, seeds, wall, last = -1, queued = false;

    const size = () => {
      const [base, ink, pale, mid] = window.SevenTheme.colors('field-g7', 'ink', 'field-g3', 'field-g5');
      wall = base;
      const w = sec.clientWidth;
      const target = w < 640 ? 36 : w < 1024 ? 50 : 66;
      cols = Math.ceil(w / target); cell = w / cols;
      const h = ROWS * cell;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cv.style.height = `${h}px`;
      sec.style.setProperty('--px-h', `${Math.round(h)}px`);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // each square's place in line to leave: the lower rows first, with chance enough to step the edge
      // each square's moment to leave (the bottom row first, the top row mostly never), the colour
      // it flicks to on the way out, and whether it lingers below the edge for a moment
      seeds = Array.from({ length: cols * ROWS }, (_, i) => {
        const row = Math.floor(i / cols);
        const up = 1 - (rise ? ROWS - 1 - row : row) / (ROWS - 1);   // 1 for the row that meets the colour
        const a = rand(i), b = rand(i + 991), c = rand(i + 4127), d = rand(i + 7703);
        let t = .4 + Math.pow(up, .7) * .9 + (a - .5) * .8;
        if (d < .07) t = .05 + d * 3;                // gone early: a white hole in the wall
        else if (d > .9) t += .32;                    // gone late: a stray left below the edge
        const flick = b < .24 ? ink : b < .5 ? pale : b < .64 ? mid : null;
        const stray = c < .14 ? (c < .07 ? pale : wall) : null;
        return { t, flick, stray };
      });
      last = -1; draw();
    };

    // 0 while the section's top is at the foot of the screen, 1 once it is 40% of the way down
    const progress = () => {
      if (still) return 1;
      const top = (rise ? cv : sec).getBoundingClientRect().top, vh = innerHeight;
      return Math.min(1, Math.max(0, (vh - top) / (vh * .6)));
    };

    const draw = () => {
      queued = false;
      const p = progress();
      if (Math.abs(p - last) < .001) return;
      last = p;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let r = 0; r < ROWS; r++) {
        const y0 = Math.round(r * cell), y1 = Math.round((r + 1) * cell);
        for (let c = 0; c < cols; c++) {
          const s = seeds[r * cols + c];
          let fill;
          if (rise) {                                   // arrives at 2 - t, flicking first; the rest equals the seam's
            const since = p - (2 - s.t);
            fill = since < 0 ? null : since < FLICK ? (s.flick || wall) : wall;
          } else {
            const left = s.t - p;                       // progress until this square goes
            fill = left > FLICK ? wall : left > 0 ? (s.flick || wall) : left > -STRAY ? s.stray : null;
          }
          if (!fill) continue;
          ctx.fillStyle = fill;
          const x0 = Math.round(c * cell), x1 = Math.round((c + 1) * cell);
          ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        }
      }
    };

    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    if (!still) document.addEventListener('scroll', ask, { passive: true, capture: true });
    document.addEventListener('seven:theme', size);
    new ResizeObserver(size).observe(sec);
    size();
  });
})();
