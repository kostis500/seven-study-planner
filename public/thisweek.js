/* Seven's week: the sidebar's day turned on its side, seven times over. Five minutes a square, so a 35-minute
   session is seven of them. Drag a session and its squares re-tile wherever it can go; choose "By subject" and
   every square leaves its day and lines up behind its subject.

   The squares are on one canvas; names, times and buttons are real elements laid over it, and nothing moves
   across them: words step out while squares travel. The plan is PLAN.week (sidebar.js), moves and ticks belong
   to topbar.js (Seven.study). weeksearch.js is the search, and works through Seven.week at the foot.
   week.js is the landing page's, not this. */
(() => {
  const { $, $$, make, clamp, draw, level, TONES, minutes, weekday, clock, nowMinutes, wire, say, hush, look, pick, study, subjectOf, upcoming, nameOf, ahead, inDays, hours, some, testFor, why } = window.Seven;
  const palette = () => window.SevenTheme.colors('bg', 'ink', 'grid', 'busy', 'busy-light');
  let [background, ink, grid, busyColor, busyLight] = palette();
  const page = $('.tw'), field = $('.tw__field'), cv = $('canvas', field), ctx = cv.getContext('2d');
  const daysEl = $('.tw__days'), subjectsEl = $('.tw__subjects'), axis = $('.tw__axis'), pop = $('.tw__pop'), note = $('.tw__note');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const all = PLAN.week.sessions;
  const events = [];
  const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };

  const dateOf = (day) => { const d = new Date(); d.setDate(d.getDate() - weekday() + day); return d; };
  const dayName = (day, length = 'short') => dateOf(day).toLocaleDateString('en-GB', { weekday: length });
  const place = (day, from) => `${dayName(day)} ${dateOf(day).getDate()}, ${clock(from)}`;
  const over = (s) => s.day < weekday() || (s.day === weekday() && s.to <= nowMinutes());
  const missed = (s) => !s.done && over(s) && study.under() !== s.id;

  function recommendation(todayOnly = false) {
    const active = all.find((s) => !s.done && s.id === study.under() && s.day === weekday());
    const ready = all.filter((s) => !s.done && !over(s) && (!todayOnly || s.day === weekday()));
    function testDate(s) {
      const test = testFor(s);
      return test && test.date >= SevenData.day(dateOf(s.day)) ? ahead(test.date) : 99;
    }
    return active ?? ready.sort((a, b) => a.day - b.day || testDate(a) - testDate(b)
      || Number(b.topic === 'weak') - Number(a.topic === 'weak') || a.from - b.from)[0];
  }

  const personal = $('.tw__personal'), focusText = $('.tw__focus-text'), focusOpen = $('.tw__focus-open'), focusShort = $('.tw__focus-short');
  const preference = $('.tw__preference'), preferenceStatus = $('.tw__preference-status');
  const dismissed = new Set();
  let focusSession, earlier;
  const preferenceKey = (suggestion) => `${suggestion.subject}:${suggestion.time}`;
  function writePersonal() {
    focusSession = recommendation();
    personal.hidden = !focusSession;
    if (focusSession) {
      const s = focusSession, test = testFor(s), next = s.nextStep || SevenData.resumeNote(s.subject, s.id);
      const reason = test && test.date >= SevenData.day(dateOf(s.day)) ? `Your ${nameOf(test)} is ${inDays(ahead(test.date))}.`
        : s.topic === 'weak' ? 'You marked this topic weak.' : '';
      set(focusText, [`${s.title} · ${s.name} · ${dayName(s.day, 'long')} at ${clock(s.from)} · ${s.minutes} min.`,
        reason, next && `Pick up here: ${next}`].filter(Boolean).join(' '));
      set(focusOpen, s.day !== weekday() ? 'See session' : study.under() === s.id ? 'Open timer' : 'Start session');
      focusShort.hidden = s.day !== weekday() || !study.own(s) || s.minutes <= 10
        || !SevenPlanner.eligible(s) || study.stateOf(s).state !== 'idle';
      set(focusShort, `Make it ${Math.max(10, s.minutes - 10)} min`);
    }
    earlier = SevenPlanner.earlierSuggestion(SevenData.state);
    preference.hidden = !earlier || dismissed.has(preferenceKey(earlier));
    if (!preference.hidden) {
      set($('p', preference), `You moved ${earlier.count} ${subjectOf(earlier.subject).name} sessions to around ${clock(minutes(earlier.time))}. Suggest that time when there’s room?`);
    }
  }
  focusOpen.addEventListener('click', () => {
    const s = focusSession;
    if (!s || s.done) return;
    if (s.day !== weekday()) { window.Seven.week.card(s); return; }
    if (study.under() !== s.id) study.toggle(s);
    window.Seven.openTodaySession(s);
    location.hash = '#today';
  });
  focusShort.addEventListener('click', () => {
    const s = focusSession;
    if (!s || focusShort.hidden) return;
    study.update(s, { minutes: Math.max(10, s.minutes - 10) });
  });
  $('.tw__pref-accept').addEventListener('click', async () => {
    if (!earlier || preference.hidden) return;
    SevenData.state.subjects.find((s) => s.id === earlier.subject).preferredStart = earlier.time;
    document.dispatchEvent(new Event('seven:preferences'));
    if (await SevenData.save()) {
      preferenceStatus.hidden = false;
      set(preferenceStatus, 'Preference saved. You can change it in Settings under Study profile.');
    }
  });
  $('.tw__pref-dismiss').addEventListener('click', () => {
    if (!earlier) return;
    dismissed.add(preferenceKey(earlier));
    writePersonal();
  });

  let view = 'day', held = null;                                  // by day or by subject; the session whose card is open
  let drag = null, dragged = false;
  let last = null, fading = 0;                                    // { text, back } after a change, until the next one
  let sought = {};                                                // what the search is after: found(s), free(day, minute), ghost (see weeksearch.js)

  /* ================================================================ where a session can go */
  const windows = PLAN.study.map((w) => w.map(minutes));
  let FROM, TO, COLS;
  function range() {
    FROM = Math.floor(Math.min(...windows.map((w) => w[0]), ...all.map((s) => s.from), ...events.map((e) => e.from)) / 60) * 60;
    TO = Math.max(FROM + 60, Math.ceil(Math.max(...windows.map((w) => w[1]), ...all.map((s) => s.to), ...events.map((e) => e.to)) / 30) * 30);
    COLS = (TO - FROM) / 15;
  }

  const fits = (s, day, from) => from >= FROM && from + s.minutes <= TO
    && (day > weekday() || (day === weekday() && from >= nowMinutes()))
    && ![...all, ...events].some((o) => o !== s && o.day === day && from < o.to && o.from < from + s.minutes);
  // the nearest start that works, at most an hour and a half from where you're pointing
  function nearest(s, day, from) {
    for (let d = 0; d <= 90; d += 5) for (const f of [from - d, from + d]) if (fits(s, day, f)) return { day, from: f };
    return null;
  }
  // the first free start on each day still to come, inside study time; never a third session of a subject in one day
  function openings(s) {
    const out = [];
    for (let day = weekday(); day < 7; day++) {
      if (all.filter((o) => o !== s && o.day === day && o.subject === s.subject).length >= 2) continue;
      for (let from = windows[day][0]; from + s.minutes <= windows[day][1]; from += 5) if (fits(s, day, from)) { out.push({ day, from }); break; }
    }
    return out;
  }

  /* ================================================================ the words: days, sessions, subjects */
  const rows = Array.from({ length: 7 }, (_, day) => {
    const name = make('h2'), under = make('span', { className: 'tw__under' }), strip = make('div', { className: 'tw__strip' }), list = make('ul', { className: 'tw__list' });
    const li = make('li', { className: 'tw__day' }, make('div', { className: 'tw__name' }, name, under), strip, list);
    return { day, li, name, under, strip, list };
  });
  daysEl.append(...rows.map((r) => r.li));

  function button(s) {
    const b = make('button', { type: 'button', className: 'tw__s' },
      make('span', { className: 'tw__t' }), make('span', { className: 'tw__short' }), make('b', { textContent: s.title }), make('span', { className: 'tw__sub', textContent: s.name }), make('span', { className: 'tw__state' }));
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false');
    wire(b, () => {
      if (drag) return;
      look(b); pick((x) => x === s);
      if (!agenda && pop.hidden) say(b, s.title, `${s.name}, ${clock(s.from)} to ${clock(s.to)}${s.done ? ', done' : missed(s) ? '. Still to do, drag it to a free time' : study.under() === s.id ? '' : '. Drag to move it'}`);
    }, () => { if (drag) return; hush(); look(null); pick(held ? (x) => x === held : null); });
    b.addEventListener('click', () => { if (dragged) { dragged = false; return; } if (held === s) close(); else open(s); });
    b.addEventListener('pointerdown', (e) => grab(e, s, b));
    return make('li', {}, b);
  }
  // every session has a button and its squares; sessions can be added and removed, so this catches up first
  const buttons = new Map(), squares = new Map();
  function adopt() {
    all.forEach((s) => {
      if (!buttons.has(s)) buttons.set(s, button(s));
      const size = Math.round(s.minutes / 5);
      if (squares.get(s)?.length !== size) squares.set(s, Array.from({ length: size }, () => ({ x: null, y: null })));
    });
    [...buttons.keys()].filter((s) => !all.includes(s)).forEach((s) => { if (held === s) close(); buttons.delete(s); squares.delete(s); });
  }
  const buttonOf = (s) => buttons.get(s).firstElementChild;
  let eventEls = [], eventKey = null;
  function readEvents() {
    const next = JSON.stringify(PLAN.week.events);
    if (next === eventKey) return;
    eventKey = next;
    events.splice(0, events.length, ...PLAN.week.events.map((e) => {
      const from = minutes(e.start);
      return { ...e, from, to: from + e.minutes };
    }));
    eventEls = events.map((e) => {
      const li = make('li', { className: 'tw__event' }, make('span', { className: 'tw__t', textContent: clock(e.from) }), make('span', { textContent: e.title }));
      return { e, li };
    });
  }

  const ranked = [...PLAN.subjects].sort(byNeed);
  const groups = ranked.map((subject) => {
    const glyph = make('span', { className: 'sb__glyph' }), strip = make('div', { className: 'tw__strip' }), time = make('b'), count = make('span'), because = make('span', { className: 'tw__because' });
    draw(glyph, level(subject.average));
    const li = make('li', { className: 'tw__group' },
      make('div', { className: 'tw__name' }, glyph, make('div', {}, make('h2', { textContent: subject.name }), make('span', { className: 'tw__under', textContent: subject.average == null ? 'No grades yet' : `Average ${subject.shown}` }))),
      strip, make('p', { className: 'tw__sum' }, time, count), because);
    li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick((s) => s.subject === subject.id); });
    li.addEventListener('pointerleave', () => pick(null));
    return { subject, li, strip, time, count, because, glyph };
  });
  subjectsEl.append(...groups.map((g) => g.li));

  let listed = '';
  function list() {                                                // sessions into their days, in order
    const key = JSON.stringify([eventKey, ...all.map((s) => [s.id, s.day, s.from])]);
    if (key === listed) return;
    listed = key;
    const had = document.activeElement;
    rows.forEach((r) => {
      const items = [...all.filter((s) => s.day === r.day).map((s) => [s.from, buttons.get(s)]), ...eventEls.filter((x) => x.e.day === r.day).map((x) => [x.e.from, x.li])];
      r.list.replaceChildren(...items.sort((a, b) => a[0] - b[0]).map((x) => x[1]));
    });
    if (had !== document.activeElement && page.contains(had)) had.focus({ preventScroll: true, focusVisible: false });
  }

  function write() {
    readEvents(); range(); adopt(); list();
    const today = weekday(), done = all.filter((s) => s.done), open = all.filter((s) => !s.done);
    const a = dateOf(0), z = dateOf(6), month = (d) => d.toLocaleDateString('en-GB', { month: 'long' });
    set($('.tw__date'), `${a.getDate()}${month(a) === month(z) ? '' : ` ${month(a)}`} to ${z.getDate()} ${month(z)}, ${!all.length ? 'nothing planned' : !open.length ? `all ${some(all.length)} done` : `${done.length} of ${some(all.length)} done, ${hours(open.reduce((n, s) => n + s.minutes, 0))} to go`}`);

    const tests = upcoming();
    rows.forEach((r) => {
      const on = tests.filter((t) => ahead(t.date) === r.day - today);
      set(r.name, `${dayName(r.day)} ${dateOf(r.day).getDate()}`);
      const mine = all.filter((s) => s.day === r.day), n = mine.filter((s) => s.done).length;
      set(r.under, on.length ? on.map(nameOf).join(', ') : r.day === today ? 'Today' : r.day < today && mine.length ? (n === mine.length ? `${n} done` : `${n} of ${mine.length} done`) : '');
      r.li.classList.toggle('is-past', r.day < today);
      r.li.classList.toggle('is-today', r.day === today);
      r.li.classList.toggle('is-empty', !r.list.childElementCount);
    });
    all.forEach((s) => {
      const b = buttonOf(s), late = missed(s), state = s.done ? 'done' : late ? 'still to do' : study.under() === s.id ? 'under way' : '';
      set($('.tw__t', b), clock(s.from));
      set($('b', b), s.title);
      set($('.tw__sub', b), s.name);
      set($('.tw__state', b), state ? state[0].toUpperCase() + state.slice(1) : '');
      b.classList.toggle('is-done', Boolean(s.done)); b.classList.toggle('is-missed', late); b.classList.toggle('is-fixed', Boolean(s.done));
      b.classList.toggle('is-off', Boolean(sought.found && !sought.found(s)));
      b.setAttribute('aria-label', [s.title, s.name, `${dayName(s.day, 'long')} ${clock(s.from)} to ${clock(s.to)}`, state].filter(Boolean).join(', '));
    });
    const most = ranked[0]?.gap;
    groups.forEach((g) => {
      draw(g.glyph, level(g.subject.average));
      set($('.tw__under', g.li), g.subject.average == null ? 'No grades yet' : `Average ${g.subject.shown}`);
      const mine = all.filter((s) => s.subject === g.subject.id), n = mine.filter((s) => s.done).length, t = testFor({ subject: g.subject.id });
      set(g.time, mine.length ? hours(mine.reduce((sum, s) => sum + s.minutes, 0)) : 'No time this week');
      set(g.count, mine.length ? `${some(mine.length)}, ${n} done` : '');
      set(g.because, t ? `${nameOf(t)} ${inDays(ahead(t.date))}` : g.subject.gap > 0 && g.subject.gap === most ? `Furthest from ${farFrom(g.subject)}` : '');
    });
    const soon = tests.filter((t) => { const d = ahead(t.date) + today; return d > 6 && d < 14; });
    set($('.tw__after'), soon.length ? `Next week: ${soon.map((t) => `${nameOf(t)} on ${new Date(`${t.date}T12:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')}`).join(', ')}.` : '');
    writeNote();
  }

  /* ================================================================ sessions that didn't happen, and what just moved */
  const noteText = $('span', note), noteButton = $('button', note), plan = $('.tw__fill', page);
  // an empty week, filled in one go: planner.js decides what goes where, and Undo takes it all out again
  function draftWeek() {
    const exam = (s) => Boolean(window.SevenCatalog.find(s.name)?.item.exam);
    return SevenPlanner.plan(SevenData.state, { days: 7 - weekday(), ends: exam, need: (s) => (s.gap ?? 1) / 2 });
  }
  $('button', plan).addEventListener('click', () => {
    const made = draftWeek().map(({ session }) => study.add(session));
    if (made.length) tell(`${some(made.length)} planned`, () => made.forEach((s) => study.remove(s)));
    field.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
  });
  function writeNote() {
    writePersonal();
    const coming = all.some((s) => !s.done && !over(s));
    plan.hidden = coming || !draftWeek().length;
    if (!plan.hidden) set($('b', plan), all.length ? 'Nothing left this week.' : 'Nothing planned yet.');
    const late = all.filter(missed);
    const room = late.some((s) => openings(s).length);
    set(noteText, last ? last.text : late.length ? `${some(late.length)} from earlier still to do${room ? '' : ', and no free study time left this week'}` : '');
    noteButton.hidden = last ? !last.back : !(late.length && room);
    set(noteButton, last ? 'Undo' : late.length === 1 ? 'Fit it in' : 'Fit them in');
  }
  // Undo is there for ten seconds, or longer while you're on it; then whatever is still to do is back
  function fade() {
    clearTimeout(fading);
    fading = setTimeout(() => { if (!last) return; if (noteButton.matches(':hover, :focus')) { fade(); return; } last = null; writeNote(); }, 10000);
  }
  const places = () => new Map(all.map((s) => [s, study.moved(s) ? { day: s.day, start: s.start } : null]));
  function send(s, to) {
    const home = study.moved(s);
    study.move(s, home && home.day === to.day && minutes(home.start) === to.from ? null : { day: to.day, start: clock(to.from) });
  }
  // after any change: what happened, and the way back. spoken is the whole sentence, for a screen reader
  function tell(text, back, spoken = text) {
    last = { text, back };
    writeNote(); fade(); study.announce(spoken);
  }
  // move sessions one at a time, so each one sees where the last one went; seat(s) says where, or null for no room
  function shift(list, seat) {
    const before = places(), done = [];
    list.forEach((s) => { const to = seat(s); if (to) { send(s, to); done.push([s, to]); } });
    const left = list.length - done.length;
    if (!done.length) { tell('No free time for that', null); return 0; }
    const [s, to] = done[0], where = place(to.day, to.from);
    tell(list.length === 1 ? `Moved to ${where}` : `${some(done.length)} moved${left ? `, no room for ${left}` : ''}`, () => done.forEach(([x]) => study.move(x, before.get(x))), list.length === 1 ? `${s.title} moved to ${where}` : undefined);
    return done.length;
  }
  function undo() {
    if (!last?.back) return false;
    const { back } = last;
    last = null; back(); writeNote(); study.announce('Back where it was');
    return true;
  }
  noteButton.addEventListener('click', () => {
    if (last) undo(); else shift(all.filter(missed), (s) => openings(s)[0]);
    if (noteButton.hidden) $('[data-view][aria-pressed="true"]').focus({ focusVisible: false });
  });

  /* ================================================================ the squares */
  let agenda = false, p = 0, dpr = 1, picked = null, height = 0, opened = false;
  let spread = 1, spreadTo = 1;                                    // how much of the empty field is there: it dissolves square by square
  let reveal = 1;                                                  // the first time, the week runs in from the left
  const noise = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };

  const spot = (el) => { const a = el.getBoundingClientRect(), b = field.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top }; };
  let strips = [], bars = [];

  function layout() {
    const w = field.clientWidth;
    if (!w) return false;
    dpr = devicePixelRatio || 1;
    agenda = w < 740;
    field.classList.toggle('is-agenda', agenda);
    const label = agenda ? 0 : 92;
    p = Math.floor(((w - label) / COLS) * dpr) / dpr;
    field.style.setProperty('--p', `${p}px`); field.style.setProperty('--label', `${label}px`);
    const most = Math.max(1, ...groups.map((g) => all.filter((s) => s.subject === g.subject.id).reduce((n, s) => n + s.minutes, 0))) / 15;
    field.style.setProperty('--bar', `${Math.ceil(most) * p}px`);

    const byDay = view === 'day';
    if (byDay) strips = rows.map((r) => spot(r.strip)); else bars = groups.map((g) => spot(g.strip));
    const start = (byDay ? strips : bars)[0]?.x ?? 0;
    const marks = byDay ? Array.from({ length: Math.floor((TO - FROM) / 120) + 1 }, (_, i) => [`${(FROM + i * 120) / 60}:00`, i * 8]) : Array.from({ length: Math.floor(most / 4) + 1 }, (_, i) => [i ? `${i} h` : '0', i * 4]);
    axis.replaceChildren(...marks.filter(([, c], i) => c < COLS && !(agenda && byDay && i % 2)).map(([textContent, c]) => { const el = make('span', { textContent }); el.style.left = `${start + c * p}px`; return el; }));
    if (agenda && !byDay) axis.replaceChildren();

    all.forEach((s) => {
      const b = buttonOf(s);
      b.style.left = agenda ? '' : `${((s.from - FROM) / 15) * p}px`; b.style.width = agenda ? '' : `${(s.minutes / 15) * p}px`; b.style.transform = '';
      const subject = subjectOf(s.subject), name = subject.short ?? subject.name;
      set($('.tw__short', b), name.length * 5.9 + 4 > (s.minutes / 15) * p ? subject.code ?? name : name);
    });
    eventEls.forEach(({ e, li }) => { li.style.left = agenda ? '' : `${((e.from - FROM) / 15) * p}px`; li.style.width = agenda ? '' : `${(e.minutes / 15) * p}px`; });

    strips = byDay ? rows.map((r) => spot(r.strip)) : strips; bars = byDay ? bars : groups.map((g) => spot(g.strip));   // again: the axis may have changed height
    return true;
  }
  function canvasSize(h) {
    height = h;
    const W = Math.round(field.clientWidth * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.width = `${field.clientWidth}px`; cv.style.height = `${h}px`; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // where each of a session's squares belongs: down three, then along, as in the sidebar
  function aim(s, lifted) {
    if (view === 'day') {
      const day = lifted?.day ?? s.day, from = lifted?.from ?? s.from, o = strips[day];
      return squares.get(s).map((_, k) => { const n = (from - FROM) / 5 + k; return [o.x + Math.floor(n / 3) * p, o.y + (n % 3) * p]; });
    }
    const g = groups.findIndex((x) => x.subject.id === s.subject), o = bars[g];
    const start = all.filter((x) => x.subject === s.subject).slice(0, all.filter((x) => x.subject === s.subject).indexOf(s)).reduce((n, x) => n + x.minutes / 5, 0);
    return squares.get(s).map((_, k) => [o.x + Math.floor((start + k) / 3) * p, o.y + ((start + k) % 3) * p]);
  }

  let began = 0, until = 0, frame = 0, landed = null;
  const ease = (t) => 1 - (1 - t) ** 3;
  function flow({ jump, ms = 260, stagger = 0, then } = {}) {
    const now = performance.now();
    jump ||= still.matches;
    let order = 0;
    all.forEach((s) => {
      const to = aim(s, drag?.s === s ? drag.to : null);
      squares.get(s).forEach((q, k) => {
        const [x, y] = to[k];
        if (jump || q.x == null) { Object.assign(q, { x, y, tx: x, ty: y, at: 0, ms: 0 }); return; }
        if (q.tx === x && q.ty === y) return;
        Object.assign(q, { fx: q.x, fy: q.y, tx: x, ty: y, at: now + (stagger ? order++ * stagger : k * 12), ms });
        until = Math.max(until, q.at + ms);
      });
    });
    if (then) { landed = then; if (jump) { until = now; } }
    if (jump) spread = spreadTo;
    run();
  }
  function run() { if (!frame) frame = requestAnimationFrame(step); }
  function step(now) {
    frame = 0;
    let busy = now < until;
    squares.forEach((list) => list.forEach((q) => {
      if (!q.ms) return;
      const t = clamp((now - q.at) / q.ms, 0, 1);
      q.x = q.fx + (q.tx - q.fx) * ease(t); q.y = q.fy + (q.ty - q.fy) * ease(t);
      if (t === 1) q.ms = 0;
    }));
    if (spread !== spreadTo) { const by = .06; spread = spreadTo > spread ? Math.min(spreadTo, spread + by) : Math.max(spreadTo, spread - by); busy = true; }
    if (reveal < 1) { reveal = still.matches ? 1 : clamp((now - began) / 620, 0, 1); busy ||= reveal < 1; }
    paint();
    if (busy) run(); else if (landed) { const f = landed; landed = null; f(); }
  }

  const box = (x, y, side, fill, stroke, line = 1) => {
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, side, side); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.strokeRect(x + line / 2, y + line / 2, side - line, side - line); }
  };
  function paint() {
    if (!p || !height) return;
    const side = p - (p < 8 ? 1 : 1.5), today = weekday(), now = nowMinutes();
    ctx.clearRect(0, 0, field.clientWidth, height);

    // the field: gone is pale, ahead is hollow, and the far end comes apart
    if (spread > 0 && strips.length) strips.forEach((o, day) => {
      const busy = events.filter((e) => e.day === day);
      for (let c = 0; c < COLS * reveal; c++) for (let r = 0; r < 3; r++) {
        if (spread < 1 && noise(c, r, day) > spread) continue;
        if (c > COLS - 4 && noise(c, r, day + 9) < (c - COLS + 4) * .24) continue;
        const m = FROM + c * 15 + r * 5, x = o.x + c * p, y = o.y + r * p;
        const gone = day < today || (day === today && m + 5 <= now), here = day === today && m <= now && now < m + 5;
        if (busy.some((e) => m >= e.from && m < e.to)) { box(x, y, side, (c + r) % 2 ? busyColor : busyLight); continue; }   // the calendar's: a check of greys, not blue
        if (sought.free?.(day, m)) box(x, y, side, TONES[7]); else if (here) box(x, y, side, sought.free ? TONES[4] : TONES[7]); else if (gone) box(x, y, side, TONES[2]); else box(x, y, side, null, grid);
      }
    });

    const lit = picked ?? sought.peek ?? sought.found;              // what you point at, then the search
    let second = false, before = null;
    const count = {};
    const order = drag ? [...all.filter((s) => s !== drag.s), drag.s] : all;
    order.forEach((s) => {
      const nth = count[s.subject] = (count[s.subject] ?? -1) + 1;
      second = view === 'day' ? Boolean(before && before.day === s.day && before.to === s.from && !second) : nth % 2 === 1;   // back to back: two blues, to tell them apart
      before = s;
      const late = missed(s);
      squares.get(s).forEach((q, k) => {
        if (reveal < 1 && q.x > strips[0]?.x + COLS * p * reveal) return;
        const m = s.from + k * 5, gone = s.day === today && m + 5 <= now;
        let fill = s.done || gone ? TONES[4] : second ? TONES[5] : TONES[7];
        if (lit) fill = lit(s) ? TONES[7] : TONES[3];
        if (drag?.s === s) fill = ink;
        else if (late && !(lit && lit(s))) { box(q.x, q.y, side, background, TONES[lit ? 4 : 7], 2); return; }
        box(q.x, q.y, side, fill);
      });
    });
    // where the search would put a session, before you say yes
    if (view === 'day' && strips.length) (sought.ghost ?? []).forEach((g) => {
      for (let k = 0; k < g.minutes / 5; k++) { const n = (g.from - FROM) / 5 + k, o = strips[g.day]; box(o.x + Math.floor(n / 3) * p, o.y + (n % 3) * p, side, background, ink, side > 8 ? 3 : 2); }
    });
  }

  function refresh({ jump } = {}) {
    if (page.hidden || !layout()) return;
    if (!field.classList.contains('is-moving')) canvasSize(field.offsetHeight);
    flow({ jump });
    if (!opened) { opened = true; if (!still.matches) { reveal = .001; began = performance.now(); } }
  }

  /* ================================================================ by day, by subject */
  function turn(to, then) {
    if (to === view) { then?.(); return; }
    close(); hush(); drop(false);
    const was = field.offsetHeight;
    view = to;
    $$('[data-view]', page).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === to)));
    field.classList.add('is-moving');                              // the words step out
    daysEl.hidden = to !== 'day'; subjectsEl.hidden = to === 'day';
    layout(); canvasSize(Math.max(was, field.offsetHeight));
    spreadTo = to === 'day' ? 1 : 0;
    flow({ ms: 520, stagger: 2.2, then: () => { field.classList.remove('is-moving'); canvasSize(field.offsetHeight); paint(); then?.(); } });
  }
  $$('[data-view]', page).forEach((b) => b.addEventListener('click', () => turn(b.dataset.view)));

  /* ================================================================ drag a session */
  function grab(e, s, b) {
    dragged = false;
    if (e.button || e.pointerType === 'touch' || agenda || s.done || study.under() === s.id) return;   // on a touch screen the moves are in the card
    const x0 = e.clientX, y0 = e.clientY, box0 = field.getBoundingClientRect();
    const held0 = (x0 - box0.left - strips[s.day].x) / p * 15 + FROM - s.from;   // where on the session you took hold
    const move = (ev) => {
      if (!drag) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return;
        close(); hush(); drag = { s, b, to: { day: s.day, from: s.from }, stop }; dragged = true;
        b.setPointerCapture(e.pointerId); page.classList.add('is-dragging');
      }
      const f = field.getBoundingClientRect(), x = ev.clientX - f.left, y = ev.clientY - f.top;
      const day = strips.reduce((best, o, i) => (Math.abs(y - o.y - p * 1.5) < Math.abs(y - strips[best].y - p * 1.5) ? i : best), 0);
      const from = Math.round(((x - strips[day].x) / p * 15 + FROM - held0) / 5) * 5;
      const to = nearest(s, day, clamp(from, FROM, TO - s.minutes));
      if (to && (to.day !== drag.to.day || to.from !== drag.to.from)) {
        drag.to = to;
        b.style.left = `${((to.from - FROM) / 15) * p}px`; b.style.transform = `translateY(${strips[to.day].y - strips[s.day].y}px)`;
        flow({ ms: 150 });
      }
      say(b, place(drag.to.day, drag.to.from), s.title);
    };
    const end = () => drop(true);
    const cancel = () => drop(false);
    const key = (ev) => { if (ev.key === 'Escape' && drag) { ev.stopPropagation(); drop(false); } };
    function stop() {
      removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', cancel); removeEventListener('keydown', key, true);
    }
    addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', cancel); addEventListener('keydown', key, true);
    pending = stop;
  }
  let pending = null;
  function drop(keep) {
    pending?.(); pending = null;
    if (!drag) return;
    const { s, to } = drag;
    drag = null; page.classList.remove('is-dragging'); hush(); pick(null); look(null);
    setTimeout(() => { dragged = false; }, 0);                     // the click that ends a drag isn't a click
    if (keep && (to.day !== s.day || to.from !== s.from)) shift([s], () => to);
    else refresh();
  }

  /* ================================================================ a session's card */
  function open(s) {
    close(); hush(); held = s;
    const b = buttonOf(s), today = weekday(), state = study.stateOf(s).state;
    const act = (text, run) => { const el = make('button', { type: 'button', textContent: text }); el.addEventListener('click', run); return el; };
    const go = (to) => { close(true); shift([s], () => to); };
    const acts = [];
    if (s.day === today && !s.done) {
      const a = make('a', { href: '#today', textContent: state === 'idle' ? 'Start it in Today' : 'Open it in Today' });
      a.addEventListener('click', () => window.Seven.openTodaySession(s));
      acts.push(a);
    }
    if (s.day <= today && !study.locked(s)) acts.push(act(s.done ? 'Not done yet' : 'Mark as done', () => { close(true); last = null; study.mark(s, !s.done); }));
    pop.replaceChildren(
      make('h3', { textContent: s.title, id: 'tw-pop' }),
      make('p', { className: 'tw__where', textContent: `${s.name}, ${dayName(s.day)} ${dateOf(s.day).getDate()}, ${clock(s.from)} to ${clock(s.to)}` }),
      make('p', { textContent: s.done ? 'You finished this one.' : why(s) }));
    if (!s.done && s.nextStep) {
      pop.append(make('p', { className: 'tw__next-step' }, make('strong', { textContent: 'Next step' }), s.nextStep));
    }
    pop.append(...acts);
    const feedback = study.timeFeedback(s);
    if (feedback) pop.append(feedback.element);
    if (!s.done && study.under() !== s.id) {
      const home = study.moved(s), to = openings(s).filter((o) => !(o.day === s.day && o.from === s.from)).slice(0, 3);
      const back = home && fits(s, home.day, minutes(home.start)) ? { day: home.day, from: minutes(home.start) } : null;
      if (to.length || back) pop.append(make('p', { className: 'tw__cap', textContent: 'Move it to' }), make('div', { className: 'tw__slots' },
        ...to.map((o) => act(place(o.day, o.from), () => go(o))), ...(back && !to.some((o) => o.day === back.day && o.from === back.from) ? [act(`Back to ${place(back.day, back.from)}`, () => go(back))] : [])));
      else pop.append(make('p', { className: 'tw__cap', textContent: 'No free study time left this week.' }));
    }
    if (study.own(s)) pop.append(
      act('Edit session', () => { close(); window.Seven.planner.edit(s); }),
      act('Remove it', () => { close(); drawOut(s); }),
    );
    pop.setAttribute('aria-labelledby', 'tw-pop');
    pop.hidden = false; b.setAttribute('aria-expanded', 'true');
    const f = page.getBoundingClientRect(), r = b.getBoundingClientRect();
    if (getComputedStyle(pop).position === 'fixed') pop.style.transform = '';
    else {
      const below = r.bottom + 6 + pop.offsetHeight <= innerHeight - 8, above = r.top - 6 - pop.offsetHeight >= 110;   // 110: clear of the top bar
      pop.style.transform = `translate(${Math.round(clamp(r.left - f.left, 0, f.width - pop.offsetWidth))}px, ${Math.round((below || !above ? r.bottom + 6 : r.top - 6 - pop.offsetHeight) - f.top)}px)`;
    }
    pick((x) => x === s);
    $('a, button', pop)?.focus({ focusVisible: b.matches(':focus-visible'), preventScroll: true });
  }
  // a session you added can go again
  function drawOut(s) {
    const copy = { subject: s.subject, title: s.title, day: s.day, start: s.start, minutes: s.minutes, nextStep: s.nextStep };
    study.remove(s);
    tell('Session removed', () => study.add(copy), `${s.title} removed`);
  }
  function close(back) {
    if (!held) return;
    const b = buttonOf(held);
    held = null; pop.hidden = true; b.setAttribute('aria-expanded', 'false'); pick(null);
    if (back) b.focus({ focusVisible: false, preventScroll: true });
  }
  document.addEventListener('pointerdown', (e) => { if (held && !pop.contains(e.target) && !buttonOf(held).contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && held) close(true); });
  pop.addEventListener('focusout', (e) => { if (held && e.relatedTarget && !pop.contains(e.relatedTarget) && e.relatedTarget !== buttonOf(held)) close(); });

  /* ================================================================ start */
  document.addEventListener('seven:theme', () => {
    [background, ink, grid, busyColor, busyLight] = palette();
    paint();
  });
  document.addEventListener('seven:pick', (e) => { picked = e.detail; run(); });
  let seen = '';
  document.addEventListener('seven:study', () => {                 // twice a second while a session runs, so only redraw for a change
    const key = JSON.stringify([nowMinutes(), weekday(), study.under(), SevenData.estimateMinutes(), PLAN.upcoming, PLAN.week.events, SevenData.state.weeks[SevenData.monday()]?.moves, ...all.map((s) => [s.id, s.day, s.from, s.title, s.subject, s.minutes, s.done, s.nextStep])]);
    if (key === seen || drag) return;
    seen = key; write(); refresh();
  });
  document.addEventListener('seven:grades', () => {
    ranked.sort(byNeed);
    write();
  });
  document.addEventListener('seven:preferences', writeNote);
  addEventListener('hashchange', () => { close(); drop(false); last = null; writeNote(); });
  let width = 0;
  new ResizeObserver(() => { if (field.clientWidth !== width) { width = field.clientWidth; close(); refresh({ jump: true }); } }).observe(field);
  document.fonts?.ready.then(() => refresh({ jump: true }));
  write(); refresh({ jump: true });

  // what weeksearch.js works with
  window.Seven.week = {
    all, events, windows, ranked, fits, nearest, openings, place, dayName, dateOf, over, missed, shift, undo, tell, drawOut, recommendation,
    canUndo: () => Boolean(last?.back), view: () => view, turn,
    // open a session's card wherever it is, turning back to the days first
    card: (s) => turn('day', () => { if (agenda) buttonOf(s).scrollIntoView({ block: 'center' }); open(s); }),
    seek(next) {
      const was = sought.found;
      sought = next;
      if (was || sought.found) { all.forEach((s) => buttonOf(s).classList.toggle('is-off', Boolean(sought.found && !sought.found(s)))); }
      field.classList.toggle('is-found', Boolean(sought.found));
      rows.forEach((r) => r.li.classList.toggle('is-none', Boolean(sought.found && !sought.free && !all.some((s) => s.day === r.day && sought.found(s)))));
      if (agenda) refresh({ jump: true }); else run();
    },
  };
})();
