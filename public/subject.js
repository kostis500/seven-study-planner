/* Seven's subject pages: each subject is a little world built out of its topics. Greek is a temple with a column for each,
   Business a city, Physics a sky of planets (worlds.js has the shapes). The better you know a topic, the more of its piece is
   there, and Dot stands on the one you pick. The card under it starts the session, or plans one; finish it and the new
   squares drop into place. One page serves every subject; sidebar.js shows it for #subject/<id>.

   Topics are PLAN.subjects[].topics (sidebar.js); sessions and the timer belong to topbar.js (Seven.study) and free
   time to thisweek.js (Seven.week). */
(() => {
  const { $, $$, make, clamp, subjectOf, weekday, clock, nowMinutes, look, study, week, upcoming, ahead, some, WORLDS } = window.Seven;
  const page = $('.sj'), field = $('.sj__field'), cv = $('canvas', field), ctx = cv.getContext('2d'), top = $('.sj__top'), scroll = $('.sj__scroll'), row = $('.sj__row');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const and = (words) => words.join(', ').replace(/, ([^,]*)$/, ' and $1');
  const dayOf = (text) => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d); };
  const has = (text, topic) => text.toLowerCase().includes(topic.toLowerCase());

  /* ================================================================ where a topic stands: 0 not yet, 1 weak, 2 improving, 3 solid */
  const RANK = { weak: 1, improving: 2, solid: 3 }, NAME = ['No marks yet', 'Weak', 'Improving', 'Solid'];
  const FILL = [0, .34, .66, 1];
  // the sessions say it best: the next one knows where the topic is now, and a finished one moved it up a step
  function standing(t) {
    const mine = week.all.filter((s) => s.subject === subject.id && has(s.title, t.name));
    const next = mine.find((s) => !s.done && s.topic), last = mine.findLast((s) => s.done);
    if (!next && !last) return t.base;
    return Math.max(next ? RANK[next.topic] : 0, last ? Math.min(3, (RANK[last.topic] ?? t.base) + 1) : 0);
  }
  const lost = (t) => PLAN.grades.all.filter((g) => g.subject === subject.id && g.topics?.some((x) => has(x, t.name))).reverse();
  const toCome = (s) => !s.done && !week.over(s) || study.under() === s.id;         // still to come, or under way past its time
  const nextFor = (t) => week.all.find((s) => s.subject === subject.id && has(s.title, t.name) && toCome(s));
  const dayName = (day) => (day === weekday() ? 'Today' : day === weekday() + 1 ? 'Tomorrow' : week.dayName(day, 'long'));

  let subject = null, topics = [], chosen = null, note = null;     // note: { text, undo } after a change, until the next one

  /* ================================================================ the world, in squares
     Columns are counted from the left of the first piece and rows from the ground up; `cell` is a square in pixels. */
  let world = WORLDS.any, last = null, always = [], tall = 0;
  let W = 0, H = 0, dpr = 1, cell = 10, ground = 0, clear = [], raf = 0, then = 0, hovered = null;
  let blues, paper, ink, eyes;
  const readTheme = () => {
    blues = window.SevenTheme.fieldColors();
    const css = getComputedStyle(page), of = (name) => css.getPropertyValue(`--sj-${name}`).trim();
    paper = [of('a'), of('b'), of('c')]; ink = of('dot'); eyes = of('eyes');
  };
  const EDGE = 32;                                                // the room either side of the row, as in subject.css
  const FALL = 300, HOP = 460, ROW = 26;
  const grain = (a, b, c = 0) => { let h = Math.imul(a + 91, 73856093) ^ Math.imul(b + 37, 19349663) ^ Math.imul(c + 11, 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  function piece(shape, x, n) {
    const squares = shape.squares ?? shape, h = Math.max(...squares.map((q) => q[1])) + 1;
    return { x, base: shape.base ?? 0, h, share: 0, squares: squares.map(([c, r, tone]) => ({ c, r, tone, k: grain(c, r, n), at: null })) };
  }
  // how much of a piece is there: whole rows from its foot, and a ragged one on top
  function grown(p, share, now) {
    if (p.share === share) return;
    const rows = share * p.h, was = p.share * p.h;
    p.share = share;
    p.squares.forEach((q) => {
      const on = share === 1 || q.r < Math.round(rows) - 1 || (q.r < Math.round(rows) && q.k < .62);
      if (!on) q.at = null;
      else if (q.at == null) q.at = still.matches || now == null ? -1e9 : now + Math.max(0, q.r - was) * ROW + q.k * 110;
    });
  }
  function grow(delay = 0) {                                       // again after every change; only what's new falls
    if (!topics.length) return;
    const now = performance.now() + delay;
    topics.forEach((t) => grown(t.piece, FILL[t.rank], now));
    if (last) grown(last, topics.every((t) => t.rank === 3) ? 1 : 0, now + 700);
    play();
  }

  function build() {
    world = WORLDS[subject.id] ?? WORLDS.any;
    topics = (subject.topics ?? []).map(([name, base]) => ({ name, base: RANK[base] ?? 0 }));
    const n = topics.length;
    topics.forEach((t, i) => {
      t.rank = standing(t);
      t.piece = piece(world.piece(i, n), i * world.wide, i);
      t.state = make('span');
      t.el = make('button', { type: 'button', className: 'sj__piece' }, make('span', { className: 'sj__label' }, make('b', { textContent: t.name }), t.state));
      t.el.setAttribute('aria-controls', 'sj-card');
      t.el.addEventListener('click', () => choose(t));
      t.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = t; look(t.el); play(); } });
      t.el.addEventListener('pointerleave', () => { if (hovered === t) hovered = null; look(null); play(); });
    });
    row.replaceChildren(...topics.map((t) => t.el));
    always = world.always?.(n) ?? [];
    last = world.last && n ? piece(world.last(n), 0, 77) : null;
    tall = Math.max(24, ...topics.map((t) => t.piece.base + t.piece.h + 5), last ? last.h : 0);
    const soon = (t) => week.all.indexOf(nextFor(t));
    chosen = topics.filter((t) => nextFor(t)).sort((a, b) => soon(a) - soon(b))[0] ?? topics.find((t) => t.rank && t.rank < 3) ?? topics[0] ?? null;
    $('.sj__card').hidden = !n; hovered = null; note = null;
    set($('.sj__name'), subject.name); set($('.sj__how'), n ? world.how : 'Add your topics in Settings.');
  }

  function size() {
    if (!subject || page.hidden) return;
    const n = topics.length || 1, cols = n * world.wide;
    W = field.clientWidth; dpr = Math.min(devicePixelRatio || 1, 2);
    const words = top.offsetTop + top.offsetHeight, room = Math.max(innerHeight - (innerWidth < 900 ? 260 : 284), 480);
    const least = Math.ceil(108 / world.wide);                     // room for a name under every piece
    const label = () => Math.max(0, ...topics.map((t) => t.el.firstElementChild.offsetHeight)) + 28;
    cell = clamp(Math.floor((W - 64) / (cols + 2)), least, 15);
    row.style.width = `${cols * cell}px`;
    while (cell > least && words + (tall + 2) * cell + label() > room) { cell--; row.style.width = `${cols * cell}px`; }
    const foot = label();
    const need = words + (tall + 2) * cell + foot;
    H = clamp(room, need, need + 130);
    field.style.height = `${H}px`; row.style.setProperty('--foot', `${foot - 14}px`); row.style.setProperty('--up', `${tall * cell}px`);
    ground = H - foot;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    // the sky stays off the words
    const f = field.getBoundingClientRect();
    clear = [...top.children].map((el) => { const b = el.getBoundingClientRect(); return [b.left - f.left - 16, b.top - f.top - 12, b.right - f.left + 16, b.bottom - f.top + 12]; });
    center(true); paint(); play();
  }
  // on a narrow screen the world runs off the side, so bring the one you picked to the middle
  function center(jump) {
    if (!chosen || scroll.scrollWidth <= scroll.clientWidth) return;
    scroll.scrollTo({ left: chosen.el.offsetLeft + chosen.el.offsetWidth / 2 - scroll.clientWidth / 2, behavior: jump || still.matches ? 'instant' : 'smooth' });
  }

  /* ---------------------------------------------------------------- Dot, standing on the one you picked */
  const dot = { x: 0, from: null, at: -1e9, blink: 0, joy: -1e9 };
  const seatOf = (t) => t.piece.x + Math.floor((world.wide - 5) / 2);
  function floor(x, now) {                                         // the highest square under Dot's feet that has landed
    const under = always.length ? Math.max(...always.filter((q) => q[0] === 0 && q[1] < 4).map((q) => q[1] + 1), 0) : 0;
    let y = under;
    topics.forEach(({ piece: p }) => {
      if (x + 5 <= p.x || x >= p.x + world.wide) return;
      p.squares.forEach((q) => { if (q.at != null && now >= q.at + FALL * .8 && p.x + q.c >= x && p.x + q.c < x + 5) y = Math.max(y, p.base + q.r + 1); });
    });
    return y;
  }
  function arrive() {                                              // a new subject: everything falls into place, Dot last
    dot.x = chosen ? seatOf(chosen) : 0; dot.from = null; dot.at = performance.now() + (still.matches ? -1e9 : 120);
    center(true);
  }
  function choose(t) {
    if (t !== chosen) { dot.from = dot.x; dot.x = seatOf(t); dot.at = performance.now(); }
    chosen = t; note = null; write(); center(); play();
  }

  /* ---------------------------------------------------------------- drawing */
  function paint(time = performance.now()) {
    if (!W || !subject) return;
    const now = still.matches ? 1e12 : time, t = still.matches ? 0 : time / 1000;
    const x0 = Math.round(row.getBoundingClientRect().left - field.getBoundingClientRect().left) + EDGE;
    const rect = (c, r, tone, w = 1, h = 1) => { ctx.fillStyle = tone; ctx.fillRect(x0 + c * cell, ground - (r + h) * cell, w * cell - 1, h * cell - 1); };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);

    /* the sky: one blue, coming apart along the top */
    ctx.fillStyle = blues[6]; ctx.fillRect(0, cell * 3, W, H);
    const across = Math.ceil(W / cell), down = Math.ceil(ground / cell), slip = ((x0 % cell) + cell) % cell - cell;
    for (let c = 0; c < across; c++) for (let r = 0; r < 3; r++) if (grain(c, r, 5) < [.25, .55, .86][r]) { ctx.fillStyle = blues[grain(c, r, 6) < .5 - r * .16 ? 3 + r : 6]; ctx.fillRect(c * cell, r * cell, cell - 1, cell - 1); }
    const speck = (c, r, tone, w = 1) => {                        // r from the top here
      const x = c * cell + slip, y = ground - (down - r) * cell;  // on the same squares as the pieces, so none shows between them
      if (y < cell * 4 || y > ground - cell || clear.some((b) => x + w * cell > b[0] && x < b[2] && y + cell > b[1] && y < b[3])) return;
      ctx.fillStyle = tone; ctx.fillRect(x, y, w * cell - 1, cell - 1);
    };
    if (world.sky === 'grid') { for (let c = 2; c < across; c += 5) for (let r = 4; r < down; r += 5) speck(c, r, blues[5]); }
    if (world.sky === 'stars') for (let i = 0; i < across * down / 46; i++) {
      const k = (Math.sin(t * (.5 + grain(i, 3) * 1.3) + i) + 1) / 2;
      speck(Math.floor(grain(i, 1) * across), Math.floor(grain(i, 2) * down), blues[k > .86 ? 1 : k > .6 ? 3 : 4]);
    }
    if (world.sky === 'dust') for (let i = 0; i < across * down / 70; i++) speck(Math.floor(grain(i, 1) * across), Math.floor((((grain(i, 2) * down - t * (.3 + grain(i, 4) * .6)) % down) + down) % down), blues[grain(i, 5) < .3 ? 4 : 5]);
    ctx.globalAlpha = .5;                                          // fainter than what's still to build
    if (world.sky === 'clouds') for (let i = 0; i < Math.ceil(across / 20); i++) {
      const span = across + 24, c = Math.floor(((i * 23 + grain(i, 8) * 9 + t * (.35 + grain(i, 9) * .3)) % span) - 18), r = 6 + Math.floor(grain(i, 10) * Math.max(4, down - 30));
      [[4, 5], [1, 11], [0, 15], [2, 9]].forEach(([a, w], k) => { for (let j = 0; j < w; j++) speck(c + a + j, r + k, blues[5]); });
    }

    ctx.globalAlpha = 1;

    /* what's still to build, then what's there */
    const ghost = (p, tone) => p.squares.forEach((q) => { if (q.at == null || now < q.at + FALL) rect(p.x + q.c, p.base + q.r, tone); });
    if (last) ghost(last, blues[5]);
    topics.forEach((x) => ghost(x.piece, blues[x === hovered ? 3 : x === chosen ? 4 : 5]));
    always.forEach(([c, r, tone]) => rect(c, r, paper[tone]));
    const solid = (p) => p.squares.forEach((q) => {
      if (q.at == null || now < q.at) return;
      const k = clamp((now - q.at) / FALL, 0, 1), up = k < 1 ? Math.ceil((1 - k * k) * 16) : 0;
      rect(p.x + q.c, p.base + q.r + up, k < 1 ? blues[1] : paper[q.tone]);
    });
    topics.forEach((x) => solid(x.piece)); if (last) solid(last);

    if (!chosen) return;
    const k = clamp((now - dot.at) / HOP, 0, 1), from = dot.from;
    let x = dot.x, y = floor(dot.x, now);
    if (k < 1) {
      if (from == null) y += Math.round((1 - k * k) * 24);
      else { const a = floor(from, now); x = Math.round(from + (dot.x - from) * k); y = Math.round(a + (y - a) * k + Math.sin(k * Math.PI) * (5 + Math.abs(dot.x - from) * .06)); }
    }
    const joy = (now - dot.joy) / 260; if (joy >= 0 && joy < 3) y += Math.round(Math.abs(Math.sin(joy * Math.PI)) * 3);
    if (now > dot.blink + 130) dot.blink = now + 2400 + Math.random() * 3000;
    const lid = now > dot.blink && !still.matches, turn = k < 1 && from != null ? Math.sign(dot.x - from) : 0;
    ctx.fillStyle = ink; ctx.fillRect(x0 + x * cell - 1, ground - (y + 5) * cell, cell * 5 + 1, cell * 5);
    ctx.fillStyle = eyes; [1, 3].forEach((c) => ctx.fillRect(x0 + (x + c) * cell + turn * Math.round(cell / 2), ground - (y + (lid ? 2.5 : 4)) * cell + 1, cell - 1, lid ? 2 : cell * 2 - 1));
  }
  function frame(now) {
    raf = 0;
    if (page.hidden || document.hidden || !subject) return;
    if (now - then >= 32) { then = now; if (field.getBoundingClientRect().bottom > 0) paint(now); }
    raf = requestAnimationFrame(frame);
  }
  function play() { if (page.hidden || !subject) return; if (still.matches) paint(); else if (!raf) raf = requestAnimationFrame(frame); }
  scroll.addEventListener('scroll', () => { if (subject) paint(); }, { passive: true });

  /* ================================================================ the card */
  const go = $('.sj__go'), done = $('.sj__done'), left = $('.sj__left'), why = $('.sj__why'), next = $('.sj__next'), aside = $('.sj__note');
  const UP = { 1: 'One session moves it up to Improving.', 2: 'One session turns it Solid.', 3: 'You know this one. A session now and then keeps it there.' };
  let act = null;

  function writeCard() {
    const t = chosen;
    if (!t) return;
    const s = nextFor(t), marks = lost(t), today = s?.day === weekday();
    set($('.sj__topic'), t.name);
    set(why, !t.rank ? 'It starts to fill with your first grade or session.' : `${marks.length && t.rank < 3 ? `You lost marks here in your ${and(marks.slice(0, 2).map((g) => g.what))}. ` : ''}${UP[t.rank]}`);
    set(next.firstElementChild, s ? 'Next session' : 'Nothing planned for it this week');
    set(next.lastElementChild, s ? `${dayName(s.day)}, ${clock(s.from)} to ${clock(s.to)}` : '');
    const { state, left: ms } = s ? study.stateOf(s) : { state: 'none' }, secs = Math.ceil((ms ?? 0) / 1000);
    const length = SevenData.estimateMinutes(subject.id);
    const spot = s ? null : week.openings({ subject: subject.id, minutes: length })[0];
    act = !s ? spot && (() => {
      const added = study.add({ subject: subject.id, title: t.name, topic: Object.keys(RANK)[t.rank - 1], day: spot.day, start: clock(spot.from), minutes: length });
      tell(`Planned for ${dayName(spot.day).replace(/^To/, 'to')} at ${clock(spot.from)}.`, () => study.remove(added));
    }) : !today ? () => inWeek(s)
      : state === 'up' ? () => finish(s) : () => { note = null; study.toggle(s); };
    const label = !s ? 'Plan a session' : !today ? 'See it in the week' : { idle: 'Start', run: 'Pause', pause: 'Carry on', up: 'Done' }[state];
    set(go, label); go.hidden = !act;
    go.setAttribute('aria-label', s && today ? `${label}: ${s.title}` : label);
    go.classList.toggle('is-quiet', Boolean(s && !today));
    done.hidden = !(today && (state === 'run' || state === 'pause'));
    set(left, done.hidden ? (s && today && state === 'idle' ? `${s.minutes} min` : !s && !spot ? 'No free study time left this week' : '') : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} left`);
    aside.hidden = !note;
    if (note) set(aside.firstElementChild, note.text);
  }
  // the week closes its cards as it opens and takes its width, so this waits for both
  function inWeek(s) {
    addEventListener('hashchange', () => requestAnimationFrame(() => requestAnimationFrame(() => { if (location.hash === '#week') week.card(s); })), { once: true });
    location.hash = '#week';
  }
  function tell(text, undo) { note = { text, undo }; study.announce(text); write(); }
  function finish(s) {
    const t = chosen, was = t.rank, held = document.activeElement.matches(':focus-visible');
    study.mark(s, true); write(); dot.joy = performance.now() + 500;
    tell(t.rank > was ? `Nice, ${t.name} moved up to ${NAME[t.rank]}.` : 'Nice, that’s done.', () => study.mark(s, false));
    (go.hidden ? $('button', aside) : go).focus({ focusVisible: held, preventScroll: true });
  }
  go.addEventListener('click', () => act?.());
  done.addEventListener('click', () => { const s = nextFor(chosen); if (s) finish(s); });
  $('button', aside).addEventListener('click', (e) => {
    const { undo } = note, held = e.currentTarget.matches(':focus-visible');
    note = null; undo(); write(); study.announce('Back as it was');
    go.focus({ focusVisible: held, preventScroll: true });
  });

  /* ================================================================ the words around it */
  function write() {
    if (!subject) return;
    const pickup = $('.sj__pickup'), previous = SevenData.resumeNote(subject.id);
    pickup.hidden = !previous;
    set(pickup, previous ? `Pick up here: ${previous}` : '');
    topics.forEach((t) => {
      t.rank = standing(t);
      set(t.state, NAME[t.rank]);
      t.el.setAttribute('aria-pressed', String(t === chosen));
    });
    const test = upcoming().find((t) => t.subject === subject.id), [average, days] = $$('.sj__facts a');
    set(average.firstElementChild, subject.shown);
    days.hidden = !test;
    if (test) {
      const n = ahead(test.date);
      set(days.firstElementChild, n ? String(n) : 'Today');
      set(days.lastElementChild, n ? `${n === 1 ? 'day' : 'days'} to your ${test.what}` : `is your ${test.what}`);
    }
    writeCard(); writeSoon(test);
    grow();
  }

  let soonKey = '';
  function writeSoon() {
    const mine = week.all.filter((s) => s.subject === subject.id), list = mine.filter(toCome), tests = upcoming().filter((t) => t.subject === subject.id);
    const key = JSON.stringify([subject.id, weekday(), list.map((s) => [s.id, s.day, s.from]), tests]);
    set($('.sj__week'), mine.length ? `${mine.filter((s) => s.done).length} of ${some(mine.length)} done this week` : 'No sessions this week');
    if (key === soonKey) return;
    soonKey = key;
    const row = (name, when, what) => make('li', { className: name }, make('i', { ariaHidden: 'true' }), make('b', { textContent: what }), make('span', { textContent: when }));
    $('.sj__soon').replaceChildren(
      ...list.map((s) => row('', `${dayName(s.day)}, ${clock(s.from)}`, s.title)),
      ...tests.map((t) => row('is-test', `${dayOf(t.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')}${t.time ? `, ${t.time.replace(/^0/, '')}` : ''}`, t.what[0].toUpperCase() + t.what.slice(1))));
  }
  function writeGrades() {
    const grades = PLAN.grades.all.filter((g) => g.subject === subject.id).reverse();
    $('.sj__grades').replaceChildren(...grades.map((g) => make('li', {}, make('b', { textContent: SevenScales.of(subject).show(g.grade) }),
      make('span', { className: 'sj__what' }, make('span', {}, make('small', { className: 'sj__kind', textContent: gradeKind(g) }), g.what), g.topics?.length ? make('span', { textContent: `Lost marks on ${and(g.topics)}` }) : ''),
      make('span', { className: 'sj__day', textContent: dayOf(g.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }))));
    $('.sj__grades').classList.toggle('is-wide', SevenScales.of(subject).max > 9);
    $('.sj__none').hidden = grades.length > 0;
  }

  /* ================================================================ your goal: set it here, change it any time
     The same goal as in Setup and Settings (subject.target); sidebar.js works out how far you are from it. */
  const goalFact = $('.sj__goal-fact'), goalBox = $('.sj__goal'), aimRow = $('.sj__aims'), goalHow = $('.sj__goal-how');
  const otherForm = $('.sj__other'), otherInput = $('input', otherForm), unsetGoal = $('.sj__clear');
  let aimsKey = '';
  function writeGoal() {
    const scale = SevenScales.of(subject), target = subject.target, aimed = target != null;
    set(goalFact.firstElementChild, aimed ? scale.show(target) : '–');
    set(goalFact.lastElementChild, aimed ? 'your goal' : 'Set a goal');
    goalFact.setAttribute('aria-label', aimed ? `Your goal is ${scale.show(target)}. Change it` : 'Set a goal');

    // the usual goals for this scale, and yours if it's another one
    const list = [...new Set([...scale.aims, ...(aimed ? [target] : [])])].sort((a, b) => a - b);
    const key = JSON.stringify([subject.id, scale.id, list]);
    if (key !== aimsKey) {
      const held = aimRow.contains(document.activeElement);
      aimsKey = key;
      aimRow.replaceChildren(...list.map((value) => {
        const b = make('button', { type: 'button', textContent: scale.show(value) });
        b.dataset.aim = String(value);
        b.addEventListener('click', () => setGoal(subject.target === value ? null : value));
        return b;
      }));
      aimRow.style.setProperty('--n', String(list.length));
      if (held) (aimRow.querySelector('[aria-pressed="true"]') ?? aimRow.querySelector(`[data-aim="${target}"]`) ?? aimRow.firstElementChild)?.focus();
    }
    // what Seven suggests for your dream university, marked under its square
    const dream = SevenData.state.profile?.dream, dreamAim = dream ? SevenUniversities.aimFor(subject, dream.tier) : null;
    [...aimRow.children].forEach((b) => {
      const value = Number(b.dataset.aim);
      b.setAttribute('aria-pressed', String(value === target));
      b.classList.toggle('is-under', aimed && value < target);
      b.classList.toggle('is-dream', value === dreamAim);
      b.title = value === dreamAim ? `Suggested for ${dream.name}` : '';
    });

    // a goal between the usual ones, where the scale has any
    otherForm.hidden = Boolean(scale.letters) || Math.round((scale.max - scale.min) / scale.step) + 1 <= list.length;
    otherInput.placeholder = scale.range;
    unsetGoal.hidden = !aimed;
    const fits = !dream ? '' : ` ${aimed && target >= dreamAim ? `That fits ${dream.name}.` : `For ${dream.name}, Seven suggests ${scale.a(dreamAim)}.`}`;
    set(goalHow, (!aimed ? `Pick the grade you’re aiming for in ${subject.name}. You can change it here any time.`
      : subject.mean == null ? `You’re aiming for ${scale.a(target)}. Your first grade will show how close you are.`
      : subject.mean >= target ? `You’re averaging ${subject.shown}, right at your goal.`
      : `You’re averaging ${subject.shown}. ${subject.gap <= .75 ? 'Nearly there.' : subject.gap <= 1.75 ? 'Getting there.' : 'A way to go, one grade at a time.'}`) + fits);
  }
  function setGoal(value) {
    const scale = SevenScales.of(subject);
    if (value == null) delete subject.target; else subject.target = value;
    document.dispatchEvent(new Event('seven:grades'));           // the averages, the gradebook and this page catch up
    SevenData.save();
    study.announce(value == null ? `Goal removed for ${subject.name}` : `Your goal for ${subject.name} is now ${scale.show(value)}`);
  }
  goalFact.addEventListener('click', () => {
    goalBox.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'center' });
    (aimRow.querySelector('[aria-pressed="true"]') ?? aimRow.firstElementChild)?.focus({ preventScroll: true });
  });
  otherForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const scale = SevenScales.of(subject), value = scale.read(otherInput.value);
    if (value == null) {
      otherInput.setCustomValidity(`Enter a grade from ${scale.range}${scale.step !== 1 ? `, in steps of ${scale.step}` : ''}.`);
      otherInput.reportValidity();
      return;
    }
    otherInput.value = '';
    setGoal(value);
  });
  otherInput.addEventListener('input', () => otherInput.setCustomValidity(''));
  unsetGoal.addEventListener('click', () => {
    setGoal(null);
    aimRow.firstElementChild?.focus();
  });

  /* ================================================================ start */
  function open() {
    if (location.hash === '#main') return;
    const to = location.hash.startsWith('#subject/') ? subjectOf(location.hash.slice(9)) : null;
    if (!to) { subject = null; return; }
    subject = to; page.setAttribute('aria-label', subject.name);
    otherInput.value = ''; otherInput.setCustomValidity('');
    build(); writeGrades(); writeGoal(); write(); size(); arrive();
  }
  document.addEventListener('seven:grades', () => { if (subject) { writeGrades(); writeGoal(); write(); } });
  readTheme();
  addEventListener('hashchange', open);
  document.addEventListener('seven:study', write);                 // twice a second while a session runs; only changes are written
  document.addEventListener('seven:preferences', write);
  document.addEventListener('seven:theme', () => { readTheme(); paint(); });
  document.addEventListener('visibilitychange', play);
  still.addEventListener('change', play);
  new ResizeObserver(() => { size(); center(true); }).observe(page);
  document.fonts?.ready.then(size);
  open();
})();
