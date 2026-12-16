/* Seven's Today: the session to do now with a clock you can read from across the desk, then the whole day.
   The plan is PLAN (sidebar.js). The timer and the ticks belong to topbar.js (Seven.study), so the bar and
   this page always agree; this file only draws them. */
(() => {
  const { $, make, draw, bitmap, level, TONES, sessions, subjectOf, clock, nowMinutes, wire, look, pick, study, upcoming, nameOf, ahead, inDays, long } = window.Seven;
  const page = $('.td');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const upper = (s) => s[0].toUpperCase() + s.slice(1);
  const hours = (m) => [m >= 60 && `${Math.floor(m / 60)} h`, (m % 60 || !m) && `${m % 60} min`].filter(Boolean).join(' ');
  const some = (n) => `${n} ${n === 1 ? 'session' : 'sessions'}`;

  /* ================================================================ why a session is in the plan */
  const testFor = (s) => upcoming().find((t) => t.subject === s.subject && ahead(t.date) <= 14);
  const average = (s) => subjectOf(s.subject)?.average ?? null;
  function reason(s) {
    const t = testFor(s), avg = average(s);
    if (t) return `Your ${nameOf(t)} is ${inDays(ahead(t.date))}.`;
    if (avg == null) return `${s.name} has no grades yet.`;
    const mine = subjectOf(s.subject), lowest = mine.gap > 0 && PLAN.subjects.every((x) => x.gap == null || x.gap <= mine.gap);
    return lowest ? `${s.name} is your subject furthest from ${farFrom(mine)}.` : `${s.name} averages ${mine.shown}.`;
  }
  const brief = (s) => { const t = testFor(s), avg = average(s); return t ? `${upper(t.what)} ${inDays(ahead(t.date))}` : avg == null ? 'No grades yet' : `Average ${subjectOf(s.subject).shown}`; };
  const LIFT = {
    weak: 'This topic is Weak. Finish the session and it moves up to Improving.',
    improving: 'This topic is Improving. Finish the session and it turns Solid.',
    solid: 'This topic is Solid. The session keeps it there.',
  };
  const LIFTED = { weak: 'This topic moved up to Improving.', improving: 'This topic is now Solid.', solid: 'This topic is still Solid.' };

  Object.assign(window.Seven, { hours, some, testFor, why: (s) => [reason(s), LIFT[s.topic]].filter(Boolean).join(' ') });

  /* ================================================================ the clock: 35 squares */
  const face = $('.td__clock');
  const cells = Array.from({ length: 35 }, () => make('i'));
  face.append(...cells);
  const DIGITS = ['####.##.##.####', '..#..#..#..#..#', '###..#####..###', '###..#.##..####', '#.##.####..#..#', '####..###..####', '####..####.####', '###..#..#..#..#', '####.#####.####', '####.####..####'];
  const at = (squares) => new Set(squares.map(([x, y]) => y * 7 + x));
  const CHECK = at(bitmap(['......#', '.....#.', '#...#..', '.#.#...', '..#....']));
  const DOT = at(bitmap(['.......', '..#.#..', '..#.#..', '.......', '.......']));
  function number(n) {
    const text = String(Math.min(99, n)), from = text.length === 2 ? 0 : 2;
    return at([...text].flatMap((d, i) => [...DIGITS[d]].flatMap((ch, k) => (ch === '#' ? [[from + i * 4 + (k % 3), Math.floor(k / 3)]] : []))));
  }
  // solid: a blue field with the shape cut out of it; otherwise the shape is blue and the rest is hollow
  function show(shape, solid, second) {
    face.classList.toggle('is-running', second != null);
    const before = cells.map((c) => c.className), moving = !still.matches && !page.hidden;
    const rest = cells.map((_, i) => i).filter((i) => !shape.has(i));
    const hand = second == null || still.matches ? -1 : rest[second % rest.length];
    cells.forEach((c, i) => {
      const name = shape.has(i) === solid ? 'is-cut' : 'is-on';
      const next = solid ? name : name === 'is-cut' ? 'is-hollow' : name;
      c.classList.toggle('is-second', i === hand);
      if (before[i].replace(' is-second', '') === next) return;
      const old = getComputedStyle(c).backgroundColor;
      c.className = next;
      // a square that changes flicks through a shade or two on the way
      if (moving) c.animate([{ backgroundColor: old }, { backgroundColor: TONES[3 + (i % 3)] }, { backgroundColor: i % 4 ? TONES[2] : 'var(--hx-ink)' }, { backgroundColor: getComputedStyle(c).backgroundColor }]
        .map((k) => ({ ...k, easing: 'steps(1)' })), { duration: 240, delay: ((i * 37) % 35) * 9, fill: 'backwards' });
    });
  }

  /* ================================================================ the session on the sheet */
  const words = $('.td__words'), when = $('.td__when'), title = $('.td__title'), subject = $('.td__subject'), why = $('.td__why');
  const go = $('.td__go'), done = $('.td__done'), left = $('.td__left');
  const resume = $('.td__resume'), nextStep = resume.elements.nextStep, resumeStatus = $('.td__resume-status');
  const finishNote = $('.td__finish-note'), pickup = $('.td__pickup');
  let chosen = null, shown = null, wasDone = false, under = study.under(), leaving = null;
  const feedbackArea = $('.td__feedback');
  let feedbackKey, feedback, completedSession;

  function drawFeedback() {
    const completed = SevenData.state.weeks[SevenData.monday()]?.done ?? [];
    const rateable = sessions.filter((s) => s.done && SevenPlanner.eligible(s));
    const last = completed.findLast((id) => rateable.some((s) => s.id === id));
    const session = rateable.includes(chosen) ? chosen : rateable.find((s) => s.id === last);
    const key = session ? JSON.stringify([session.id, session.title, session.minutes]) : '';
    if (key !== feedbackKey) {
      feedbackKey = key;
      completedSession = session;
      feedback = session ? study.timeFeedback(session) : null;
      feedbackArea.replaceChildren(...(feedback ? [feedback.element] : []));
      feedbackArea.hidden = !feedback;
      finishNote.hidden = !session;
      set($('label', finishNote), session ? `Next step after ${session.title}` : '');
      finishNote.elements.nextStep.value = session?.nextStep ?? '';
      set($('.td__resume-status', finishNote), '');
    }
    feedback?.refresh();
  }

  function drawSheet(opened = false) {
    if (study.under() !== under) { under = study.under(); if (under) chosen = null; }      // started from the bar: follow it
    if (chosen && !sessions.includes(chosen)) chosen = null;                                // moved to another day
    if (leaving && !leaving.session.done) { clearTimeout(leaving.wait); leaving = null; }
    // just ticked off: the tick stays a moment before the next session takes its place
    if (!opened && !leaving && shown && shown.done && !wasDone) {
      leaving = { session: shown, wait: setTimeout(() => { leaving = null; chosen = null; drawSheet(); drawList(); }, 1500) };
    }
    const s = leaving?.session ?? chosen ?? study.current() ?? sessions.find((x) => !x.done) ?? null;
    const resumeHidden = !s || s.done;
    if (s !== shown || resume.hidden !== resumeHidden) {
      nextStep.value = s?.nextStep ?? '';
      set(resumeStatus, '');
    }
    resume.hidden = resumeHidden;
    const previous = !resumeHidden && !s.nextStep ? SevenData.resumeNote(s.subject, s.id) : '';
    pickup.hidden = !previous;
    set(pickup, previous ? `Pick up here: ${previous}` : '');
    shown = s; wasDone = Boolean(s?.done);
    drawFeedback();
    subject.hidden = !s; go.hidden = !s;

    if (!s) {
      const all = sessions.length > 0;
      set(when, all ? `${hours(sessions.reduce((n, x) => n + x.minutes, 0))} of study` : 'No sessions');
      set(title, all ? 'That’s today done' : 'Nothing planned today');
      set(why, all ? 'Every session is ticked off.' : 'Open This week to plan a session, or let Dot fill it for you.');
      done.hidden = true; set(left, '');
      show(DOT, true);
      return;
    }

    const { state, left: ms } = study.stateOf(s), now = nowMinutes();
    const secs = Math.ceil(ms / 1000), time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    set(when, {
      idle: s.to <= now ? `Still to do, was ${clock(s.from)} to ${clock(s.to)}` : s.from <= now ? `Now, until ${clock(s.to)}` : `${s === study.current() ? 'Next' : 'Later'}, ${clock(s.from)} to ${clock(s.to)}`,
      run: 'Under way', pause: 'Paused', up: 'Time’s up', done: 'Done',
    }[state]);
    set(title, s.title);
    const avg = average(s);
    if (subject.dataset.id !== s.subject) { subject.dataset.id = s.subject; draw(subject.firstElementChild, level(avg)); }
    set(subject.lastElementChild, avg == null ? s.name : `${s.name}, average ${subjectOf(s.subject).shown}`);
    set(why, state === 'done' ? LIFTED[s.topic] ?? '' : [reason(s), LIFT[s.topic]].filter(Boolean).join(' '));

    const label = { idle: 'Start', run: 'Pause', pause: 'Carry on', up: 'Done', done: leaving ? 'Done' : 'Not done yet' }[state];
    set(go, label);
    go.setAttribute('aria-label', `${label}: ${s.title}`);
    if (leaving || (state === 'done' && study.locked(s))) go.setAttribute('aria-disabled', 'true'); else go.removeAttribute('aria-disabled');
    done.hidden = !(state === 'run' || state === 'pause');
    done.setAttribute('aria-label', `Done: ${s.title}`);
    set(left, state === 'run' || state === 'pause' ? `${time} left` : state === 'idle' ? `${s.minutes} min` : '');

    if (state === 'done') show(CHECK, false);
    else show(number(Math.ceil(secs / 60)), false, state === 'run' ? s.minutes * 60 - secs : null);
  }

  go.addEventListener('click', () => {
    if (!shown || go.getAttribute('aria-disabled') === 'true') return;
    const { state } = study.stateOf(shown);
    if (state === 'up') study.mark(shown, true);
    else if (state === 'done') study.mark(shown, false);
    else study.toggle(shown);
  });
  done.addEventListener('click', () => { go.focus({ focusVisible: done.matches(':focus-visible') }); study.mark(shown, true); });
  function bindNextStep(form, sessionOf) {
    const input = form.elements.nextStep, status = $('.td__resume-status', form);
    input.addEventListener('input', () => set(status, ''));
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const session = sessionOf(), value = input.value.trim();
      if (!session || form.hidden) return;
      input.value = value;
      set(status, '');
      if (await study.saveNextStep(session, value) && sessionOf() === session && !form.hidden && input.value === value) {
        set(status, value ? 'Next step saved.' : 'Next step cleared.');
      }
    });
  }
  bindNextStep(resume, () => shown);
  bindNextStep(finishNote, () => completedSession);

  function openSession(session) {
    if (leaving) { clearTimeout(leaving.wait); leaving = null; }
    chosen = session;
    drawSheet(true);
    drawList();
  }
  window.Seven.openTodaySession = openSession;

  /* ================================================================ the whole day */
  const RING = bitmap(['#######', '#.....#', '#.....#', '#.....#', '#.....#', '#.....#', '#######']);
  const TICK = at(bitmap(['.......', '.....#.', '....##.', '.#.##..', '.###...', '..#....', '.......']));
  const FULL = Array.from({ length: 49 }, (_, i) => [i % 7, Math.floor(i / 7), TICK.has(i) ? 'var(--hx-on-blue)' : 'var(--hx-blue)']);

  let rows = [], listed = null;
  const row = (s) => {
    const tick = make('button', { type: 'button', className: 'td__tick' }, make('span', { className: 'sb__glyph' }));
    tick.setAttribute('role', 'checkbox');
    tick.setAttribute('aria-label', `${s.title} done`);
    tick.addEventListener('click', () => {
      if (study.locked(s)) return;
      if (!s.done && chosen?.done) chosen = null;
      study.mark(s, !s.done);
    });
    if (study.locked(s)) tick.setAttribute('aria-disabled', 'true');
    const state = make('span', { className: 'td__state' }), because = make('span', { className: 'td__because' });
    const open = make('button', { type: 'button', className: 'td__open' },
      make('span', { className: 'td__time', textContent: clock(s.from) }),
      make('span', { className: 'td__what' }, make('b', { textContent: s.title }), make('span', { textContent: s.name })), because, state);
    open.addEventListener('click', () => {
      openSession(s);
      // on a small screen the sheet may be out of sight above
      if (words.getBoundingClientRect().top < 0) page.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' });
    });
    const li = make('li', { className: 'td__row' }, tick, open);
    wire(open, () => { look(open); pick((x) => x === s); }, () => { look(null); pick(null); });   // picks it out of the sidebar's day
    return { s, li, tick, open, state, because, was: null };
  };
  function listDay() {                                            // again whenever the week moves a session in or out of today
    const key = sessions.map((s) => `${s.id} ${s.from} ${s.title} ${s.subject} ${s.minutes}`).join();
    if (key === listed) return;
    listed = key; rows = sessions.map(row);
    $('.td__list').replaceChildren(...rows.flatMap(({ s, li }, i) => {
      const gap = i ? s.from - sessions[i - 1].to : 0;
      return gap >= 15 ? [make('li', { className: 'td__gap' }, make('span', { textContent: clock(sessions[i - 1].to) }), make('span', { textContent: `${hours(gap)} free` })), li] : [li];
    }));
    $('.td__plan').hidden = !sessions.length;
  }

  function drawList() {
    listDay();
    const now = nowMinutes();
    rows.forEach((r) => {
      const { state, left: ms } = study.stateOf(r.s), mins = Math.ceil(ms / 60000);
      if (r.was !== r.s.done) {
        draw(r.tick.firstElementChild, r.s.done ? FULL : RING);
        r.tick.classList.toggle('is-fresh', r.was === false);
        r.tick.setAttribute('aria-checked', String(Boolean(r.s.done)));
        r.li.classList.toggle('is-done', Boolean(r.s.done));
        r.was = Boolean(r.s.done);
      }
      if (shown === r.s) r.open.setAttribute('aria-current', 'true'); else r.open.removeAttribute('aria-current');
      r.li.classList.toggle('is-under', state === 'run');
      set(r.because, brief(r.s));
      set(r.state, { idle: r.s.to <= now ? 'Still to do' : `${r.s.minutes} min`, run: `${mins} min left`, pause: `${mins} min left`, up: 'Time’s up', done: 'Done' }[state]);
    });
    const open = sessions.filter((s) => !s.done), n = sessions.length - open.length;
    const togo = open.reduce((sum, s) => sum + Math.ceil(study.stateOf(s).left / 60000), 0);
    set($('.td__date'), `${long(new Date())}${!sessions.length ? '' : !open.length ? `, all ${some(n)} done` : `, ${n ? `${n} of ${some(sessions.length)} done` : some(sessions.length)}, ${hours(togo)} to go`}`);
    const day = (new Date().getDay() + 6) % 7, next = PLAN.week.days[day + 1];   // on a Sunday, tomorrow is in a week that isn't here yet
    set($('.td__tomorrow'), next == null ? '' : next ? `Tomorrow: ${some(next)}` : 'Nothing planned tomorrow');
  }

  document.addEventListener('seven:study', () => { drawSheet(); drawList(); });
  drawSheet(); drawList();
})();
