/* Seven's Community: the week wrapped up, the days you kept your plan, and a focus session with a friend.
   The plan is SevenData.state.weeks. This week's sessions go through topbar.js (Seven.study), so every page agrees.
   Study together lives on the server (together-store.mjs) because both friends need to see it. A shared session's
   id in the plan is "tg-" and the server's id, so the two can be matched up again. */
(() => {
  const { $, $$, make, subjectOf, minutes, some, hours, upcoming, ahead } = window.Seven;
  const state = SevenData.state;
  const page = $('.cm');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const MIN = 60_000, EARLY = 10 * MIN, AFTER = 20 * MIN, SHORT = 10 * MIN, LENGTH = 25;
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const pad = (n) => String(n).padStart(2, '0');
  const iso = SevenData.day;
  const after = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const dateOf = (text) => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d); };
  const weekday = (d) => (d.getDay() + 6) % 7;
  const mondayOf = (d) => iso(after(d, -weekday(d)));
  const hm = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  const and = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
  const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const dayName = (d) => {
    const n = Math.round((dateOf(iso(d)) - dateOf(iso(new Date()))) / 86400000);
    return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  };
  const timeOf = (ms) => { const d = new Date(ms); return `${d.getHours()}:${pad(d.getMinutes())}`; };
  const whenOf = (ms) => `${dayName(new Date(ms))} at ${timeOf(ms)}`;

  /* ================================================================ the plan, any week */
  function sessionsOf(key) {
    const w = state.weeks[key];
    if (!w) return [];
    return w.added.map((s) => {
      const running = w.timer?.id === s.id;
      const spent = running ? w.timer.spent + (w.timer.since ? Date.now() - w.timer.since : 0) : w.rest[s.id] ?? 0;
      return { ...s, ...w.moves[s.id], done: w.done.includes(s.id), spent };
    });
  }
  const studiedOf = (s) => (s.done ? s.minutes : Math.min(s.minutes, Math.floor(s.spent / MIN)));
  const startOf = (key, s) => { const d = after(dateOf(key), s.day); d.setHours(...s.start.split(':').map(Number)); return +d; };
  const where = (id) => Object.entries(state.weeks).find(([, w]) => w.added.some((s) => s.id === id));

  // a session on a date; this week's go through the top bar so the timer, Today and This week see them at once
  function put(date, session) {
    const key = mondayOf(date), entry = { ...session, day: weekday(date) };
    if (session.id && where(session.id)) return session.id;
    if (key === SevenData.monday()) return Seven.study.add(entry)?.id;
    const w = state.weeks[key] ??= SevenData.blankWeek();
    const id = session.id ?? SevenData.id();
    w.added.push({ ...entry, id });
    SevenData.save();
    return id;
  }
  function drop(id) {
    const found = where(id);
    if (!found) return;
    const [key, w] = found;
    if (key === SevenData.monday()) {
      const s = PLAN.week.sessions.find((x) => x.id === id);
      if (s) Seven.study.remove(s);
      return;
    }
    w.added = w.added.filter((s) => s.id !== id); w.done = w.done.filter((x) => x !== id);
    delete w.moves[id]; delete w.rest[id];
    SevenData.save();
  }
  function finish(id) {
    const found = where(id);
    if (!found || found[1].done.includes(id)) return;
    const [key, w] = found;
    if (key === SevenData.monday()) {
      const s = PLAN.week.sessions.find((x) => x.id === id);
      if (s) Seven.study.mark(s, true);
      return;
    }
    if (w.timer?.id === id) w.timer = null;
    w.done.push(id);
    SevenData.save();
  }

  // the first free stretch on the quietest day, inside your study hours and clear of everything else
  function freeSlot(from, days, length) {
    const now = new Date();
    let pick = null;
    for (let k = 0; k < days; k++) {
      const date = after(from, k);
      if (iso(date) < iso(now)) continue;
      const wd = weekday(date), key = mondayOf(date), [open, close] = state.availability[wd].map(minutes);
      const taken = [...sessionsOf(key), ...(state.weeks[key]?.events ?? [])].filter((s) => s.day === wd)
        .map((s) => [minutes(s.start), minutes(s.start) + s.minutes]);
      let start = iso(date) === iso(now) ? Math.max(open, Math.ceil((now.getHours() * 60 + now.getMinutes() + 10) / 5) * 5) : open;
      for (let clash; (clash = taken.find(([a, b]) => start < b && a < start + length));) start = Math.ceil((clash[1] + 10) / 5) * 5;
      if (start + length > close) continue;
      if (!pick || taken.length < pick.load) pick = { date, start: hm(start), load: taken.length };
    }
    return pick;
  }

  /* ================================================================ week wrapped */
  let which = null, drawnWrap = '';
  const weekKey = () => (which === 'last' ? iso(after(dateOf(SevenData.monday()), -7)) : SevenData.monday());

  function wrapOf(key) {
    const all = sessionsOf(key), done = all.filter((s) => s.done);
    const subjects = new Map();
    all.forEach((s) => { const m = studiedOf(s); if (m) subjects.set(s.subject, (subjects.get(s.subject) ?? 0) + m); });
    return { all, done, studied: [...subjects.values()].reduce((a, b) => a + b, 0), subjects };
  }
  // one thing to be pleased about, as specific as the week allows
  function winOf({ done, subjects }) {
    const brave = done.find((s) => s.topic === 'weak');
    if (brave) return `You took on ${brave.title}, a topic you’d marked weak.`;
    const shared = done.find((s) => s.id.startsWith('tg-'));
    if (shared) return `You did “${shared.title}”.`;
    const days = DAYS.map((name, d) => [name, done.filter((s) => s.day === d).length]).sort((a, b) => b[1] - a[1]);
    if (days[0][1] >= 2) return `${days[0][0]} was your best day: ${some(days[0][1])}.`;
    const [top] = [...subjects].sort((a, b) => b[1] - a[1]);
    if (top && done.length) return `You gave ${subjectOf(top[0])?.name ?? 'one subject'} the most time: ${hours(top[1])}.`;
    return null;
  }

  function drawWrap(animate) {
    const key = weekKey(), w = wrapOf(key), thisWeek = which !== 'last', today = weekday(new Date());
    const first = dateOf(key), last = after(first, 6);
    const stamp = JSON.stringify([key, w.all.map((s) => [s.id, s.day, s.minutes, s.done, studiedOf(s), s.title])]);
    if (stamp === drawnWrap && !animate) return;
    drawnWrap = stamp;
    $$('.cm__weeks button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.week === (which ?? 'this'))));
    set($('.cm__range'), `${first.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} to ${last.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}`);

    const n = w.done.length, names = [...w.subjects.keys()].map((id) => subjectOf(id)?.name).filter(Boolean);
    set($('.cm__head'), n ? `You finished ${some(n)}.` : w.studied ? `You put in ${hours(w.studied)}.` : thisWeek ? 'Nothing finished yet this week.' : 'A quiet week.');
    set($('.cm__sub'), w.studied ? `${hours(w.studied)} of study on ${and(names)}. ${n} of ${w.all.length} planned ${w.all.length === 1 ? 'session' : 'sessions'} done.`
      : w.all.length ? `${some(w.all.length)} planned. Finish one and it shows up here.` : 'Nothing was planned. You can plan a week in This week.');
    const win = winOf(w);
    $('.cm__win').hidden = !win;
    set($('.cm__win b'), win ?? '');
    const topics = [...new Map(w.done.filter((s) => !s.id.startsWith('tg-')).map((s) => [`${s.subject} ${s.title}`, s])).values()].slice(0, 8);
    $('.cm__topics').replaceChildren(...topics.map((s) => make('li', {}, make('b', { textContent: s.title }), make('span', { textContent: subjectOf(s.subject)?.short ?? '' }))));

    // three squares across a day, like the sidebar: a row is fifteen minutes
    const perDay = DAYS.map((_, d) => w.all.filter((s) => s.day === d).sort((a, b) => minutes(a.start) - minutes(b.start)));
    const squares = perDay.map((list) => list.flatMap((s) => {
      const total = Math.ceil(s.minutes / 5), filled = Math.min(total, Math.floor(studiedOf(s) / 5));
      return Array.from({ length: total }, (_, i) => (i < filled ? 'is-done' : 'is-left'));
    }));
    const rows = Math.min(28, Math.max(8, ...squares.map((list) => Math.ceil(list.length / 3))));
    const field = $('.cm__days');
    field.style.setProperty('--rows', rows);
    field.classList.toggle('is-play', animate && !still.matches);
    let order = 0;
    field.replaceChildren(...squares.map((list, d) => {
      const stack = make('div', { className: 'cm__stack' }, ...list.slice(0, rows * 3).map((kind) => {
        const i = make('i', { className: kind });
        if (kind === 'is-done') i.style.setProperty('--n', order++);
        return i;
      }));
      const day = make('div', { className: `cm__day${thisWeek && d === today ? ' is-today' : ''}${thisWeek && d > today ? ' is-ahead' : ''}` }, stack, make('span', { textContent: DAYS[d][0] }));
      return day;
    }));
    $('.cm__field').setAttribute('aria-label', `${hours(w.studied)} studied`);
  }

  /* ================================================================ one thing to try next week */
  let idea = null, added = null;
  const adjustment = $('.cm__adjust'), adjustmentStatus = $('.cm__adjust-status');
  const saveLength = $('.cm__save-length'), skippedLengths = new Set();
  let lengthIdea;
  const lengthKey = () => `${weekKey()}:${lengthIdea.subject.id}:${lengthIdea.length}`;
  saveLength.addEventListener('click', async () => {
    if (!lengthIdea || adjustment.hidden) return;
    const { subject, length } = lengthIdea;
    skippedLengths.add(lengthKey());
    subject.preferredMinutes = length;
    document.dispatchEvent(new Event('seven:preferences'));
    if (await SevenData.save()) {
      adjustmentStatus.hidden = false;
      set(adjustmentStatus, `New ${subject.name} sessions will default to ${length} minutes. You can change this in Study profile.`);
    }
  });
  $('.cm__skip-length').addEventListener('click', () => {
    if (!lengthIdea || adjustment.hidden) return;
    skippedLengths.add(lengthKey());
    drawIdea();
  });
  function ideaOf() {
    const RANK = { weak: 0, undefined: 1, improving: 2 }, next = iso(after(dateOf(SevenData.monday()), 7));
    const planned = new Set(sessionsOf(next).map((s) => `${s.subject} ${s.title}`));
    let best = null;
    for (const s of PLAN.subjects) {
      const test = upcoming().find((t) => t.subject === s.id), soon = test && ahead(test.date) <= 21 ? 2 : 0;
      const pull = soon + Math.max(0, s.gap ?? 0) / 2;
      for (const [topic, strength] of s.topics ?? []) {
        if (strength === 'solid' || planned.has(`${s.id} ${topic}`)) continue;
        const score = RANK[strength] * 3 - pull;
        if (!best || score < best.score) best = { score, subject: s, topic, strength };
      }
    }
    if (best) return best;
    const s = [...PLAN.subjects].sort(byNeed)[0];
    return s ? { subject: s, topic: `Practise ${s.short || s.name}`, strength: 'subject' } : null;
  }
  function drawIdea() {
    const box = $('.cm__next:not(.cm__adjust)');
    lengthIdea = SevenPlanner.durationSuggestion(state, weekKey());
    adjustment.hidden = !lengthIdea || skippedLengths.has(lengthKey());
    if (!adjustment.hidden) {
      const { subject, count, choice, length } = lengthIdea;
      set($('p', adjustment), `You rated ${count} ${subject.name} sessions as too ${choice === 'shorter' ? 'long' : 'short'}. Try ${length} minutes for future sessions?`);
      set(saveLength, `Use ${length} min for ${subject.name}`);
      box.hidden = true;
      return;
    }
    box.hidden = false;
    if (added) return;
    idea = ideaOf();
    box.hidden = !idea;
    if (!idea) return;
    const { subject, topic, strength } = idea;
    set($('p > span', box), `Want to give it ${subject.preferredMinutes ?? LENGTH} minutes next week?`);
    set($('b', box), strength === 'weak' ? `${topic} is still marked weak.` : strength === 'improving' ? `${topic} is getting there.`
      : strength === 'subject' ? `${subject.name} is the furthest from ${farFrom(subject)}.` : `You haven’t started ${topic} in ${subject.short || subject.name} yet.`);
  }
  const nextWeek = () => after(dateOf(SevenData.monday()), 7);
  const note = $('.cm__note'), RANKED = new Set(['weak', 'improving']);
  $('.cm__add').addEventListener('click', () => {
    if (!idea) return;
    const length = idea.subject.preferredMinutes ?? LENGTH;
    const slot = freeSlot(nextWeek(), 7, length);
    note.hidden = false;
    if (!slot) { set($('span', note), `There’s no free ${length}-minute slot next week. Make room in Settings.`); $('button', note).hidden = true; return; }
    const id = put(slot.date, { subject: idea.subject.id, title: idea.topic, start: slot.start, minutes: length, ...(RANKED.has(idea.strength) ? { topic: idea.strength } : {}) });
    added = { id, at: `${DAYS[weekday(slot.date)]} at ${slot.start.replace(/^0/, '')}` };
    set($('span', note), `Added: ${idea.topic}, ${added.at}.`);
    $('button', note).hidden = false;
    $('.cm__acts').hidden = true;
    $('button', note).focus({ focusVisible: false });
  });
  $('button', note).addEventListener('click', () => {
    if (!added) return;
    drop(added.id);
    added = null; note.hidden = true; $('.cm__acts').hidden = false;
    drawIdea();
    $('.cm__add').focus({ focusVisible: false });
  });
  $('.cm__ask').addEventListener('click', () => {
    if (!idea) return;
    const slot = freeSlot(nextWeek(), 7, LENGTH);
    fill({ subject: idea.subject.id, note: idea.topic, date: slot?.date, time: slot?.start });
  });

  /* ================================================================ the streak */
  // a day counts when you finished a session, or gave one ten minutes; a day with nothing planned is a rest day
  function kindOf(date) {
    const key = mondayOf(date), wd = weekday(date), all = sessionsOf(key), mine = all.filter((s) => s.day === wd);
    if (mine.some((s) => s.done || s.spent >= SHORT)) return 'study';
    if (!mine.length) { const [a, b] = state.availability[wd]; return all.length || a === b ? 'rest' : 'none'; }
    return 'missed';
  }
  function streakOf() {
    const today = new Date(), first = Object.keys(state.weeks).sort()[0];
    let n = kindOf(today) === 'study' ? 1 : 0;
    for (let k = 1; first && k < 400; k++) {
      const d = after(today, -k);
      if (iso(d) < first) break;
      const kind = kindOf(d);
      if (kind === 'study') n++;
      else if (kind !== 'rest') break;
    }
    return n;
  }
  const count = $('[data-count="community"]');
  const SAID = { study: 'studied', rest: 'rest day', missed: 'missed', none: 'nothing planned' };
  let drawnStreak = '';
  function drawStreak() {
    const n = streakOf(), today = new Date();
    const days = Array.from({ length: 14 }, (_, k) => after(today, k - 13)).map((d) => [d, kindOf(d)]);
    const stamp = JSON.stringify([n, iso(today), days.map(([, kind]) => kind)]);
    if (stamp === drawnStreak) return;
    drawnStreak = stamp;
    set($('#cm-streak'), n ? `${n}-day streak` : 'Start a streak today');
    $('.cm__run').replaceChildren(...days.map(([d, kind], k) => {
      const now = k === 13, open = now && kind !== 'study';
      const label = `${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}: ${open ? (kind === 'missed' ? 'still to do' : SAID[kind]) : SAID[kind]}`;
      return make('li', { className: `is-${open && kind === 'missed' ? 'today' : kind}${now ? ' is-now' : ''}` },
        make('i'), make('span', { ariaHidden: 'true', textContent: DAYS[weekday(d)][0] }), make('span', { className: 'cm__sr', textContent: label }));
    }));
    streak = n; badge(); flame(n, days[13][1] === 'study');
  }

  /* the flame in the top bar: lit once today counts, grey until then */
  const fire = $('.tb__flame');
  // o is the edge, m the middle, c the hot core
  const FLAME = ['...o...', '...oo..', '..ooo..', '.oomoo.', '.ommmo.', 'oomcmoo', 'omcccmo', '.omcmo.'];
  $('.tb__fire', fire).innerHTML = `<svg viewBox="0 0 27 31" shape-rendering="crispEdges">${FLAME.flatMap((line, y) => [...line].map((ch, x) =>
    (ch === '.' ? '' : `<rect class="is-${ch}" x="${x * 4}" y="${y * 4}" width="3" height="3" style="--y:${y};--x:${x}"/>`))).join('')}</svg>`;
  let wasLit = null;
  function flame(n, lit) {
    set($('b', fire), String(n));
    const spoken = !n ? (lit ? 'Streak started today' : 'No streak yet. Study today to start one.')
      : lit ? `${n}-day streak. Today counts.` : `${n}-day streak. Study today to keep it going.`;
    set($('.sb__sr', fire), spoken);
    fire.dataset.tip = spoken;
    fire.title = spoken;
    fire.classList.toggle('is-lit', lit);
    if (wasLit === false && lit && !still.matches) {          // it catches as you finish today's first session
      fire.classList.remove('is-catching'); void fire.offsetWidth; fire.classList.add('is-catching');
    }
    wasLit = lit;
  }
  // the sidebar row: the streak, and a blue pip while a friend's invite is waiting
  let streak = 0, news = 0;
  function badge() {
    const spoken = [streak && `${streak}-day streak`, news && `${news} ${news === 1 ? 'invite' : 'invites'} to study together`].filter(Boolean).join(', ');
    count.replaceChildren(...(streak ? [make('span', { ariaHidden: 'true', textContent: String(streak) })] : []), make('span', { className: 'sb__sr', textContent: spoken }));
    const row = count.closest('a');
    row.classList.toggle('has-news', news > 0);
    row.dataset.more = spoken || 'Week wrapped and study together';
  }

  /* ================================================================ study together */
  const status = $('.cm__status'), room = $('.cm__room'), form = $('#cm-form');
  let data = { friends: [], sessions: [] }, skew = 0, loaded = false, busy = false, drawnTogether = '';
  const now = () => Date.now() + skew;                             // the server's clock, so both friends see the same timer
  const endOf = (t) => t.at + t.minutes * MIN;
  const shout = (text, error = false) => { set(status, text); status.classList.toggle('is-error', error); };

  async function call(change, quiet = false) {
    if (SevenData.demo) return null;
    if (busy && change) return null;
    if (change) busy = true;
    const headers = { 'X-Seven-Account': String(SevenData.account) };
    const options = { headers, signal: AbortSignal.timeout(10000) };
    if (change) { headers['Content-Type'] = 'application/json'; Object.assign(options, { method: 'POST', body: JSON.stringify(change) }); }
    const sent = Date.now();
    try {
      const response = await fetch('/api/together', options);
      const body = await response.json().catch(() => ({}));
      if (body.sessions) {
        data = body; loaded = true;
        skew = body.now - (sent + Date.now()) / 2;
        reconcile(); drawTogether();
      }
      if (!response.ok) { shout(body.error || 'Seven couldn’t do that. Try again.', true); return null; }
      if (!quiet) shout('');
      return body;
    } catch {
      if (!quiet || !loaded) shout(change ? 'Couldn’t reach Seven. Check your connection and try again.' : 'Couldn’t load Study together. It’ll try again.', true);
      return null;
    } finally {
      if (change) busy = false;
      schedule();                                                  // how soon to look again depends on what just came back
    }
  }

  // keep the plan in step with the server: a cancelled session leaves it, and one you were in counts as done
  function reconcile() {
    const live = new Map(data.sessions.map((t) => [`tg-${t.id}`, t]));
    for (const [key, w] of Object.entries(state.weeks)) for (const s of [...w.added]) {
      if (!s.id.startsWith('tg-')) continue;
      const t = live.get(s.id), on = t && (t.status === 'accepted' || (t.host && t.status === 'invited'));
      const place = { ...s, ...w.moves[s.id] };
      if (!on && !w.done.includes(s.id) && startOf(key, place) + s.minutes * MIN > now()) drop(s.id);
      else if (t?.status === 'accepted' && t.meIn && endOf(t) <= now()) finish(s.id);
    }
  }

  function plant(t, subject) {
    const d = new Date(t.at), start = d.getHours() * 60 + d.getMinutes();
    if (start + t.minutes > 1440) return;
    put(d, { id: `tg-${t.id}`, subject, title: `Study together with ${t.friend.name}`, start: hm(start), minutes: t.minutes });
  }

  const face = (look, extra = '') => {
    const el = make('span', { className: `cm__face ${extra}` });
    el.innerHTML = SevenLooks.portrait(look || 'classic');
    return el;
  };
  const subjectPicker = (chosen) => make('select', { name: 'subject' }, ...PLAN.subjects.map((s) => make('option', { value: s.id, textContent: s.name, selected: s.id === chosen })));
  // the session on now, or else the one you just finished, for a little while
  function roomOf() {
    const near = data.sessions.filter((t) => t.status === 'accepted' && now() >= t.at - EARLY).sort((a, b) => a.at - b.at);
    return near.find((t) => now() < endOf(t)) ?? near.filter((t) => t.meIn && now() < endOf(t) + AFTER).at(-1);
  }

  function drawTogether() {
    const live = roomOf();
    const invites = data.sessions.filter((t) => !t.host && t.status === 'invited' && endOf(t) > now());
    if (news !== invites.length) { news = invites.length; badge(); }
    const soon = data.sessions.filter((t) => t !== live && endOf(t) > now() && (t.host || t.status === 'accepted'));
    const stamp = JSON.stringify([live?.id, live?.meIn, live?.friendIn, invites, soon, data.friends, PLAN.subjects.length]);
    if (stamp !== drawnTogether) {
      drawnTogether = stamp;
      const held = document.activeElement?.closest?.('.cm__together li')?.dataset.id;
      $('.cm__invites').replaceChildren(...invites.map(inviteRow));
      $('.cm__soon').replaceChildren(...soon.map(soonRow));
      drawRoom(live);
      const friends = data.friends, alone = !friends.length || !PLAN.subjects.length;
      form.hidden = alone;
      $('.cm__lonely').hidden = !alone || !loaded;
      set($('.cm__lonely p'), PLAN.subjects.length ? 'Add a friend first, then you can study together.' : 'Add a subject first, so the session has a place in your plan.');
      set($('.cm__lonely button'), PLAN.subjects.length ? 'Add a friend' : 'Open Settings');
      const pick = form.elements.friend, was = pick.value;
      pick.replaceChildren(...friends.map((f) => make('option', { value: f.id, textContent: f.name })));
      if (friends.some((f) => String(f.id) === was)) pick.value = was;
      if (held) $(`.cm__together li[data-id="${held}"] button`)?.focus({ focusVisible: false });
    }
    tickRoom(live);
  }

  function inviteRow(t) {
    const picker = subjectPicker(PLAN.subjects[0]?.id);
    const yes = make('button', { type: 'button', className: 'cm__yes', textContent: 'Join in' });
    const no = make('button', { type: 'button', textContent: 'Not this time' });
    yes.addEventListener('click', async () => {
      const subject = picker.value;
      const body = await call({ action: 'accept', id: t.id });
      if (!body) return;
      plant(t, subject);
      shout(`You’re in. It’s in your plan for ${whenOf(t.at)}.`);
    });
    no.addEventListener('click', async () => { if (await call({ action: 'decline', id: t.id })) shout(`${t.friend.name} will see you can’t make it.`); });
    const li = make('li', { className: 'cm__invite' }, face(t.friend.look),
      make('div', { className: 'cm__about' }, make('b', { textContent: `${t.friend.name} wants to study together` }),
        make('span', { textContent: `${whenOf(t.at)}, ${t.minutes} minutes. ${t.friend.name} is working on: ${t.note}` })),
      make('label', {}, 'Your subject', picker), make('div', { className: 'cm__two' }, yes, no));
    li.dataset.id = t.id;
    return li;
  }

  function soonRow(t) {
    const name = t.friend.name;
    const said = t.status === 'declined' ? `${name} can’t make it` : t.status === 'invited' ? `Waiting for ${name} to answer` : `${name} is in`;
    const label = t.host ? (t.status === 'declined' ? 'Remove' : 'Cancel') : 'Can’t make it';
    const button = make('button', { type: 'button', textContent: label, ariaLabel: `${label}: ${whenOf(t.at)} with ${name}` });
    button.addEventListener('click', async () => {
      const body = await call({ action: t.host ? 'cancel' : 'decline', id: t.id });
      if (!body) return;
      drop(`tg-${t.id}`);
      shout(t.host && t.status === 'declined' ? 'Removed.' : `Cancelled. ${name} will see it.`);
    });
    const li = make('li', { className: `cm__row is-${t.status}` }, face(t.friend.look),
      make('div', { className: 'cm__about' }, make('b', { textContent: `${whenOf(t.at)} with ${name}` }),
        make('span', { textContent: `${t.minutes} minutes · ${said}${t.host ? ` · You: ${t.note}` : ` · ${name}: ${t.note}`}` })),
      button);
    li.dataset.id = t.id;
    return li;
  }

  /* the room: your Dot and your friend's, and a square for each minute between them */
  function drawRoom(t) {
    room.hidden = !t;
    if (!t) return;
    const me = face(state.profile?.look, 'is-me'), them = face(t.friend.look, 'is-them');
    const join = make('button', { type: 'button', className: 'cm__join', textContent: 'I’m here' });
    join.addEventListener('click', async () => {
      const body = await call({ action: 'join', id: t.id });
      if (body) shout(`You’re in. ${t.friend.name} will see you.`);
    });
    const again = make('button', { type: 'button', className: 'cm__again', textContent: 'Plan the next one' });
    again.addEventListener('click', () => {
      const d = new Date(t.at + 7 * 86400000);
      fill({ friend: t.friend.id, note: t.host ? t.note : '', date: d, time: hm(d.getHours() * 60 + d.getMinutes()), minutes: t.minutes });
    });
    room.replaceChildren(
      make('div', { className: 'cm__pair' },
        make('figure', { className: 'cm__who is-me' }, me, make('figcaption', {}, make('b', { textContent: 'You' }), make('span'))),
        make('div', { className: 'cm__clock' }, make('b'), make('span'), make('div', { className: 'cm__mins', ariaHidden: 'true' }, ...Array.from({ length: t.minutes }, () => make('i')))),
        make('figure', { className: 'cm__who is-them' }, them, make('figcaption', {}, make('b', { textContent: t.friend.name }), make('span')))),
      make('p', { className: 'cm__focus', textContent: t.host ? `You’re working on ${t.note}.` : `${t.friend.name} is working on ${t.note}.` }),
      make('div', { className: 'cm__two' }, join, again));
    room.dataset.id = t.id;
    room.style.setProperty('--cols', t.minutes / 5);
  }

  function tickRoom(t) {
    if (!t || room.hidden) return;
    const left = endOf(t) - now(), began = now() - t.at, ended = left <= 0, waiting = began < 0;
    const clock = $('.cm__clock b', room), under = $('.cm__clock > span', room);
    if (waiting) { set(clock, String(Math.ceil(-began / MIN))); set(under, Math.ceil(-began / MIN) === 1 ? 'minute to go' : 'minutes to go'); }
    else if (!ended) { set(clock, String(Math.ceil(left / MIN))); set(under, Math.ceil(left / MIN) === 1 ? 'minute left' : 'minutes left'); }
    else { set(clock, t.meIn ? 'Done' : 'Over'); set(under, !t.meIn ? 'This one has finished.' : t.friendIn ? `${t.minutes} minutes together. It counts in both your plans.` : `${t.minutes} minutes done. It counts in your plan.`); }
    const gone = ended ? t.minutes : waiting ? 0 : Math.floor(began / MIN);
    [...$('.cm__mins', room).children].forEach((c, i) => { c.classList.toggle('is-gone', i < gone); c.classList.toggle('is-now', !ended && !waiting && i === gone); });
    const both = t.meIn && t.friendIn && !ended;
    for (const [who, here] of [['is-me', t.meIn], ['is-them', t.friendIn]]) {
      const fig = $(`.cm__who.${who}`, room);
      fig.classList.toggle('is-here', Boolean(here));
      fig.classList.toggle('is-looking', Boolean(both));
      set($('figcaption span', fig), here ? 'Here' : ended ? 'Didn’t make it' : 'Not here yet');
    }
    $('.cm__join', room).hidden = Boolean(t.meIn) || ended;
    if (ended && t.meIn) finish(`tg-${t.id}`);
    $('.cm__again', room).hidden = !ended;
  }

  /* ================================================================ asking a friend */
  function days() {
    const today = new Date();
    form.elements.day.replaceChildren(make('option', { value: 'now', textContent: 'Right now' }),
      ...Array.from({ length: 14 }, (_, k) => after(today, k)).map((d) => make('option', { value: iso(d), textContent: dayName(d) })));
  }
  function fill({ friend, subject, note: what, date, time, minutes: length } = {}) {
    days();
    const f = form.elements;
    if (friend != null && [...f.friend.options].some((o) => o.value === String(friend))) f.friend.value = String(friend);
    if (subject) f.subject.value = subject;
    if (what != null) f.note.value = what;
    if (length) f.minutes.value = String(length);
    if (date && [...f.day.options].some((o) => o.value === iso(date))) { f.day.value = iso(date); f.time.value = time; }
    timeShown();
    const target = form.hidden ? $('.cm__lonely button') : f.friend;
    target.closest('section').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  }
  function timeShown() {
    const now = form.elements.day.value === 'now';
    $('.cm__time').hidden = now;
    form.elements.time.disabled = now;
  }
  form.elements.day.addEventListener('change', timeShown);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const f = form.elements, friend = data.friends.find((x) => String(x.id) === f.friend.value), length = Number(f.minutes.value);
    if (!friend) return;
    let at;
    if (f.day.value === 'now') { at = Math.floor(now() / MIN) * MIN; }
    else { const d = dateOf(f.day.value); d.setHours(...f.time.value.split(':').map(Number)); at = +d; }
    const local = new Date(at);
    if (at < now() - 5 * MIN) return shout('That time has already gone. Pick a later one.', true);
    if (local.getHours() * 60 + local.getMinutes() + length > 1440) return shout('Pick a time that ends before midnight.', true);
    const subject = f.subject.value, what = f.note.value.trim();
    const body = await call({ action: 'invite', friend: friend.id, at, minutes: length, note: what });
    if (!body?.made) return;
    const t = body.sessions.find((x) => x.id === body.made);
    if (t) plant(t, subject);
    f.note.value = '';
    shout(`Invite sent to ${friend.name} for ${whenOf(at)}. It’s in your plan.`);
  });
  $('.cm__lonely button').addEventListener('click', () => {
    if (!PLAN.subjects.length) { location.hash = '#settings'; return; }
    $('.tb__friends').click();
  });
  $('#friends-dialog').addEventListener('close', () => { if (!page.hidden) call(null, true); });

  /* ================================================================ when to draw */
  let poll = null;
  function schedule() {
    clearTimeout(poll);
    if (page.hidden || document.hidden) return;
    const close = data.sessions.some((t) => t.status === 'accepted' && now() >= t.at - EARLY - MIN && now() < endOf(t) + MIN);
    poll = setTimeout(() => call(null, true), close ? 4000 : 30000);
  }
  function show(fresh) {
    if (page.hidden) { clearTimeout(poll); return; }
    if (which === null) which = wrapOf(SevenData.monday()).done.length || !wrapOf(iso(after(dateOf(SevenData.monday()), -7))).done.length ? 'this' : 'last';
    drawWrap(fresh); drawIdea(); drawStreak();
    if (fresh) {
      days(); timeShown();
      const slot = freeSlot(new Date(), 7, LENGTH);
      if (slot && !form.elements.time.value) { form.elements.day.value = iso(slot.date); form.elements.time.value = slot.start; timeShown(); }
      form.elements.subject.replaceChildren(...PLAN.subjects.map((s) => make('option', { value: s.id, textContent: s.name })));
      call(null, true);
    }
  }
  $$('.cm__weeks button').forEach((b) => b.addEventListener('click', () => { which = b.dataset.week; drawWrap(true); drawIdea(); }));

  let wasOpen = !page.hidden;
  addEventListener('hashchange', () => { const open = !page.hidden; show(open && !wasOpen); wasOpen = open; });
  document.addEventListener('seven:study', () => { drawStreak(); if (!page.hidden) { drawWrap(false); drawIdea(); } });
  document.addEventListener('seven:preferences', () => { if (!page.hidden) drawIdea(); });
  document.addEventListener('seven:tick', () => { drawStreak(); if (!page.hidden) { drawWrap(false); drawIdea(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !page.hidden) call(null, true); });
  setInterval(() => { if (!page.hidden && !room.hidden) tickRoom(roomOf()); }, 1000);

  // an invite waiting for you shows up as a pip on the sidebar row, even before you open the page
  call(null, true);
  drawStreak();
  show(!page.hidden);
})();
