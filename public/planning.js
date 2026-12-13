(() => {
  const section = document.querySelector('.pl');
  if (!section) return;

  const pin = section.querySelector('.pl__pin');
  const view = section.querySelector('.pl__view');
  const wall = section.querySelector('.pl__wall');
  const canPin = matchMedia('(min-width: 900px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let previousOffset;
  let previousProgress;

  function updateScroll() {
    frame = 0;
    if (!canPin.matches) return;
    const rect = section.getBoundingClientRect();
    const distance = Math.max(1, rect.height - pin.offsetHeight);
    const top = parseFloat(getComputedStyle(pin).top);
    const progress = Math.max(0, Math.min(1, (top - rect.top) / distance));
    const offset = -progress * (wall.offsetWidth - view.clientWidth);

    if (offset !== previousOffset) {
      wall.style.setProperty('--pl-offset', `${offset}px`);
      previousOffset = offset;
    }
    if (progress !== previousProgress) {
      section.style.setProperty('--pl-progress', progress);
      previousProgress = progress;
    }
  }

  function scheduleScroll() {
    if (!frame && canPin.matches) frame = requestAnimationFrame(updateScroll);
  }

  function setMode() {
    section.classList.toggle('is-pinned', canPin.matches);
    if (canPin.matches) {
      view.scrollLeft = 0;
      updateScroll();
    }
    if (canPin.matches || reducedMotion.matches) view.removeAttribute('tabindex');
    else view.tabIndex = 0;
  }

  const blue = '#1434f0';

  function dot(ctx, x, y, radius, color, outlined = false) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (outlined) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  function field(ctx, width, height, area, pitch, draw) {
    const [left, top, right, bottom] = area;
    const columns = Math.max(2, Math.floor(width * (right - left) / pitch));
    const rows = Math.max(2, Math.floor(height * (bottom - top) / pitch));
    for (let row = 0; row < rows; row++) {
      const v = row / (rows - 1);
      const y = height * (top + v * (bottom - top));
      for (let col = 0; col < columns; col++) {
        const u = col / (columns - 1);
        const x = width * (left + u * (right - left));
        draw(ctx, x, y, u, v, col, row);
      }
    }
  }

  const plotters = {
    seven(ctx, width, height) {
      field(ctx, width, height, [.025, .08, .95, .92], 8, (ctx, x, y, u, v) => {
        const ripple = Math.sin(u * 13 + v * 8) * .5 + Math.cos(v * 18 - u * 5) * .5;
        const topBar = v > .12 && v < .29 && u > .22 && u < .79;
        const diagonal = v >= .29 && v < .86 && Math.abs(u - (.96 - v * .72)) < .083;
        if (topBar || diagonal) {
          dot(ctx, x, y, 1, '#e1e6ff');
        } else {
          const strength = (ripple + 1) / 2;
          dot(ctx, x, y, 1.1 + strength * 1.25, strength > .36 ? blue : '#8ba0ff');
        }
      });
    },
    test(ctx, width, height) {
      field(ctx, width, height, [.055, .39, .945, .79], 9, (ctx, x, y, u, v, col) => {
        const path = .86 - u * .68 - Math.sin(u * 13) * .13;
        const gap = Math.abs(v - path);
        if (gap < .2) {
          dot(ctx, x, y, gap < .09 ? 2.45 : 1.65, '#fff', gap > .11 || col % 7 === 0);
        } else {
          dot(ctx, x, y, 1.05, '#667bfa');
        }
      });
    },
    topics(ctx, width, height) {
      field(ctx, width, height, [.06, .34, .94, .69], 8, (ctx, x, y, u, v, col, row) => {
        const left = Math.abs(v - (.72 - u)) < .23 && u < .42;
        const right = Math.abs(v - (.35 + Math.sin(u * 14) * .29)) < .21 && u > .55;
        const strong = (left || right) && (col + row) % 4 !== 0;
        dot(ctx, x, y, strong ? 1.9 : 1.05, strong ? '#8ba0ff' : '#50515c', strong && col % 5 === 0);
      });
    },
    progress(ctx, width, height) {
      field(ctx, width, height, [.07, .42, .93, .78], 9, (ctx, x, y, u, v, col, row) => {
        const activeRow = u < .34 ? 1 : u < .68 ? .58 : .13;
        const stepUp = (Math.abs(u - .34) < .027 && v > .46) || (Math.abs(u - .68) < .027 && v > .07 && v < .66);
        const active = Math.abs(v - activeRow) < .12 || stepUp;
        dot(ctx, x, y, active ? 2.2 : .8, active ? blue : '#e1e6f4', active && (col + row) % 8 === 0);
      });
    },
    calendar(ctx, width, height) {
      field(ctx, width, height, [.06, .1, .95, .9], 8, (ctx, x, y, u, v, col) => {
        const reserved = u > .15 && u < .69 && v > .22 && v < .5;
        const study = u > .42 && u < .9 && v > .62 && v < .83;
        const line = col % 5 === 0;
        if (study) dot(ctx, x, y, 2.4, blue);
        else if (reserved) dot(ctx, x, y, 1.9, '#5f7cff', true);
        else dot(ctx, x, y, line ? 1.6 : 1, line ? '#9eb0ff' : '#d6deff');
      });
    },
    rebuild(ctx, width, height) {
      field(ctx, width, height, [.07, .12, .95, .88], 8, (ctx, x, y, u, v, col, row) => {
        const original = u < .36 && Math.abs(v - (.23 + u)) < .17;
        const moved = u > .44 && Math.abs(v - (.75 - (u - .44) * .95)) < .17;
        const active = original || moved;
        const bright = (col + row * 2) % 5 !== 0;
        dot(ctx, x, y, active && bright ? 2 : 1, active && bright ? (moved ? '#fff' : '#8ba0ff') : '#464850',
          active && bright && (original || col % 8 === 0));
      });
    },
  };

  const canvases = section.querySelectorAll('canvas[data-pl-art]');
  const painter = new ResizeObserver(entries => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    for (const { target, contentRect } of entries) {
      const { width, height } = contentRect;
      if (!width || !height) continue;
      const ctx = target.getContext('2d');
      if (!ctx) continue;
      target.width = Math.round(width * ratio);
      target.height = Math.round(height * ratio);
      ctx.scale(ratio, ratio);
      plotters[target.dataset.plArt](ctx, width, height);
    }
  });
  canvases.forEach(canvas => painter.observe(canvas));

  setMode();
  canPin.addEventListener('change', setMode);
  reducedMotion.addEventListener('change', setMode);
  addEventListener('scroll', scheduleScroll, { passive: true });
  addEventListener('resize', scheduleScroll);
  addEventListener('load', scheduleScroll, { once: true });
})();
