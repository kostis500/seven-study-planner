/* Dot's side of setup: one field of blue squares. Your subjects drop in as blocks with Dot riding on top, then the same
   squares turn into your week, the days left to an exam, and the sessions of your first week. setup.js says what to show; this file draws it.
   Everything is counted in squares from the foot of the field, so it all stands on the ground. */
window.SetupScene = (() => {
  const art = document.querySelector('.scene'), cv = art.querySelector('canvas'), ctx = cv.getContext('2d');
  const pile = art.querySelector('.scene__pile'), saying = art.querySelector('.scene__say');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + .5) / 16 - .5);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DROP = 420, OPEN = 900, FILL = 900;
  let tones, eyeColor, inkColor, onBlue, panel, study;
  function readTheme() {
    tones = window.SevenTheme.fieldColors();
    [eyeColor, inkColor, onBlue, panel] = window.SevenTheme.colors('dot-eyes', 'ink', 'on-blue', 'panel');
    onBlue = document.documentElement.dataset.theme === 'dark' ? inkColor : onBlue;
    // planned sessions: the two strongest blues, or the light blue on a dark page, where the strong field tones sink into the night
    const [blue] = window.SevenTheme.colors('blue');
    study = document.documentElement.dataset.theme === 'dark' ? [blue, blue, .62] : [tones[6], tones[4], 1];
  }
  readTheme();

  let W = 0, H = 0, dpr = 1, cell = 14, cols = 0, rows = 0, band = false, room;
  let view = 'hello', windows = [], lastDay = 0, firstDay = 0, span = 0, marks = [], items = [];
  let dotAt = null, to = null, hop = [], eye = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, pointer = null;
  let look = 'classic', sessions = [];
  let mood = 'open', moodUntil = 0, blinkAt = 0, fillAt = 0, dust = [], tops = [0, 0], sunk = 0;
  const start = performance.now();
  let last = 0, raf = 0, visible = true, week = null;

  function size() {
    W = art.clientWidth; H = art.clientHeight;
    band = matchMedia('(max-width: 899px)').matches;
    dpr = Math.min(devicePixelRatio || 1, 2); cell = band ? 10 : 14;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    // where things may stand: clear of Dot's words, which sit above on a wide screen and to the left on a narrow one
    room = band ? { left: Math.floor(cols * .5), right: cols - 2, top: rows - 1 } : { left: 2, right: Math.floor(W / cell) - 2, top: rows - 9 };
  }

  /* ---------------------------------------------------------------- where Dot stands: the middle, the foot, the side */
  function place(now) {
    const wide = room.right - room.left, mid = (room.left + room.right) / 2;
    const small = band ? 7 : 11, spot = (x, y, d) => ({ x: Math.round(x), y: Math.round(y), d });
    let next;
    if (view === 'pile' && items.length) {
      const which = tops[0] >= tops[1] ? 0 : 1, w = pileWidth();
      next = spot(mid - w.all / 2 + w.one * (band ? .5 : which + .5), Math.max(...tops) - sunk, small);
    } else if ((view === 'week' || view === 'plan') && week) next = spot(clamp(week.x + ((view === 'plan' ? 0 : lastDay) + .5) * week.pitch - .5, room.left + small / 2, room.right - small / 2), week.y + (view === 'plan' ? tallest() : week.tall) + 1, small);
    else if (view === 'days' && span) { const g = daysGrid(); next = spot(g.x + small / 2, g.y + g.tall + 1, small); }
    else { const d = band ? 11 : clamp(Math.round(Math.min(wide, rows) * .44), 13, 21) | 1; next = spot(mid, Math.max(1, (band ? rows : room.top + 3) / 2 - d / 2), d); }
    if (!dotAt || still) dotAt = { ...next };
    else if (to && (next.x !== to.x || next.y !== to.y)) hop = [1, 2, 3, 3, 2, 1];
    to = next;
    if (now) draw(now);
  }

  /* ---------------------------------------------------------------- the pile: real buttons, so a block can be taken out */
  const pileWidth = () => { const one = band ? room.right - room.left : Math.min(18, Math.floor((room.right - room.left) / 2)); return { one, all: band ? one : one * 2 }; };
  function stack(fresh) {
    if (!W) return;
    const w = pileWidth(), left = Math.round((room.left + room.right) / 2 - w.all / 2), most = room.top - (band ? 7 : 12);
    const pack = (tall) => {
      const heights = [0, 0];
      const spots = items.map((item) => {
        const column = band || heights[0] <= heights[1] ? 0 : 1, spot = { column, y: heights[column], h: tall(item) };
        heights[column] += spot.h;
        return spot;
      });
      return { heights, spots };
    };
    let { heights, spots } = pack((item) => (item.size === 'tall' ? 4 : 3));
    if (Math.max(...heights) > most && !band) ({ heights, spots } = pack(() => 2));
    tops = heights;
    sunk = Math.max(0, Math.max(...heights) - most);           // a pile too tall for the field sinks into the ground
    items.forEach((item, i) => {
      const { column, y, h } = spots[i], b = item.block;
      Object.assign(b.style, { left: `${(left + column * w.one) * cell}px`, width: `${w.one * cell - 1}px`, height: `${h * cell - 1}px`, bottom: `${(y - sunk) * cell}px` });
      const high = y - sunk;
      b.inert = high < 0;
      const before = item.high;
      item.high = high;
      if (still || view !== 'pile') return;
      if (b === fresh) {
        const fall = Math.max(4, room.top - high) * cell;
        b.animate([{ transform: `translateY(${-fall}px)`, easing: 'cubic-bezier(.5, 0, 1, .6)' }, { transform: 'none' }], { duration: DROP });
        setTimeout(() => {
          const at = performance.now();
          for (const side of [left + column * w.one - 1, left + (column + 1) * w.one]) for (let k = 0; k < 3; k++) dust.push({ x: side + (side < left + (column + .5) * w.one ? -k : k), y: high + k % 2, at });
        }, DROP);
      } else if (before !== undefined && before !== high) b.animate([{ transform: `translateY(${(high - before) * cell}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3, 0, .2, 1)' });
    });
  }

  /* ---------------------------------------------------------------- the week: a column a day, filled where you study */
  const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  function layWeek() {
    const open = windows.filter(([from, until]) => from < until), first = open.length ? Math.min(...open.map(([from]) => minutes(from))) : 480;
    const from = first < 360 ? 0 : 360, wide = room.right - room.left;
    const pitch = Math.max(2, Math.floor((wide + 1) / 7)), foot = band ? 1 : 3, free = room.top - foot - (band ? 8 : 12);
    const unit = [30, 60, 120, 240].find((u) => (1440 - from) / u <= free) ?? 240;
    week = { pitch, unit, from, w: Math.max(1, pitch - 1), y: foot, tall: Math.ceil((1440 - from) / unit), x: Math.round((room.left + room.right) / 2 - (pitch * 7 - 1) / 2) };
  }
  // the top of the highest day with study time in it, which is where Dot stands over a plan
  const tallest = () => Math.max(1, ...windows.filter(([a, b]) => a < b).map(([a]) => week.tall - Math.floor((minutes(a) - week.from) / week.unit)));
  function drawWeek(square, word) {
    for (let d = 0; d < 7; d++) {
      const day = view === 'plan' ? (firstDay + d) % 7 : d, x = week.x + d * week.pitch, [a, b] = windows[day], on = a < b;
      const mine = view === 'plan' ? sessions.filter((s) => s.column === d) : null;
      const low = minutes(a), high = minutes(b);
      let top = -1, foot = 1e9;
      for (let k = 0; k < week.tall; k++) {
        const y = week.y + week.tall - 1 - k, at = week.from + k * week.unit;    // the morning is at the top, as on a calendar
        const lit = on && at + week.unit / 2 >= low && at + week.unit / 2 < high;
        if (lit) { top = Math.max(top, y); foot = Math.min(foot, y); }
        // a session always gets at least the square it starts in
        const s = mine?.findIndex((one) => (one.from >= at && one.from < at + week.unit) || (one.from < at && one.to > at + week.unit / 2));
        const tone = !mine ? (lit ? 6 : -1) : s >= 0 ? (mine[s].exam ? 'ink' : s % 2 ? 'study2' : 'study') : lit ? -1 : null;      // only your study hours are there to fill
        if (tone != null) for (let c = 0; c < week.w; c++) square(x + c, y, tone);
      }
      if (band) continue;
      word(DAYS[day], x + week.w / 2, week.y - 1.5, inkColor, on ? 600 : 400);
      if (!mine && top - foot >= 3 && week.w >= 3) { word(a, x + week.w / 2, top, onBlue, 500, week.w); word(b, x + week.w / 2, foot, onBlue, 500, week.w); }
    }
  }
  // drag the top or the bottom of a day to change it; the times on the left say the same thing
  let drag = null, changed = () => {};
  const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  function pointAt(event) {
    if (view !== 'week' || band || !week) return null;
    const b = art.getBoundingClientRect(), c = (event.clientX - b.left) / cell - week.x, y = (b.bottom - event.clientY) / cell - week.y;
    const day = Math.floor(c / week.pitch);
    if (day < 0 || day > 6 || y < -1 || y > week.tall + 1) return null;
    return { day, time: clamp(week.from + Math.round((week.tall - y) * week.unit / 30) * 30, week.from, 1410) };
  }
  cv.addEventListener('pointerdown', (event) => {
    const at = pointAt(event);
    if (!at || event.button) return;
    const [a, b] = windows[at.day].map(minutes);
    drag = a < b ? { day: at.day, fixed: Math.abs(at.time - a) < Math.abs(at.time - b) ? b : a } : { day: at.day, fixed: at.time };
    cv.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  cv.addEventListener('pointermove', (event) => {
    const at = pointAt(event);
    cv.style.cursor = drag || at ? 'ns-resize' : '';
    if (!drag) return;
    const b = art.getBoundingClientRect(), y = (b.bottom - event.clientY) / cell - week.y;
    const time = clamp(week.from + Math.round((week.tall - y) * week.unit / 30) * 30, week.from, 1410);
    if (time !== drag.fixed) changed(drag.day, hm(Math.min(time, drag.fixed)), hm(Math.max(time, drag.fixed)));
  });
  for (const end of ['pointerup', 'pointercancel']) cv.addEventListener(end, () => { drag = null; });

  /* ---------------------------------------------------------------- the days: one square each, up to the last date */
  function daysGrid() {
    const wide = room.right - room.left, free = room.top - (band ? 9 : 14);
    for (const pitch of [5, 4, 3, 2, 1]) {
      const across = Math.min(Math.floor((wide + 1) / pitch), pitch > 2 ? 10 : 99), deep = Math.ceil((span + 1) / across);
      if (deep * pitch <= free || pitch === 1) {
        const w = across * pitch - (pitch > 1 ? 1 : 0);
        return { pitch, across, deep, w, size: Math.max(1, pitch - 1), tall: deep * pitch - 1, x: Math.round((room.left + room.right) / 2 - w / 2), y: band ? 1 : 3 };
      }
    }
  }
  function drawDays(square) {
    const g = daysGrid(), exam = new Set(marks);
    for (let n = 0; n <= span; n++) {
      const x = g.x + (n % g.across) * g.pitch, y = g.y + (g.deep - 1 - Math.floor(n / g.across)) * g.pitch;
      for (let a = 0; a < g.size; a++) for (let b = 0; b < g.size; b++) square(x + a, y + b, exam.has(n) ? 'ink' : n === 0 ? 6 : 3);
    }
  }

  /* ---------------------------------------------------------------- drawing */
  function draw(now) {
    if (!W || !dotAt) return;
    const t = still ? 0 : (now - start) / 1000, open = still ? 1 : clamp((now - start) / OPEN, 0, 1);
    const fill = !fillAt ? 0 : still ? 1 : clamp((now - fillAt) / FILL, 0, 1);
    const D = dotAt.d, jump = hop[0] ?? 0, dx = dotAt.x - Math.floor(D / 2), dy = dotAt.y + jump, cx = dx + D / 2, cy = dy + D / 2;
    const far = Math.hypot(Math.max(cx, cols - cx), Math.max(cy, rows - cy)) + 8, calm = view === 'hello' ? 3 : 1;
    const lists = new Map();
    const square = (x, y, tone) => { if (!lists.has(tone)) lists.set(tone, []); lists.get(tone).push(x, y); };

    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const u = x / cols, v = y / rows, grain = BAYER[(y & 3) * 4 + (x & 3)];
      const n = Math.sin(u * 4.1 + t * .32 + Math.sin(v * 4.2 - t * .18) * 1.5) + Math.sin(v * 6 - t * .25 + Math.cos(u * 3.3 + t * .14) * 1.3) + .6 * Math.sin((u * 1.6 + v * 2.4) * 4.2 + t * .21);
      let tone = clamp(Math.floor((.24 + .34 * (n / 2.6) + u * .12 + grain * .14) * 7), 0, calm);
      const d = Math.hypot(x + .5 - cx, y + .5 - cy) + grain * 5;
      if (open < 1) tone = Math.max(tone, clamp(6 - Math.floor((open * far * 1.1 - (far - d)) / 1.6), 0, 6));   // the blue the sign-up page ended on drains towards Dot
      if (fill) tone = Math.max(tone, fill === 1 ? 6 : clamp(6 + Math.floor((fill * far - d) / 1.6), 0, 6));
      square(x, y, tone);
    }
    const words = [], word = (...w) => words.push(w);
    if (!fill && open === 1) {
      if ((view === 'week' || view === 'plan') && week) drawWeek(square, word);
      if (view === 'days' && span) drawDays(square);
    }
    dust = dust.filter((p) => now - p.at < 320);
    dust.forEach((p) => square(p.x, p.y + Math.floor((now - p.at) / 110), 5));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const paint = (colour, list) => {
      ctx.fillStyle = colour; ctx.beginPath();
      for (let i = 0; i < list.length; i += 2) ctx.rect(list[i] * cell, H - (list[i + 1] + 1) * cell, cell - 1, cell - 1);
      ctx.fill();
    };
    for (let g = 0; g < 7; g++) if (lists.has(g)) paint(tones[g], lists.get(g));
    if (lists.has(-1)) paint(panel, lists.get(-1));                                // an hour you keep free
    if (lists.has(3) && view === 'days') paint(tones[3], lists.get(3));
    if (lists.has('study')) paint(study[0], lists.get('study'));
    if (lists.has('study2')) { ctx.globalAlpha = study[2]; paint(study[1], lists.get('study2')); ctx.globalAlpha = 1; }
    if (lists.has(6)) paint(tones[6], lists.get(6));
    if (lists.has('ink')) paint(inkColor, lists.get('ink'));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [text, x, y, colour, weight, solid] of words) {
      if (solid) { ctx.fillStyle = tones[6]; ctx.fillRect((x - solid / 2) * cell, H - (y + 1) * cell, solid * cell - 1, cell - 1); }      // no grid lines through the time
      ctx.font = `${weight} ${week.w >= 4 ? 12 : 11}px Geist, system-ui, sans-serif`; ctx.fillStyle = colour; ctx.fillText(text, x * cell, H - (y + .5) * cell);
    }

    // Dot, and the two eyes: solid, so each reads as one shape
    const body = []; for (let x = 0; x < D; x++) for (let y = 0; y < D; y++) body.push(dx + x, dy + y);
    ctx.fillStyle = tones[0]; if (view !== 'hello' && !fill) ctx.fillRect((dx) * cell - 1, H - (dy + D) * cell - 1, D * cell + 1, D * cell + 1);
    paint(tones[6], body);
    const w = Math.max(1, Math.round(D * .15)), h = Math.round(D * .3), gap = Math.max(3, Math.round(D * .2)) | 1;
    // glasses are wider than the eyes, so there's less room to look around in
    const frame = look === 'glasses' || look === 'shades' ? 2 : look === 'classic' ? 0 : 1;
    const rx = Math.max(0, Math.floor((D - 2 * w - gap) / 2) - 1 - frame), ry = Math.max(frame ? 0 : 1, Math.floor((D - h) / 2) - 1 - frame);
    const lx = clamp(eye.x, -1, 1) * rx, ly = clamp(eye.y, -1, 1) * ry;
    const ex = dx + Math.floor((D - 2 * w - gap) / 2) + Math.round(lx), top = dy + Math.ceil((D + h) / 2) + Math.round(ly);
    const block = (x, y, a, b) => ctx.fillRect(x * cell - 1, H - y * cell - 1, a * cell + 1, b * cell + 1);
    const shut = !still && blinkAt && now > blinkAt && now < blinkAt + 130;
    const happy = mood === 'happy';
    const plainEyes = window.SevenLooks.paint(look, { left: ex, right: ex + w + gap, w, h, foot: top - h, glance: Math.round(lx), feel: happy ? 'happy' : shut ? 'shut' : 'open', block: (x, y, a, b, tone) => { ctx.fillStyle = tone === 'eye' ? eyeColor : tone; block(x, y + b, a, b); } });
    ctx.fillStyle = eyeColor;
    if (plainEyes) for (const x of [ex, ex + w + gap]) {
      const mid = top - Math.floor(h / 2);
      if (mood === 'happy' && D > 10) { block(x, mid + 1, w, 1); block(x - 1, mid, 1, 1); block(x + w, mid, 1, 1); }
      else if (shut || (mood === 'happy')) block(x, mid, w, 1);
      else block(x, top, w, h);
    }
  }

  const step = (from, goal) => from + Math.sign(goal - from) * Math.ceil(Math.abs(goal - from) / 3);
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - last >= 42) {                                     // about 24 a second: it steps rather than glides
      last = now;
      if (to) dotAt = { x: step(dotAt.x, to.x), y: step(dotAt.y, to.y), d: step(dotAt.d, to.d) };
      hop.shift();
      const look = pointer && mood === 'open' ? pointer : aim;
      eye.x += clamp(look.x - eye.x, -.34, .34); eye.y += clamp(look.y - eye.y, -.34, .34);
      if (moodUntil && now > moodUntil) { mood = 'open'; moodUntil = 0; }
      if (!blinkAt || now > blinkAt + 130) blinkAt = now + 2600 + Math.random() * 3200;
      draw(now);
    }
    raf = requestAnimationFrame(frame);
  }
  const play = () => { if (still) { eye = { ...aim }; draw(performance.now()); } else if (!raf) raf = requestAnimationFrame(frame); };
  function lay() { if (view === 'week' || view === 'plan') layWeek(); if (view === 'pile') stack(); place(performance.now()); play(); }

  new ResizeObserver(() => { size(); if (!W) return; dotAt = null; lay(); }).observe(art);
  document.addEventListener('seven:theme', () => { readTheme(); draw(performance.now()); });
  document.fonts?.ready.then(() => draw(performance.now()));
  if (!still) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) play(); }).observe(art);
    document.addEventListener('visibilitychange', play);
    addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || !dotAt || !W) return;
      const b = art.getBoundingClientRect(), reach = 16 * cell;
      pointer = { x: clamp((event.clientX - b.left - dotAt.x * cell) / reach, -1, 1), y: clamp((b.bottom - event.clientY - (dotAt.y + dotAt.d / 2) * cell) / reach, -1, 1) };
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { pointer = null; });
  }

  return {
    show(next) { view = next; pile.hidden = view !== 'pile'; cv.style.cursor = ''; if (W) lay(); },
    look(next) { look = next; if (W) draw(performance.now()); play(); },
    say(text) { if (saying.textContent !== text) saying.textContent = text; },
    cheer() { mood = 'happy'; moodUntil = performance.now() + 700; play(); },
    // blocks: [{ key, name, level, size, kind }], oldest first
    blocks(list, remove) {
      const old = new Map(items.map((item) => [item.key, item]));
      let fresh = null;
      items = list.map((entry) => {
        const item = old.get(entry.key) ?? { block: document.createElement('li') };
        if (!old.has(entry.key)) {
          const button = document.createElement('button');
          button.type = 'button'; button.className = 'scene__take';
          button.addEventListener('click', () => remove(entry.key));
          item.block.append(document.createElement('b'), document.createElement('span'), button);
          fresh = item.block;
        }
        Object.assign(item, entry);
        const [name, level, button] = item.block.children;
        name.textContent = entry.name; level.textContent = entry.level;
        button.setAttribute('aria-label', `Take out ${entry.full}`);
        item.block.dataset.kind = entry.kind;
        item.block.title = entry.full;
        old.delete(entry.key);
        return item;
      });
      old.forEach(({ block }) => block.remove());
      items.forEach(({ block }, i) => { if (pile.children[i] !== block) pile.insertBefore(block, pile.children[i] ?? null); });
      if (!W) return;
      stack(fresh);
      // Dot hops once the block has landed
      if (fresh && view === 'pile' && !still) setTimeout(() => { place(); }, items.length > 1 ? DROP : 0); else place();
      play();
    },
    week(next, day) { windows = next.map((pair) => [...pair]); if (day != null) lastDay = day; if (view === 'week' && W) { layWeek(); place(performance.now()); } },
    onWeek(run) { changed = run; },
    // sessions over the next seven days: [{ column, from, to, exam }], with today as the first column
    plan(list, today) { sessions = list; firstDay = today; if (view === 'plan' && W) { layWeek(); place(performance.now()); play(); } },
    days(list) { marks = list.filter((n) => n >= 0 && n <= 1500); span = marks.length ? Math.max(1, ...marks) : 0; if (view === 'days' && W) place(performance.now()); },
    finish() { mood = 'happy'; moodUntil = 0; aim = { x: 0, y: 0 }; pile.hidden = true; fillAt = performance.now(); play(); return still ? 0 : FILL + 150; },
  };
})();
