/* Dashboard controls for tests, study sessions, the timer, account and search. */
(() => {
  const { $, $$, make, clamp, draw, bitmap, level, glyph, sessions, subjectOf, clock, nowMinutes, wire, say, hush, look, PAGES, narrow } = window.Seven;
  const tb = $('.tb'), status = $('[role="status"]', tb);
  const dateOf = (text) => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => isoDay(new Date());
  const ahead = (text) => Math.round((dateOf(text) - dateOf(today())) / 86400000);
  const short = (d) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
  const long = (d) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  const inDays = (n) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`);
  const upper = (s) => s[0].toUpperCase() + s.slice(1);

  /* ================================================================ what's kept */
  const idOf = (s) => s.id;
  let own, weekKey;
  const made = new Map();
  const original = new Map();
  const tests = SevenData.state.tests;

  function load() {
    const key = SevenData.monday();
    if (key !== weekKey) { settle(); made.clear(); original.clear(); weekKey = key; }
    own = SevenData.state.weeks[key] ?? SevenData.blankWeek();
    if (own.timer && own.timer.day !== today()) {
      const { id, day, since, spent } = own.timer;
      const end = dateOf(day);
      end.setDate(end.getDate() + 1);
      own.rest[id] = spent + (since ? Math.max(0, +end - since) : 0);
      own.timer = null;
      save();
    } else apply();
  }
  function save() {
    SevenData.state.weeks[weekKey] = own;
    apply();
    return SevenData.save();
  }
  function saveTests() {
    apply();
    return SevenData.save();
  }
  function apply() {
    PLAN.upcoming = tests;
    PLAN.tests = upcoming().length;
    own.added.forEach((a) => {
      if (!made.has(a.id)) made.set(a.id, {});
      original.set(a.id, { day: a.day, start: a.start });
      Object.assign(made.get(a.id), a, own.moves[a.id] ?? original.get(a.id), { done: own.done.includes(a.id) });
    });
    const attached = own.added.map((s) => made.get(s.id));
    PLAN.week.sessions.splice(0, PLAN.week.sessions.length, ...attached);
    PLAN.week.events.splice(0, PLAN.week.events.length, ...own.events);
    window.Seven.refresh();
  }

  const upcoming = () => PLAN.upcoming.filter((t) => t.date >= today()).sort((a, b) => `${a.date} ${a.time ?? ''}`.localeCompare(`${b.date} ${b.time ?? ''}`));
  const nameOf = (t) => `${subjectOf(t.subject)?.name ?? ''} ${t.what}`.trim();

  /* ================================================================ things that open under a button */
  const opened = [];
  function popover(button, panel, { before, after, prepare } = {}) {
    const show = (on) => {
      if (on === !panel.hidden) return;
      if (on) { opened.forEach((o) => o.show(false)); hush(); window.Seven.menu(false); before?.(); }
      panel.hidden = !on; button.setAttribute('aria-expanded', String(on));
      if (on) after?.();
    };
    button.addEventListener('click', () => { if (panel.hidden) prepare?.(); show(panel.hidden); });
    document.addEventListener('pointerdown', (e) => { if (!panel.hidden && !panel.contains(e.target) && !button.contains(e.target)) show(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || panel.hidden) return;
      const back = panel.contains(document.activeElement);
      show(false); if (back) button.focus();
    });
    panel.addEventListener('focusout', (e) => { if (e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== button) show(false); });
    const one = { show };
    opened.push(one);
    return one;
  }

  /* ================================================================ the next test: its days left, written in squares */
  const DIGITS = ['####.##.##.####', '..#..#..#..#..#', '###..#####..###', '###..#.##..####', '#.##.####..#..#', '####..###..####', '####..####.####', '###..#..#..#..#', '####.#####.####', '####.####..####'];
  function leaf(el, n) {                                           // a calendar leaf: a solid top row, then the number
    const squares = bitmap(['#######']), text = n > 99 ? '' : String(n), from = text.length === 2 ? 0 : 2;
    [...text].forEach((d, i) => [...DIGITS[d]].forEach((ch, k) => { if (ch === '#') squares.push([from + i * 4 + (k % 3), 2 + Math.floor(k / 3)]); }));
    if (!text) squares.push([1, 4], [3, 4], [5, 4]);
    draw(el, squares);
  }

  const next = $('.tb__next'), list = $('.tb__tests');
  popover(next, list, { before: fillTests });
  function drawNext() {
    const [t] = upcoming(), b = $('b', next), more = $('.tb__two span', next);
    if (!t) { glyph($('.sb__glyph', next), 'tests'); b.textContent = 'No tests coming up'; more.textContent = 'Add one when you get a date'; return; }
    const n = ahead(t.date);
    leaf($('.sb__glyph', next), n);
    b.textContent = nameOf(t);
    more.textContent = `${upper(inDays(n))}, ${short(dateOf(t.date))}`;
  }
  function fillTests() {
    const all = upcoming();
    const rows = all.map((t) => {
      const n = ahead(t.date), g = make('span', { className: 'sb__glyph' });
      leaf(g, n);
      const li = make('li', {}, g, make('span', { className: 'tb__two' },
        make('b', { textContent: nameOf(t) }),
        make('span', { textContent: `${upper(inDays(n))}, ${short(dateOf(t.date))}${t.time ? `, ${t.time.replace(/^0/, '')}` : ''}` })));
      li.addEventListener('pointerenter', () => light(t.date));
      li.addEventListener('pointerleave', () => light());
      const b = make('button', { type: 'button', textContent: 'Remove', ariaLabel: `Remove ${nameOf(t)}` });
      b.addEventListener('click', () => {
        next.focus({ focusVisible: false });
        window.Seven.tests.remove(t); fillTests();
      });
      li.append(b);
      return li;
    });
    const more = make('button', { type: 'button', textContent: 'Add a test' });
    more.addEventListener('click', () => openTest());
    list.replaceChildren(all.length ? make('ul', {}, ...rows) : make('p', { textContent: 'Nothing coming up. Add a test and its day turns blue below.' }), more);
  }

  /* ================================================================ the days ahead, a square each */
  const days = $('.tb__days');
  let fresh = null;
  function drawDays() {
    const width = days.clientWidth;
    if (!width) return;
    const side = parseFloat($('.sb__day').style.getPropertyValue('--day')) / 3;
    const p = narrow.matches ? 12 : clamp(side || 14, 11, 15);     // the same squares as the day beside it
    days.style.setProperty('--p', `${p}px`);
    const all = upcoming(), start = dateOf(today()), squares = [];
    for (let i = 0, x = 0; ; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), monday = i > 0 && d.getDay() === 1, date = isoDay(d);
      x += p + (monday ? 6 : 0);
      if (x > width) break;
      const on = all.filter((t) => t.date === date), el = make(on.length ? 'a' : 'i', { className: monday ? 'is-monday' : '' });
      el.dataset.date = date;
      if (on.length) {
        el.href = '#tests';
        el.setAttribute('aria-label', `${on.map(nameOf).join(', ')}, ${long(d)}`);
        if (date === fresh) el.classList.add('is-new');
      } else el.setAttribute('aria-hidden', 'true');
      squares.push([el, d, x]);
    }
    // it comes apart at the far end, as the sidebar's day does
    [2, 4, 5, 8].forEach((k) => { const el = squares[squares.length - k]?.[0]; if (el?.tagName === 'I') el.classList.add('is-torn'); });
    squares.forEach(([el, d, x], i) => {
      const text = i === 0 ? 'Today' : d.getDate() === 1 && x > 60 && x < width - 24 ? d.toLocaleDateString('en-GB', { month: 'short' }) : '';
      if (text && !el.classList.contains('is-torn')) el.append(make('small', { textContent: text, ariaHidden: 'true' }));
    });
    days.replaceChildren(...squares.map(([el]) => el));
    light();
  }
  // fill the days up to a test: the next one, or the one you point at
  function light(date) {
    const to = date ?? upcoming()[0]?.date;
    days.classList.toggle('is-picking', Boolean(date));
    [...days.children].forEach((el) => {
      el.classList.toggle('is-lit', el.tagName === 'I' && Boolean(to) && el.dataset.date < to);
      el.classList.toggle('is-it', el.dataset.date === date);
    });
  }
  const tell = (el) => {
    const on = upcoming().filter((t) => t.date === el.dataset.date), n = ahead(el.dataset.date), d = dateOf(el.dataset.date);
    if (on.length) light(el.dataset.date); else light();
    say(el, on.length ? on.map(nameOf).join(', ') : long(d), on.length ? `${long(d)}, ${inDays(n)}` : upper(inDays(n)), true);
  };
  days.addEventListener('pointerover', (e) => { const el = e.target.closest('[data-date]'); if (el && e.pointerType === 'mouse') tell(el); });
  days.addEventListener('pointerleave', () => { hush(); light(); });
  days.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) tell(e.target); });
  days.addEventListener('focusout', () => { hush(); light(); });

  /* ================================================================ the session: start it, stop for a moment, tick it off */
  const study = $('.tb__study'), play = $('.tb__play'), finish = $('.tb__finish');
  let undo = null;
  const spent = () => { const t = own.timer; return t ? t.spent + (t.since ? Math.max(0, Date.now() - t.since) : 0) : 0; };
  function current() {
    const under = own.timer && sessions.find((s) => idOf(s) === own.timer.id && !s.done);
    return under ?? sessions.find((s) => !s.done && s.to > nowMinutes());
  }
  function drawStudy() {
    const s = undo ? undo.session : current();
    study.hidden = !s;
    if (!s) return;
    const under = !undo && own.timer?.id === idOf(s), length = s.minutes * 60000;
    const left = Math.max(0, length - (under ? spent() : 0));
    const state = undo ? 'undo' : !under ? 'idle' : !left ? 'up' : own.timer.since ? 'run' : 'pause';
    const secs = Math.ceil(left / 1000), time = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    if (study.dataset.state !== state) {
      study.dataset.state = state;
      study.classList.toggle('is-on', under);
      if (state === 'up') status.textContent = `Time's up for ${s.title}`;
      glyph($('.sb__glyph', play), { idle: 'play', run: 'pause', pause: 'play', up: 'check', undo: 'check' }[state]);
    }
    $('b', play).textContent = s.title;
    $('.tb__two span', play).textContent = { idle: `${s.from <= nowMinutes() ? 'Now' : clock(s.from)}, ${s.minutes} min`, run: `${time} left`, pause: `Paused, ${time} left`, up: "Time's up", undo: 'Done' }[state];
    play.setAttribute('aria-label', { idle: `Start ${s.title}, ${s.minutes} minutes`, run: `Pause ${s.title}`, pause: `Carry on with ${s.title}`, up: `Tick off ${s.title}`, undo: `${s.title}, done` }[state]);
    if (state === 'undo') play.setAttribute('aria-disabled', 'true'); else play.removeAttribute('aria-disabled');
    finish.hidden = state === 'idle';
    finish.textContent = state === 'undo' ? 'Undo' : 'Done';
    const cells = $('.tb__cells', play), n = clamp(Math.ceil(s.minutes / 5), 1, 12), gone = Math.floor(((length - left) / length) * n);
    if (cells.childElementCount !== n) cells.replaceChildren(...Array.from({ length: n }, () => make('i')));
    [...cells.children].forEach((c, i) => { c.classList.toggle('is-gone', under && i < gone); c.classList.toggle('is-now', under && i === gone); });
  }
  // the Today page draws the same session, so it hears about every change
  const redraw = () => { drawStudy(); document.dispatchEvent(new Event('seven:study')); };
  play.addEventListener('click', () => {
    const s = current(), state = study.dataset.state;
    if (state === 'undo' || !s) return;
    if (state === 'up') { tick(s); return; }
    toggle(s);
  });
  // start a session, stop for a moment, or carry on; starting another keeps the time spent on the first
  function toggle(s) {
    const id = idOf(s);
    settle();
    if (own.timer?.id === id) own.timer = own.timer.since ? { ...own.timer, spent: spent(), since: null } : { ...own.timer, since: Date.now(), day: today() };
    else {
      if (own.timer) own.rest[own.timer.id] = spent();
      own.timer = { id, spent: own.rest[id] ?? 0, since: Date.now(), day: today() };
    }
    save();
  }
  // tick a session off from the page, or take the tick back
  function mark(s, on) {
    const id = idOf(s);
    settle();
    own.done = own.done.filter((x) => x !== id);
    if (on) {
      if (own.timer?.id === id) { own.rest[id] = spent(); own.timer = null; }
      own.done.push(id);
    } else if (own.feedback) delete own.feedback[id];
    save(); status.textContent = on ? `${s.title} done` : `${s.title} is back`;
  }
  function timeFeedback(s) {
    if (!s.done || !SevenPlanner.eligible(s)) return null;
    const id = idOf(s), key = weekKey;
    const selected = () => own.feedback?.[id]?.choice;
    const prompt = `Was ${s.minutes} min right for ${s.title}?`;
    const label = make('p', { className: 'st-time__label', textContent: prompt });
    const choices = make('div', { className: 'st-time__choices', role: 'group', ariaLabel: prompt });
    const buttons = new Map([
      ['shorter', 'Shorter'], ['right', 'About right'], ['longer', 'Longer'],
    ].map(([choice, textContent]) => {
      const button = make('button', { type: 'button', textContent });
      button.addEventListener('click', () => {
        if (key !== weekKey || !own.done.includes(id)) return;
        const clear = selected() === choice;
        if (clear) delete own.feedback[id];
        else own.feedback = { ...own.feedback, [id]: { choice, planned: s.minutes } };
        refresh();
        save();
        status.textContent = `${clear ? 'Rating cleared.' : 'Time rated.'} Suggested session length: ${SevenData.estimateMinutes()} minutes.`;
      });
      return [choice, button];
    }));
    function refresh() {
      for (const [choice, button] of buttons) {
        const pressed = String(selected() === choice);
        if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
      }
    }
    choices.append(...buttons.values());
    refresh();
    return { element: make('div', { className: 'st-time' }, label, choices), refresh };
  }
  // give a session another day and start; its time so far goes with it. Without a place, it goes back to where Seven put it
  function move(s, to) {
    const id = idOf(s);
    settle();
    if (own.timer?.id === id) { own.rest[id] = spent(); own.timer = null; }
    if (to) own.moves[id] = { day: to.day, start: to.start.padStart(5, '0') }; else delete own.moves[id];
    save();
  }
  // a session of your own, and taking it away again
  function addSession(a) {
    const id = a.id && !made.has(a.id) ? a.id : SevenData.id();      // Community gives its shared sessions their own id
    settle(); own.added.push({ ...a, id, start: a.start.padStart(5, '0') }); save();
    return made.get(id);
  }
  function updateSession(session, values) {
    const source = own.added.find((entry) => entry.id === session.id);
    if (!source) return false;
    settle();
    const placementChanged = (values.day !== undefined && values.day !== session.day)
      || (values.start !== undefined && values.start !== session.start);
    if (own.timer?.id === source.id && placementChanged) {
      own.rest[source.id] = spent(); own.timer = null;
    }
    Object.assign(source, values);
    if (values.day !== undefined && values.start !== undefined) delete own.moves[source.id];
    save();
    return true;
  }
  function saveNextStep(session, nextStep) {
    const source = own.added.find((entry) => entry.id === session.id);
    if (!source) return Promise.resolve(false);
    source.nextStep = nextStep;
    return save();
  }
  function removeSession(s) {
    const id = idOf(s);
    settle();
    if (own.timer?.id === id) own.timer = null;
    own.added = own.added.filter((a) => a.id !== id); own.done = own.done.filter((x) => x !== id); delete own.moves[id];
    made.delete(id); original.delete(id); delete own.rest[id];
    if (own.feedback) delete own.feedback[id];
    save();
  }
  const settle = () => { if (undo) clearTimeout(undo.wait); undo = null; };
  function stateOf(s) {
    const under = own.timer?.id === idOf(s), used = under ? spent() : own.rest[idOf(s)] ?? 0;
    const left = Math.max(0, s.minutes * 60000 - used);
    return { left, state: s.done ? 'done' : !under && !used ? 'idle' : !left ? 'up' : under && own.timer.since ? 'run' : 'pause' };
  }
  finish.addEventListener('click', () => {
    if (!undo) { const s = current(); if (s) tick(s); return; }
    const { session, timer } = undo;
    clearTimeout(undo.wait); undo = null;
    own.done = own.done.filter((id) => id !== idOf(session));
    if (own.feedback) delete own.feedback[idOf(session)];
    own.timer = timer;                                             // it comes back paused, where it was
    save(); play.focus({ focusVisible: false }); status.textContent = `${session.title} is back`;
  });
  function tick(s) {
    if (own.timer?.id !== idOf(s)) return;
    const timer = { ...own.timer, spent: spent(), since: null };
    own.rest[idOf(s)] = timer.spent;                                // so taking the tick back on the page finds it too
    own.done.push(idOf(s)); own.timer = null;
    undo = { session: s, timer, wait: setTimeout(() => { const held = document.activeElement === finish; undo = null; redraw(); if (held) play.focus({ focusVisible: false }); }, 7000) };
    save(); finish.focus({ focusVisible: false }); status.textContent = `${s.title} done`;
  }
  setInterval(() => { if (own.timer?.since) redraw(); }, 500);
  wire(play, () => look(play), () => look(null));

  /* ================================================================ add a test */
  const plus = $('.tb__plus'), form = $('.tb__add'), wrong = $('.tb__oops', form);
  const submitTest = $('button[type="submit"]', form);
  form.elements.subject.append(make('option', { value: '', textContent: 'Choose one' }), ...PLAN.subjects.map((s) => make('option', { value: s.id, textContent: s.name })));
  const add = popover(plus, form, {
    prepare: () => prepareTest(null),
    before: () => { form.elements.date.min = today(); wrong.hidden = true; },
    after: () => (PLAN.subjects.length ? form.elements.subject : $('.tb__subjects-link', form)).focus({ focusVisible: false }),
  });
  const switchFields = ['subject', 'what', 'date', 'time'].map((name) => form.elements[name]);
  switchFields.forEach((input) => { input.disabled = !PLAN.subjects.length; });
  submitTest.hidden = !PLAN.subjects.length;
  $('.tb__subjects-link', form).hidden = Boolean(PLAN.subjects.length);
  $('.tb__subjects-link', form).addEventListener('click', () => add.show(false));
  let editing = null;
  function prepareTest(test) {
    editing = test;
    form.reset();
    submitTest.textContent = test ? 'Save test' : 'Add test';
    if (test) switchFields.forEach((input) => { input.value = test[input.name] ?? ''; });
  }
  function openTest(test = null) { prepareTest(test); add.show(true); }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { subject, what, date, time } = form.elements, name = what.value.trim();
    if (submitTest.disabled) return;
    if (!subjectOf(subject.value) || !name || !date.value || date.value < today()) {
      wrong.textContent = 'Choose a subject, enter a name, and choose today or a later date.';
      wrong.hidden = false;
      return;
    }
    const test = { id: editing?.id ?? SevenData.id(), subject: subject.value, what: name, date: date.value, time: time.value || undefined };
    const previous = editing;
    if (editing) Object.assign(editing, test);
    else tests.push(test);
    fresh = test.date;
    submitTest.disabled = true;
    add.show(false); form.reset(); editing = null; submitTest.textContent = 'Add test'; plus.focus({ focusVisible: false });
    setTimeout(() => { fresh = null; }, 1200);
    const saved = await saveTests();
    submitTest.disabled = false;
    if (saved) status.textContent = `${nameOf(test)} ${previous ? 'updated' : 'added'}, ${inDays(ahead(test.date))}`;
  });

  /* ================================================================ find */
  const find = $('.tb__find'), field = $('input', find), found = $('#tb-found'), none = $('.tb__none'), seek = $('.tb__seek');
  const mac = /Mac|iP(hone|ad|od)/.test(navigator.platform);
  $('kbd', seek).textContent = mac ? '⌘K' : 'Ctrl K';
  seek.setAttribute('aria-keyshortcuts', mac ? 'Meta+K' : 'Control+K');
  const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  let results = [], at = 0;
  const go = (to) => () => { location.hash = to; $('#main').focus({ preventScroll: true }); };
  const everything = () => [
    ...Object.entries(PAGES).map(([id, name]) => ({ name, kind: 'Page', icon: (el) => glyph(el, id === 'new-grade' ? 'plus' : id), run: go(id) })),
    ...PLAN.subjects.map((s) => ({ name: s.name, kind: s.average == null ? 'No grades yet' : `Average ${s.shown}`, icon: (el, on) => draw(el, level(s.average, on)), run: go(`subject/${s.id}`) })),
    { name: 'Add a test', kind: 'Opens the form', icon: (el) => glyph(el, 'plus'), run: () => openTest() },
    ...sessions.map((s) => ({ name: s.title, also: s.name, kind: `${s.name}, ${clock(s.from)}`, icon: (el) => glyph(el, s.done ? 'check' : 'play'), run: go('today') })),
    ...upcoming().map((t) => ({ name: nameOf(t), also: 'tests', kind: upper(inDays(ahead(t.date))), icon: (el) => leaf(el, ahead(t.date)), run: go('tests') })),
  ];
  function search() {
    const words = plain(field.value).split(/\s+/).filter(Boolean);
    results = everything().filter((r) => words.every((w) => plain(`${r.name} ${r.also ?? ''}`).includes(w)));
    if (words.length) results.sort((a, b) => plain(b.name).startsWith(words[0]) - plain(a.name).startsWith(words[0]));
    found.replaceChildren(...results.map((r, i) => {
      const li = make('li', { id: `tb-r${i}` }, make('span', { className: 'sb__glyph' }), make('span', { textContent: r.name }), make('span', { textContent: r.kind }));
      li.setAttribute('role', 'option');
      li.addEventListener('pointermove', () => { if (at !== i) choose(i); });
      li.addEventListener('click', () => run(i));
      return li;
    }));
    none.hidden = results.length > 0;
    none.textContent = results.length ? '' : `Nothing matches “${field.value.trim()}”. You can find pages, subjects, today's sessions and tests.`;
    choose(0); found.scrollTop = 0;
  }
  function choose(i) {
    at = i;
    [...found.children].forEach((li, k) => { li.setAttribute('aria-selected', String(k === i)); results[k].icon(li.firstElementChild, k === i); });
    if (results[i]) field.setAttribute('aria-activedescendant', `tb-r${i}`); else field.removeAttribute('aria-activedescendant');
  }
  const run = (i) => { const r = results[i]; if (!r) return; find.close(); r.run(); };
  const openFind = () => {
    if ($('dialog[open]')) return;
    opened.forEach((o) => o.show(false)); hush(); window.Seven.menu(false);
    field.value = ''; find.showModal(); search(); field.focus();
  };
  seek.addEventListener('click', openFind);
  $('.tb__shut').addEventListener('click', () => find.close());
  find.addEventListener('click', (e) => { if (e.target === find) find.close(); });
  field.addEventListener('input', search);
  field.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && results.length) { e.preventDefault(); choose((at + step + results.length) % results.length); found.children[at].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { e.preventDefault(); run(at); }
  });
  addEventListener('keydown', (e) => {
    if ((mac ? e.metaKey : e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); if (find.open) find.close(); else openFind(); }
  });

  /* ================================================================ the account */
  const me = $('.tb__me'), panel = $('.tb__account'), out = $('.tb__out'), oops = $('.tb__oops', panel);
  const account = popover(me, panel, { before: () => { oops.hidden = true; points(); } });
  $$('a, .tb__friends', panel).forEach((item) => item.addEventListener('click', () => account.show(false)));
  // a row of seven squares for each subject; with IB grades, six of them make the 42
  function points() {
    const graded = PLAN.subjects.some((s) => s.average != null);
    const grade = pointOf, sum = window.Seven.tally();
    $('.tb__grid', panel).replaceChildren(...PLAN.subjects.flatMap((s) => Array.from({ length: 7 }, (_, k) => {
      const i = make('i'); if (k < grade(s)) i.style.background = `var(--hx-g${grade(s)})`; return i;
    })));
    $('.tb__points', panel).hidden = !PLAN.subjects.length;
    $('.tb__points b', panel).textContent = graded ? sum.text : 'No grades yet';
    $('.tb__points p span', panel).textContent = !graded ? 'Your first grade starts the count' : sum.all ? 'Your averages, rounded to IB grades' : 'The fuller a row, the better it’s going';
  }

  const { email, demo } = SevenData;
  const outLabel = demo ? 'Exit demo' : 'Log out';
  out.addEventListener('click', async () => {
    if (out.getAttribute('aria-disabled') === 'true') return;
    out.setAttribute('aria-disabled', 'true'); out.textContent = demo ? 'Exiting demo…' : 'Logging out'; oops.hidden = true;
    if (!demo && !await SevenData.save()) {
      out.setAttribute('aria-disabled', 'false'); out.textContent = outLabel;
      oops.textContent = 'Save your changes before logging out.'; oops.hidden = false;
      return;
    }
    const ok = await fetch('/api/logout', { method: 'POST', headers: { 'X-Seven-Account': String(SevenData.account) }, signal: AbortSignal.timeout(15000) }).then((r) => r.ok, () => false);
    if (ok) { location.replace(demo ? '/' : 'login.html'); return; }
    out.setAttribute('aria-disabled', 'false'); out.textContent = outLabel;
    oops.textContent = "You're still logged in. We couldn't reach Seven, so try again."; oops.hidden = false;
  });

  const name = demo ? 'Guest' : email.split('@')[0];
  $('.tb__name', me).textContent = name;
  me.setAttribute('aria-label', `Account, ${name}`);
  $('.tb__id b', panel).textContent = name;
  $('.tb__id p span', panel).textContent = demo ? 'Sample workspace' : email;
  window.Seven.avatar(SevenData.account, $('.sb__glyph', me), $('.tb__face', panel));

  /* ================================================================ start */
  let date = today();
  document.addEventListener('seven:tick', () => {
    if (date !== today()) { date = today(); load(); return; }
    drawNext(); drawDays(); redraw();
  });
  window.Seven.calendar = {
    add(event) { own.events.push({ ...event, id: SevenData.id() }); return save(); },
    update(event, values) {
      const current = own.events.find((item) => item.id === event.id);
      if (!current) return false;
      Object.assign(current, values); save(); return true;
    },
    remove(event) { own.events = own.events.filter((item) => item.id !== event.id); return save(); },
  };
  window.Seven.study = { current, toggle, mark, move, timeFeedback, add: addSession, update: updateSession, saveNextStep, remove: removeSession, own: (s) => made.has(idOf(s)), moved: (s) => (own.moves[idOf(s)] ? original.get(idOf(s)) : null), announce: (text) => { status.textContent = text; }, stateOf, under: () => own.timer?.id ?? null, locked: () => false };
  Object.assign(window.Seven, { upcoming, nameOf, ahead, inDays, long });
  window.Seven.tests = {
    light, add: () => openTest(), edit: openTest, own: (t) => tests.includes(t),
    remove: (t) => {
      const index = tests.findIndex((test) => test.id === t.id);
      if (index < 0) return;
      tests.splice(index, 1);
      saveTests().then((saved) => { if (saved) status.textContent = `${nameOf(t)} removed`; });
    },
    put: (t) => {
      const test = { ...t, id: SevenData.id() };
      tests.push(test); fresh = test.date; saveTests();
      setTimeout(() => { fresh = null; }, 1200);
      return test;
    },
  };
  load();
  new ResizeObserver(() => { hush(); drawDays(); }).observe(days);
})();
