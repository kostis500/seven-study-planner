/* Seven's Dot page: a chat, under Dot's eyes (dotface.js). Ask in your own words; Dot answers from your real plan, grades and tests, and a change comes as a card
   that does nothing until you press OK.

   answer(text) reads the question with the same words as the week's search
   (Seven.words, weeksearch.js) and returns what Dot says:
     { say, show, card, more, mood }   say is the sentence; show is a list of elements under it; card is a change to approve:
     { title, lines, picture, ok }; more is what you could press next; mood is how Dot takes it: happy, no or puzzled
   smart(text) asks Claude first (POST /api/dot, dot-brain.mjs), with the plan as this page sees it. Claude answers in Dot's
   voice, and for anything about the plan it hands back a command for answer(), so every number and every card still comes
   from here. Without Claude, Dot uses local study guidance and the planner. The last chats are kept in this browser. */
(() => {
  const { estimateMinutes } = SevenData;
  const { $, make, clamp, sessions, weekday, clock, minutes, nowMinutes, subjectOf, hours, some, study, tests, upcoming, nameOf, ahead, inDays, long, week, words, why } = window.Seven;
  const { all, events, ranked } = week;
  const { read, match, gaps, seat, movable, hay, subjectFor, subjectIn, wordsOf, tag, plain } = words;
  const { draw, bitmap, face } = window.Seven;
  const studySkills = window.SevenDotStudy;
  const curriculum = window.SevenDotCurriculum;
  const page = $('.dk'), log = $('.dk__log'), foot = $('.dk__foot'), box = $('.dk__box'), field = $('textarea', box), go = $('.dk__send'), tries = $('.dk__try'), again = $('.dk__new');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const upper = (s) => s[0].toUpperCase() + s.slice(1);
  const and = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
  const one = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  /* ================================================================ how Dot says things */
  const dayWord = (d) => ({ [-1]: 'yesterday', 0: 'today', 1: 'tomorrow' })[d - weekday()] ?? week.dayName(d, 'long');
  const onDay = (d) => (Math.abs(d - weekday()) < 2 ? dayWord(d) : `on ${dayWord(d)}`);
  const at = (o) => `${dayWord(o.day)} at ${clock(o.from)}`;
  const short = (s) => subjectOf(s.subject)?.short ?? s.name;
  const left = (items = all) => items.filter((s) => !s.done && !week.over(s));
  const total = (items) => hours(items.reduce((n, s) => n + s.minutes, 0));
  const gradesOf = (id) => PLAN.grades.all.filter((g) => g.subject === id);
  const testOf = (id) => upcoming().find((t) => t.subject === id);
  const before = (t) => left(all.filter((s) => s.subject === t.subject && s.day - weekday() < ahead(t.date)));

  const cells = (n, name) => { const el = make('div', { className: 'dk__cells', ariaHidden: 'true' }, ...Array.from({ length: n }, (_, i) => make('i', { className: name(i) }))); el.style.setProperty('--n', Math.min(n, 14)); return el; };
  const seven = (average) => cells(7, (i) => (i < Math.round(average) ? 'is-on' : ''));
  const daysTo = (t) => { const n = ahead(t.date), busy = new Set(before(t).map((s) => s.day - weekday())); return n > 41 ? [] : [cells(n + 1, (i) => (i === n ? 'is-test' : busy.has(i) ? 'is-on' : ''))]; };
  const rows = (items) => make('ul', { className: 'dk__list' }, ...items.map(([when, name, more, done]) => make('li', { className: done ? 'is-done' : '' }, make('span', { textContent: when }), make('b', { textContent: name }), make('span', { textContent: more ?? '' }))));
  const listOf = (items) => rows([...items].sort((a, b) => a.day - b.day || a.from - b.from).map((s) => [upper(`${week.dayName(s.day)} ${clock(s.from)}`), s.title, s.subject ? (s.done ? `${short(s)}, done` : short(s)) : 'In your calendar', s.done]));
  const open = (id, textContent) => ({ text: textContent, href: `#${id}` });
  const viewProgram = open('week', 'View your program');

  /* ================================================================ a change: worked out first, done only on OK */
  // where each one would go, one after the other, so two never get the same place
  function plan(list, find) {
    const was = list.map((s) => [s, s.day, s.from, s.to]), out = [];
    list.forEach((s) => { const to = find(s); if (to && (to.day !== s.day || to.from !== s.from)) { out.push({ s, to, was: { day: s.day, from: s.from } }); Object.assign(s, { day: to.day, from: to.from, to: to.from + s.minutes }); } });
    was.forEach(([s, day, from, to]) => Object.assign(s, { day, from, to }));
    return out;
  }
  const room = (late) => plan(late, (s) => week.openings(s)[0]).length > 0;
  const state = () => JSON.stringify([all.map((s) => [s.id, s.day, s.from, s.done]), upcoming().map((t) => [nameOf(t), t.date])]);
  let last = null;                                                 // the last change, and the way back
  function did(text, back) { last = { text, back, then: state() }; return text; }
  function undo() {
    if (!last) return { say: 'There’s nothing to undo.', mood: 'no' };
    const { back, then } = last;
    last = null; tidy();
    if (state() !== then) return { say: 'Your plan has changed since then, so I left it as it is.', mood: 'no' };
    back();
    return { say: 'Done, it’s back how it was.' };
  }
  // the week as a small calendar: what leaves is crossed out, what arrives is blue
  function picture(out, into) {
    const gone = new Set(out.map((o) => o.s)), tag = (s) => subjectOf(s.subject)?.code ?? short(s);
    return make('div', { className: 'dk__week', ariaHidden: 'true' }, ...Array.from({ length: 7 }, (_, d) => make('div', { className: d === weekday() ? 'is-today' : '' }, make('small', { textContent: week.dayName(d) }),
      ...[...all.filter((s) => s.day === d && !gone.has(s)).map((s) => [s.from, tag(s), s.done ? 'is-done' : '']), ...out.filter((o) => o.day === d).map((o) => [o.from, tag(o.s), 'is-out']), ...into.filter((o) => o.day === d).map((o) => [o.from, tag(o.s), 'is-in'])]
        .sort((x, y) => x[0] - y[0]).map(([, textContent, className]) => make('i', { className, textContent })))));
  }
  const send = (s, to) => { const home = study.moved(s); study.move(s, home && home.day === to.day && minutes(home.start) === to.from ? null : { day: to.day, start: clock(to.from) }); };
  function moveCard(moves) {
    return {
      title: moves.length === 1 ? `Move ${moves[0].s.title}` : `Move ${some(moves.length)}`,
      lines: moves.map(({ s, to, was }) => [moves.length === 1 ? s.name : `${s.title}, ${short(s)}`, `${week.dayName(was.day)} ${clock(was.from)} to ${week.dayName(to.day)} ${clock(to.from)}`]),
      picture: picture(moves.map((m) => ({ s: m.s, ...m.was })), moves.map((m) => ({ s: m.s, ...m.to }))),
      ok() {
        const now = plan(moves.map((m) => m.s).filter(movable), (s) => { const { to } = moves.find((m) => m.s === s); return week.fits(s, to.day, to.from) ? to : null; });
        if (now.length < moves.length) return null;                // someone's there now, or it's already begun
        const places = moves.map(({ s }) => [s, study.moved(s) ? { day: s.day, start: s.start } : null]);
        moves.forEach(({ s, to }) => send(s, to));
        return did(moves.length === 1 ? `Moved to ${at(moves[0].to)}` : `${some(moves.length)} moved`, () => places.forEach(([s, p]) => study.move(s, p)));
      },
    };
  }
  const moveReply = (say, list, find, full = 'There’s no free time left for that this week.') => {
    const moves = plan(list, find), missing = list.length - moves.length;
    if (!moves.length) return { say: full, mood: 'no', more: ['When am I free?'] };
    return { say: `${say}${missing ? ` I couldn’t find room for ${missing === 1 ? 'one of them' : `${missing} of them`}.` : ''}`, card: moveCard(moves) };
  };
  function addCard(subject, title, to, length) {
    return {
      title: `Add ${title === 'Extra practice' ? subject.name : title}`, lines: [[upper(at(to)), `${title === 'Extra practice' ? title : subject.name}, ${hours(length)}`]], picture: picture([], [{ s: { subject: subject.id }, ...to }]),
      ok() {
        if (!week.fits({ minutes: length }, to.day, to.from)) return null;
        const s = study.add({ subject: subject.id, title, day: to.day, start: clock(to.from), minutes: length });
        return did(`Added ${onDay(to.day)} at ${clock(to.from)}`, () => study.remove(s));
      },
    };
  }
  const tickReply = (s) => ({ say: 'Nice work! Shall I tick it off?', mood: 'happy', card: { title: s.title, lines: [[s.name, upper(at(s))]], ok() { if (s.done) return null; study.mark(s, true); return did('Ticked off', () => study.mark(s, false)); } } });
  const which = (say, list, reply) => ({ say, more: list.slice(0, 5).map((s) => ({ text: `${s.title}, ${dayWord(s.day)}`, reply: () => reply(s) })) });

  /* ================================================================ reading a date, for tests */
  const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), WEEK = 'mon tue wed thu fri sat sun'.split(' ');
  function dateIn(text) {
    const now = new Date(), day = (n) => isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));
    const real = (d, m) => { for (const y of [now.getFullYear(), now.getFullYear() + 1]) { const x = new Date(y, m, d); if (x.getMonth() !== m || x.getDate() !== d) continue; if (isoDay(x) >= day(0)) return isoDay(x); } return null; };
    const find = (pattern, value) => { const m = text.match(pattern); if (!m) return null; const date = value(m); return date && { date, rest: text.replace(m[0], ' ') }; };
    const month = `(${MONTHS.join('|')})[a-z]*`, name = `(${WEEK.join('|')})(?:s|r|rs|day|sday|nesday|rsday|urday)?`;
    return find(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${month}\\b`), (m) => real(+m[1], MONTHS.indexOf(m[2])))
      ?? find(new RegExp(`\\b${month}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`), (m) => real(+m[2], MONTHS.indexOf(m[1])))
      ?? find(/\b(\d{1,2})[/.-](\d{1,2})(?:[/.-]\d{2,4})?\b/, (m) => real(+m[1], +m[2] - 1))
      ?? find(/\bin (\d{1,3}|a|one|two|three) (day|week)s?\b/, (m) => day((+m[1] || { a: 1, one: 1, two: 2, three: 3 }[m[1]] || 0) * (m[2] === 'week' ? 7 : 1)))
      ?? find(/\btoday\b/, () => day(0)) ?? find(/\btomorrow\b/, () => day(1))
      ?? find(new RegExp(`\\b(next )?${name}\\b`), (m) => { const d = WEEK.indexOf(m[2]) - weekday(); return day(m[1] && d > 0 ? d + 7 : d > 0 ? d : d + 7); })
      ?? find(/\bthe (\d{1,2})(?:st|nd|rd|th)\b/, (m) => { const y = now.getMonth(); return +m[1] >= now.getDate() ? real(+m[1], y) : real(+m[1], (y + 1) % 12); });
  }

  // and a time, once the date is out of the way: "14.12 at 9" is nine o'clock
  function timeIn(text) {
    const m = text.match(/\bat (\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b|\b(\d{1,2}):(\d{2})\b/);
    if (!m) return null;
    const h = +(m[1] ?? m[4]) + (m[3] === 'pm' && +m[1] < 12 ? 12 : 0), min = +(m[2] ?? m[5] ?? 0);
    return h < 24 && min < 60 ? `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}` : null;
  }

  /* ================================================================ what Dot answers */
  let waiting = null;                                              // Dot asked something back: a test without a day, say

  function testReply({ subject, what, date, time }) {
    if (!subject || !date) {
      waiting = { kind: 'test', subject, what, date, time };
      return { say: subject ? `Got it. What day is the ${subject.name} ${what}?` : 'Got it. Which of your subjects is it for?', more: subject ? [] : ranked.map((x) => x.name) };
    }
    const test = { subject: subject.id, what, date, ...(time ? { time } : {}) }, same = upcoming().find((t) => t.subject === test.subject && t.date === date && (t.what === what || t.what === 'test' || what === 'test'));
    if (same) return { say: `That one’s already in: ${nameOf(same)}, ${long(new Date(`${date}T12:00`))}.`, show: daysTo(same), more: [open('tests', 'Open Tests')] };
    const n = before(test).length, ready = `${ahead(date) ? `You have ${n ? some(n) : 'no sessions'} for it this week.` : 'Good luck!'}`;
    return {
      say: `${upper(inDays(ahead(date)))}. ${ready} Shall I add it?`, 
      card: { title: nameOf(test), lines: [[long(new Date(`${date}T12:00`)), time ? `At ${time.replace(/^0/, '')}` : 'No time set']], picture: daysTo(test)[0],
        ok() { if (date < isoDay(new Date())) return null; const saved = tests.put(test); return did('Added to your tests', () => tests.remove(saved)); } },
      more: n || !ahead(date) ? [] : [`Add ${estimateMinutes(subject.id)} min ${subject.short ?? subject.name}`],
    };
  }
  // what to aim for next: your goal if it's still ahead, or else the next step up
  function nextAim(subject) {
    const scale = SevenScales.of(subject), now = subject.mean == null ? -Infinity : scale.round(subject.mean);
    return subject.target > now ? subject.target : scale.aims.find((aim) => aim > now) ?? scale.max;
  }
  const ask = (subject, target) => `What do I need for ${SevenScales.of(subject).a(target)} in ${subject.short}?`;
  const offScale = (subject) => ({ say: `${subject.name} is graded from ${SevenScales.of(subject).range}. Try one of those.`, mood: 'no' });
  function gradeReply(subject, typed, really) {
    const scale = SevenScales.of(subject), grade = scale.read(typed);
    if (grade == null) { waiting = { kind: 'grade', subject, really }; return offScale(subject); }
    const was = gradesOf(subject.id).map((g) => g.grade), next = averageOf([...was, grade]);
    const move = was.length ? `${subject.name} would go from ${subject.shown} to ${scale.mean(next)}` : `${subject.name} would start at ${scale.mean(next)}`;
    const reply = { say: `${move}.${subject.target != null && next >= subject.target ? ' That’s your goal!' : ''}`, show: [seven(scale.sevenths(next))], more: [ask(subject, nextAim(subject))] };
    if (!really) return reply;
    reply.say += ' Shall I record this grade for today?';
    reply.card = { title: `${subject.name}, grade ${scale.show(grade)}`, lines: [['Date', 'Today']],
      ok() {
        const saved = window.Seven.grades.add({ subject: subject.id, what: 'Assessment', date: isoDay(new Date()), grade, topics: [] });
        return did('Added to your grades', () => window.Seven.grades.remove(saved));
      },
    };
    return reply;
  }
  function needReply(subject, typed) {
    const scale = SevenScales.of(subject), target = scale.read(typed);
    if (target == null) return offScale(subject);
    const was = gradesOf(subject.id).map((g) => g.grade), reach = (list) => scale.round(averageOf([...was, ...list])) >= target, a = (grade) => scale.a(grade), start = (text) => upper(text);
    if (subject.mean != null && scale.round(subject.mean) >= target) return { say: `You’re already there. ${subject.name} averages ${subject.shown}${subject.mean < target && subject.shown !== scale.show(target) ? `, which rounds to ${a(target)}` : ''}.`, show: [seven(subject.average)], mood: 'happy' };
    let single = null;
    for (let grade = scale.min; grade <= scale.max + 1e-9 && single == null; grade = Math.round((grade + scale.step) * 100) / 100) if (reach([grade])) single = grade;
    let n = 2; while (single == null && n < 12 && !reach(Array(n).fill(scale.max))) n++;
    const top = scale.id === 'ib' ? 'sevens' : 'top marks', next = scale.aims.find((aim) => subject.mean != null && aim > scale.round(subject.mean) && aim < target);
    return { say: `${subject.name} ${subject.mean == null ? 'has no grades yet' : `averages ${subject.shown}`}. ${single != null ? `${start(a(single))}${single === scale.max ? '' : ' or better'} next time gets you to ${a(target)}.` : `It takes about ${n} ${top} in a row to get to ${a(target)}.${next ? ` Let’s aim for ${a(next)} first.` : ''}`}`,
      show: subject.average == null ? [] : [seven(subject.average)], more: [single != null || !next ? `Add ${estimateMinutes(subject.id)} min ${subject.short}` : ask(subject, next)] };
  }
  function weakReply(subject) {
    const list = all.filter((s) => s.topic === 'weak' && !s.done && (!subject || s.subject === subject.id)), seen = new Set();
    const spots = list.filter((s) => !seen.has(s.title) && seen.add(s.title));
    if (!spots.length) return { say: subject ? `Nothing in ${subject.name} is weak this week.` : 'Nothing weak left this week.', mood: 'happy', more: ['How am I doing?'] };
    return { say: `${one(spots.length, 'weak topic')} left this week${subject ? ` in ${subject.name}` : ''}. I’d start with ${spots[0].title}.`, show: [listOf(spots)], more: [open('week', 'Open this week')] };
  }
  function doingReply(subject) {
    if (!subject) {
      const low = ranked.find((s) => s.average != null), high = [...ranked].reverse().find((s) => s.average != null);
      if (!low) return { say: 'You don’t have any grades yet, so I can’t tell.', mood: 'no' };
      return { say: `${window.Seven.tally().points != null ? `You’re at ${window.Seven.tally().text}. ` : ''}${high === low ? `${low.name} averages ${low.shown}.` : `${high.name} is going best, and ${low.name} needs you most.`}`, show: [rows(ranked.map((s) => [s.short, s.average == null ? 'No grades yet' : s.shown, s.target != null ? `Goal ${SevenScales.of(s).show(s.target)}` : one(gradesOf(s.id).length, 'grade')]))], more: [`Why so much ${low.short}?`, open('grades', 'Open Grades')] };
    }
    const grades = gradesOf(subject.id), g = grades.at(-1);
    if (!g) return { say: `${subject.name} has no grades yet.` };
    return { say: `${subject.name} averages ${subject.shown}${subject.target != null ? `, and your goal is ${SevenScales.of(subject).show(subject.target)}` : ''}. Your last grade was ${SevenScales.of(subject).a(g.grade)}, in ${g.what}.${g.topics?.length ? ` You lost marks on ${and(g.topics)}.` : ''}`, show: [seven(subject.average)], more: [subject.target != null && subject.mean >= subject.target ? 'How am I doing?' : ask(subject, nextAim(subject))] };
  }
  function whyReply(subject) {
    const mine = all.filter((s) => s.subject === subject.id), t = testOf(subject.id), place = ranked.findIndex((s) => s.id === subject.id);
    const soon = t && ahead(t.date) <= 14;
    return { say: `${subject.name} gets ${some(mine.length)} this week. ${subject.average == null ? 'It has no grades yet.' : place === 0 && subject.gap > 0 ? `It averages ${subject.shown}, the furthest from ${farFrom(subject)}, so it needs the most time.` : `It averages ${subject.shown}.`}${soon ? ` ${place === 0 ? 'And your' : 'Your'} ${nameOf(t)} is ${inDays(ahead(t.date))}.` : ''}`, show: subject.average == null ? [] : [seven(subject.average)], more: [`When is ${subject.short} this week?`] };
  }
  function nowReply() {
    const s = week.recommendation(true), late = all.filter(week.missed);
    if (!s) return room(late) ? { say: `Nothing left for today. You still have ${some(late.length)} from earlier, if you feel like it.`, more: ['Fit in what I missed'] } : { say: 'You’re done for today. Go and do something fun.', mood: 'happy', more: weekday() < 6 ? ['What’s on tomorrow?'] : [] };
    const { state: is, left: ms } = study.stateOf(s);
    if (is === 'run') return { say: `You’re in the middle of ${s.title}, ${one(Math.ceil(ms / 60000), 'minute')} left. Keep going!`, more: [open('today', 'Open Today')] };
    const next = s.nextStep || SevenData.resumeNote(s.subject, s.id);
    return { say: `I’d start with ${s.title}, ${hours(s.minutes)}. ${next ? `Pick up here: ${next}` : why(s)}`, more: [begin(s)] };
  }
  const begin = (s) => ({ text: study.stateOf(s).state === 'idle' ? 'Start it now' : 'Carry on', main: true, run() {
    if (!s.done && study.stateOf(s).state !== 'run') study.toggle(s);
    window.Seven.openTodaySession(s);
    location.hash = '#today';
  } });
  const PROGRAM = '(?:calendar|schedule|timetable|(?:study )?program(?:me)?|(?:study )?plan)';
  const PROGRAM_DAY = 'today|tomorrow|yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|weekdays';
  const PROGRAM_ASK = new RegExp(`^(?:please )?(?:(?:(?:can|could) (?:you|i) )?(?:show|view|see|open)(?: me)? (?:my |your |the )?|what(?:s| is)(?: on)? (?:my |your |the )?|my |your |the )(?:${PROGRAM}(?: (?:for |on )?(${PROGRAM_DAY}|this week))?|this week)$|^(?:whats on|what is on|what do i have) (?:on )?(${PROGRAM_DAY}|this week)$|^(?:${PROGRAM}|this week)$`);
  const programRequest = (text) => PROGRAM_ASK.exec(text.replace(/[?.!]+$/, ''));

  function agendaEntry(item, dayName) {
    const subject = item.subject ? subjectOf(item.subject) : null;
    const label = subject?.short ?? subject?.name ?? item.name;
    const [, base, namedDay] = item.title.match(/^(.+?)\s+(?:for|on)\s+(\S+)$/i) ?? [];
    const subjectTitle = (title) => [label, subject?.name].some((name) => name && plain(name) === plain(title))
      || (subject && subjectFor(plain(title))?.id === subject.id);
    const title = subject && namedDay?.toLowerCase() === dayName.toLowerCase() && subjectTitle(base) ? base : item.title;
    const detail = item.subject ? [subjectTitle(title) ? null : label, item.done ? 'Done' : null].filter(Boolean).join(' · ') : 'Busy time';
    return make('li', {},
      make('span', { className: 'dk__agenda-time', textContent: `${clock(item.from)}–${clock(item.to)}` }),
      make('div', {}, make('b', { textContent: title }), ...(detail ? [make('span', { textContent: detail })] : [])),
    );
  }

  function programReply(requestedDays) {
    const days = requestedDays ? [...requestedDays].filter((d) => d >= 0 && d < 7).sort() : [0, 1, 2, 3, 4, 5, 6];
    if (!days.length) return { say: 'That’s outside this week.', more: [viewProgram], mood: 'no' };
    const on = all.filter((s) => days.includes(s.day));
    const items = [...on, ...events.filter((e) => days.includes(e.day))];
    const title = !requestedDays ? 'This week’s program' : days.length === 1 ? `${upper(dayWord(days[0]))}’s program` : 'Your program';
    const groups = days.map((day) => {
      const entries = items.filter((item) => item.day === day).sort((a, b) => a.from - b.from);
      if (!entries.length && !requestedDays) return null;
      const dayName = week.dayName(day, 'long');
      return make('li', { className: 'dk__agenda-day' },
        make('strong', { textContent: dayName }),
        entries.length ? make('ul', {}, ...entries.map((item) => agendaEntry(item, dayName))) : make('p', { textContent: 'Nothing planned' }),
      );
    }).filter(Boolean);
    const agenda = make('div', { className: 'dk__agenda', role: 'group', ariaLabel: title },
      make('header', {}, make('h3', { textContent: title }), make('a', { href: viewProgram.href, textContent: viewProgram.text })),
      groups.length ? make('ul', {}, ...groups) : make('p', { className: 'dk__agenda-empty', textContent: 'Nothing planned' }),
    );
    return {
      say: items.length ? `Here’s what you have ${!requestedDays ? 'this week' : days.length === 1 ? onDay(days[0]) : 'on those days'}.` : 'Your calendar is clear for that period.',
      show: [agenda],
      more: days.length === 1 && days[0] >= weekday() && left(on).length ? [`I’m busy ${onDay(days[0])}`] : [],
    };
  }
  function trackReply() {
    const done = all.filter((s) => s.done), late = all.filter(week.missed), rest = left();
    const fit = room(late);
    return { say: `${done.length} of ${some(all.length)} done this week${rest.length ? `, ${total(rest)} to go` : ''}. ${late.length ? `${late.length === 1 ? 'One slipped' : `${late.length} slipped`}, ${fit ? `but there’s time to fit ${late.length === 1 ? 'it' : 'them'} in` : 'and that’s fine. The week is nearly over'}.` : 'You’re right on track.'}`, show: late.length ? [listOf(late)] : [], mood: late.length ? undefined : 'happy', more: fit ? ['Fit in what I missed'] : rest.length ? ['What should I do now?'] : [] };
  }
  function clearReply(f, say) {
    if (f.at != null) { f.from ??= f.at; f.at = null; }
    const going = match(f).filter((s) => movable(s) && !week.over(s)), days = f.days ?? new Set([going[0]?.day]);
    if (!f.days) going.splice(1);                                  // "skip Physics" is the next one, not all of them
    if (!going.length) return { say: f.days && [...f.days].every((d) => d > 6) ? 'I can only change this week. Next week opens on Monday.' : 'There’s nothing to move, you’re free already. Enjoy!', mood: 'happy' };
    const load = (day) => all.filter((s) => s.day === day).reduce((n, s) => n + s.minutes, 0);
    return moveReply(say ?? `No problem. ${going.length === 1 ? 'I’d move it here' : 'I’d spread them over your other days'}:`, going, (s) => week.openings(s).filter((o) => !days.has(o.day)).sort((a, b) => load(a.day) - load(b.day))[0], 'Your other days this week are full, so I can’t move anything.');
  }
  // planner.js finds the places; nothing goes in until you press OK
  function planReply() {
    if (!PLAN.subjects.length) return { say: 'Add a subject first, then I can plan for it.', more: [open('settings', 'Add a subject')] };
    const work = () => SevenPlanner.plan(SevenData.state, { days: 7 - weekday(), ends: (s) => Boolean(window.SevenCatalog.find(s.name)?.item.exam), need: (s) => (s.gap ?? 1) / 2 }).map(({ session }) => session);
    const list = work();
    if (!list.length) return { say: 'There’s no free study time left this week.', mood: 'no', more: ['When am I free?'] };
    const spot = (s) => ({ s, day: s.day, from: minutes(s.start) });
    const perDay = SevenPlanner.sessionsPerDay(SevenData.state);
    return { say: `I found room for ${some(list.length)}, up to ${perDay} per day with your study program.`, card: { title: 'Plan the rest of this week', lines: list.slice(0, 5).map((s) => [`${subjectOf(s.subject).short}, ${s.title}`, upper(at(spot(s)))]).concat(list.length > 5 ? [['And more', some(list.length - 5)]] : []), picture: picture([], list.map(spot)),
      ok() { const made = work().map((s) => study.add(s)); return made.length ? did(`${some(made.length)} added`, () => made.forEach((s) => study.remove(s))) : null; } } };
  }
  const HELP = ['What should I do now?', 'When am I free?', 'How am I doing?', 'What are my weak topics?'];

  function answer(typed) {
    const raw = plain(tag(typed)).replace(/\s+/g, ' ').trim(), is = (re) => re.test(raw);
    const task = typed.trim().match(/^(?:add (?:a )?(?:task|to-do)|remind me to)\s*[:\-]?\s+(.+)$/i)?.[1]?.trim();
    if (task) {
      if (task.length > 120) return { say: 'Keep the task under 121 characters so it fits in your list.' };
      return { say: 'Shall I put this on your to-do list?', card: { title: task, lines: [['List', 'Today']],
        ok() {
          const saved = window.Seven.tasks.add({ title: task, subject: null, date: null });
          return did('Added to your tasks', () => window.Seven.tasks.remove(saved));
        },
      } };
    }
    // the search wants the verb first; people say "can Friday's Greek move to Sunday"
    const text = raw.replace(/\bput\b(?=.*\b\d+ ?(m|mins?|minutes?|h|hours?)\b)/, 'add').replace(/\b(put .*)\bon\b/, '$1to');      // "put 30 min of Math on Sunday" is a new one
    const doing = text.match(/\b(move|shift|reschedule|put|add|remove|delete|clear|skip|reset)\b/)?.[0];
    const { verb: heard, f, dest } = read(doing ? `${doing} ${text.replace(new RegExp(`\\b${doing}\\b`), ' ')}` : typed);
    const known = (w) => (w.length > 2 || /[\d.]/.test(w) || /^(cs|ai|aa|pe|rs)$/.test(w) || /[^a-z]/.test(w)) && (subjectFor(w) || all.some((s) => hay(s).includes(` ${w}`)));
    const loose = (f?.words ?? []).filter((w) => !known(w));       // words that aren't in the plan don't get in the way
    if (f) f.words = f.words.filter(known);
    const subject = subjectIn([...(f?.words ?? []), ...(dest?.words ?? [])].filter((w) => known(w) || loose.includes(w)));
    let verb = heard;
    const asked = is(/^(when|what|whats|which|how|do i|did i|is there|are there|am i|have i|show)\b/);

    /* Dot asked something back */
    const held = waiting; waiting = null;
    const time = timeIn(dateIn(raw)?.rest ?? raw);
    if (held?.kind === 'test') {
      const d = dateIn(raw);
      if (is(/^(no|nope|nothing|never ?mind|forget it|cancel|stop)\b/)) return { say: 'Okay, forget it.' };
      if (!(subject && d) && ((!held.subject && subject) || (!held.date && d))) return testReply({ ...held, subject: held.subject ?? subject, date: held.date ?? d?.date, time: held.time ?? time });
    }
    if (held?.kind === 'grade' && !is(/\b(got|get|need|scored|received)\b/)) {
      if (held.subject && SevenScales.of(held.subject).read(raw) != null) return gradeReply(held.subject, raw, held.really);
      if (subject && held.grade) return gradeReply(subject, held.grade, held.really);
    }

    /* a person first, a planner second */
    if (is(/\b(kill myself|suicid\w*|want to die|wanna die|hurt(ing)? myself|self ?harm|end my life)\b/)) return { say: 'I’m really glad you said it. I’m only a study planner, so please tell someone you trust right now. If you’re in danger, call 112, or your local emergency number. Your plan can wait.' };
    if (is(/^(hi|hey|hello|yo|hiya|sup|good (morning|afternoon|evening))\b.{0,12}$/)) return { say: 'Hi! What do you need?', mood: 'happy', more: HELP.slice(0, 3) };
    if (is(/^(thanks|thank you|thx|ty|cheers|great|nice|cool|perfect|awesome|love it)\b.{0,16}$/)) return { say: 'Any time.', mood: 'happy' };
    // a yes or a no answers the card Dot just asked about, the same as pressing its button
    if (is(/^(ok|okay|yes|yep|yeah|sure|do it|go ahead|yes please|please|no|nope|no thanks|cancel|dont|leave it)[.!]*$/)) {
      const open = $('.dk__card:not(.is-ok):not(.is-old)', log), yes = !is(/^(no|nope|no thanks|cancel|dont|leave it)\b/);
      if (!open) return { say: 'Okay!' };
      $(yes ? '.dk__acts .is-main' : '.dk__acts button:not(.is-main)', open).click();
      return yes && open.classList.contains('is-ok') ? { say: 'Done.', mood: 'happy' } : yes ? { say: 'That one doesn’t fit any more.' } : { say: 'Okay, I left it as it was.' };
    }
    if (is(/\b(who are you|what are you|what can (you|u) do|help|how do (you|u) work)\b/) && !subject) return { say: 'I’m Dot. I can help you choose how to study, find time for it, and keep track of sessions, tests and grades.', mood: 'happy', more: [studySkills.guide, ...HELP] };
    if (is(/\b(dont|do not|never)\b/) && verb) return { say: 'Okay, I’ll leave it as it is.' };
    if (is(/\bundo\b/)) return undo();
    const program = programRequest(raw);
    if (program) {
      const scope = program[1] ?? program[2];
      return programReply(scope && scope !== 'this week' ? read(scope).f.days : null);
    }

    /* tests */
    const exam = raw.match(/\b(paper [1-3]|tests?|exams?|quiz(?:zes)?|mocks?|oral)\b/)?.[1];
    if (exam) {
      const d = dateIn(raw), what = exam.startsWith('paper') ? upper(exam) : exam.replace(/zes$/, '').replace(/s$/, '');
      const firm = !exam.startsWith('paper') || is(/\b(i have|ive got|got|theres)\b/) || Boolean(d && subject && !/^(move|clear)$/.test(verb) && !match(f).length);
      if (firm && /^(move|remove|clear|reset)$/.test(verb)) return { say: 'Open Tests to change the date or remove the test.', mood: 'no', more: [open('tests', 'Open Tests')] };
      if (firm && !asked && (d || is(/\b(i have|ive got|got|add|new|theres|have)\b/)) && !is(/\b(ready|prepared|how|when)\b/)) return testReply({ subject, what, date: d?.date, time: d ? time : null });
    }
    const ready = is(/\b(ready|prepared)\b/);
    if (ready || (exam && !verb && (asked || !exam.startsWith('paper'))) || is(/\bnext (test|exam)\b/)) {
      const d = dateIn(raw), list = upcoming().filter((t) => (!subject || t.subject === subject.id) && (!d || t.date === d.date)), t = list[0];
      if (!t) return { say: `No ${subject ? `${subject.name} ` : ''}test ${d ? 'that day' : 'coming up'}.`, more: [open('tests', 'Open Tests')] };
      if (!subject && !ready && !d && !is(/\bnext\b/) && list.length > 1) return { say: `${one(list.length, 'test')} coming up. First is ${nameOf(t)}, ${inDays(ahead(t.date))}.`, show: [rows(list.map((x) => [upper(inDays(ahead(x.date))), nameOf(x), long(new Date(`${x.date}T12:00`))]))], more: [`Am I ready for ${subjectOf(t.subject).short}?`] };
      const mine = before(t), weak = mine.find((s) => s.topic === 'weak'), marks = gradesOf(t.subject).at(-1)?.topics ?? [];
      const check = weak?.title ?? marks.at(0), practice = check ? `Try a fresh question on ${check} without notes first.` : 'Try a few fresh questions without notes to see what you can do on your own.';
      return {
        say: `Your ${nameOf(t)} is ${inDays(ahead(t.date))}. ${mine.length ? `You have ${some(mine.length)} on earlier days this week, ${total(mine)}.` : 'There are no sessions on earlier days this week.'}${ready ? ` ${practice}` : ''}`,
        show: daysTo(t),
        more: [...(ready ? [studySkills.tap(`Quiz me on ${check ?? subjectOf(t.subject).name}`)] : []), viewProgram, `Add ${estimateMinutes(t.subject)} min ${subjectOf(t.subject).short}`, open('tests', 'Open Tests')],
      };
    }

    /* grades */
    // "a 7", "1400", "17.5", "85%", or a letter where a grade would stand; each subject reads it on its own scale
    const UNIT = '(?![\\d:])(?![.,]\\d)(?!\\s*(?:m|min|mins|minutes?|h|hrs?|hours?|days?|weeks?|sessions?|tests?|am|pm)\\b)', LETTER = '[a-f][*+-]?(?=\\s+(?:in|on|for|from)\\b|\\s*[.,!?]|\\s*$)';
    const grade = (before) => raw.match(new RegExp(`\\b(?:${before})\\s+(?:an?\\s+)?(\\d+(?:[.,]\\d+)?%?${UNIT}|${LETTER})`))?.[1];
    const need = is(/\b(need|takes?)\b/), aim = need && grade('for|get|reach|to|an?'), got = !need && grade('got|get|getting|scored|received');
    if (aim && (subject || is(/\b(average|grade|get|reach|for)\b/))) return subject ? needReply(subject, aim) : { say: 'In which subject?', more: ranked.filter((s) => SevenScales.of(s).read(aim) != null).map((s) => ask(s, SevenScales.of(s).read(aim))) };
    // "what do I need on the SAT": the goal you set says what for; without one, offer the usual aims
    if (need && !aim && subject && is(/\b(what|how much|how many)\b/)) {
      const scale = SevenScales.of(subject);
      if (subject.target != null) return needReply(subject, scale.show(subject.target));
      return { say: `What are you aiming for in ${subject.name}? You can set a goal in Settings too.`, more: scale.aims.filter((x) => subject.mean == null || x > scale.round(subject.mean)).slice(-3).map((x) => ask(subject, x)) };
    }
    if (got) {
      const really = !is(/\b(if|would|what)\b/);
      if (subject) return gradeReply(subject, got, really);
      waiting = { kind: 'grade', grade: got, really };
      const could = ranked.filter((s) => SevenScales.of(s).read(got) != null);
      return { say: 'In which subject?', more: (could.length ? could : ranked).map((s) => s.name) };
    }
    if (is(/\bwhy\b/) && subject) return whyReply(subject);
    if (is(/\b(weak\w*|worst|revise|struggl\w*|bad at|lost marks|focus on|work on|improve)\b/) && !verb) return is(/\b(worst|bad at)\b/) && !subject ? doingReply() : weakReply(subject);
    if (is(/\b(how am i doing|hows it going|grades?|average|points?|score)\b/) || (subject && is(/\bhow(s| is| am i)\b/))) return doingReply(subject);
    if (is(/\b(behind|on track|progress|how (much|many).*(done|left|to go)|hows my week|how is my week)\b/)) return trackReply();

    /* the whole week at once */
    if (is(/\b(plan|fill|make|build|organi[sz]e)\b.*\b(my|the|this|a)\b.*\b(week|schedule|timetable|study plan)\b/) && !asked) return planReply();

    /* days that don't go to plan */
    if (is(/\b(stress\w*|overwhelm\w*|anxious|panic\w*|too much|burn(t|ed)? out|cant do (this|it))\b/)) {
      const s = study.current();
      return { say: s ? `That’s okay, let’s make it smaller. Just ${s.title}, ${hours(s.minutes)}. Everything after that can move.` : 'That’s okay. There’s nothing left for today, so take the evening off.', more: s ? [begin(s), 'Can I skip today?'] : [] };
    }
    const tired = is(/\b(tired|exhausted|sleepy|sick|ill|not feeling|headache)\b/);
    if (tired || (is(/\b(cant|cannot|can not|wont|away|busy|party|trip|match|wedding|birthday|going out|day off|skip|take off)\b/) && f?.days && verb !== 'move')) {
      if (tired && !f.days) f.days = new Set([weekday()]);
      f.words = verb === 'clear' ? f.words : subject ? f.words : []; f.states.clear();
      return clearReply(f, tired ? 'Then rest. Your sessions can wait, I’d put them here:' : undefined);
    }
    if (is(/\bnext week\b/)) return { say: 'I can only see this week. Next week opens on Monday.', mood: 'no' };

    /* what's next, and the day */
    if (is(/\bwhen\b.*\b(finish|done|finished|end)\b/) && !subject) { const s = left(sessions).at(-1); return s ? { say: `At ${clock(s.to)}, after ${some(left(sessions).length)}.`, more: ['What should I do now?'] } : { say: 'You’re finished already. Enjoy your evening!', mood: 'happy' }; }
    if (is(/\b(do now|what now|whats next|what next|next up|start with|where do i start|what do i do|what should i (do|study)|right now)\b/) && !subject && (!f?.days || f.days.has(weekday()))) return nowReply();
    if (f?.minutes && is(/\b(only|just|have|got)\b/) && !/add|free|fill|move/.test(verb)) { const s = study.current(); return s ? { say: `${upper(hours(f.minutes))} is enough ${f.minutes >= s.minutes ? 'for' : 'to get going with'} ${s.title}.${f.minutes < s.minutes ? ' Pause it when you have to go, I’ll keep your time.' : ''}`, more: [begin(s)] } : nowReply(); }
    if (verb === 'add' && is(/\b(whats|what|show|see|my)\b.*\bplan\b/)) verb = null;

    /* changing the plan */
    if (verb === 'free' || is(/\bwhen can i\b/)) {
      const free = gaps(f).filter((g) => g.to - g.from >= 20);
      if (!free.length) return { say: `There’s no free study time ${f.days || f.at != null || f.from != null || f.to != null ? 'then' : 'left this week'}.`, mood: 'no', more: [viewProgram] };
      return { say: `${hours(free.reduce((n, g) => n + g.to - g.from, 0))} of study time is still free${f.days ? '' : ' this week'}. The longest is ${at([...free].sort((a, b) => b.to - b.from - a.to + a.from)[0])}.`, show: [rows(free.map((g) => [upper(dayWord(g.day)), `${clock(g.from)} to ${clock(g.to)}`, hours(g.to - g.from)]))], more: [viewProgram, ranked.length ? `Add ${estimateMinutes(ranked[0].id)} min ${ranked[0].short}` : open('settings', 'Add a subject')] };
    }
    if (verb === 'clear') return clearReply(f);
    if (verb === 'fit' || (f?.states.has('missed') && !verb) || is(/\bcatch up\b/)) {
      const late = all.filter(week.missed);
      return late.length ? moveReply(`You missed ${some(late.length)}. ${late.length === 1 ? 'It fits' : 'They fit'} here:`, late, (s) => week.openings(s)[0]) : { say: 'You haven’t missed anything. Nice.', mood: 'happy', more: ['What should I do now?'] };
    }
    if (verb === 'reset') {
      const away = all.filter((s) => study.moved(s) && movable(s));
      const home = away.length ? plan(away, (s) => { const h = study.moved(s), to = { day: h.day, from: minutes(h.start) }; return week.fits(s, to.day, to.from) ? to : null; }) : [];
      return home.length ? { say: 'I’d put these back where they started:', card: moveCard(home) } : { say: away.length ? 'Their old times have gone, so they’re better where they are.' : 'You haven’t moved anything this week.', mood: 'no' };
    }
    if (verb === 'add' || verb === 'fill') {
      if (!subject) return { say: 'Sure. Which subject?', more: ranked.map((s) => `Add ${f.minutes ?? estimateMinutes(s.id)} min ${s.short}${f.days ? ` ${[...f.days].filter((d) => d < 7).map((d) => week.dayName(d, 'long')).join(' ')}` : ''}`) };
      const length = clamp(f.minutes ?? estimateMinutes(subject.id), 10, 120), spare = new Set('some more extra another practice revision bit little thing slot block give put'.split(' '));
      const own = ` ${wordsOf(subject).join(' ')}`, name = [...f.words, ...loose].filter((w) => !own.includes(` ${w}`) && !spare.has(w)), kept = typed.split(/\s+/).map((w) => w.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '')).filter((w) => name.includes(plain(w))).join(' ');
      const title = kept && name.length < 5 ? upper(kept).slice(0, 60) : 'Extra practice', to = seat({ subject: subject.id, minutes: length, day: -1, from: 0, to: 0 }, f);
      return to ? { say: `${hours(length)} of ${subject.name} fits ${onDay(to.day)} at ${clock(to.from)}.`, card: addCard(subject, title, to, length) } : { say: `There’s no room for ${hours(length)} ${f.days ? 'then' : 'this week'}.`, mood: 'no', more: ['When am I free?'] };
    }
    if (verb === 'move') {
      let going = match(f).filter(movable);
      if (!f.any && !f.words.length) return which('Sure. Which one?', left().filter(movable), (s) => moveOne(s, dest));
      if (!going.length) return { say: 'I can’t find a session like that to move. It may be done already.', mood: 'no', more: ['What’s on tomorrow?'] };
      if (going.length > 1 && !is(/\b(all|every\w*|both|them|sessions)\b/)) return which('Which one do you mean?', going, (s) => moveOne(s, dest));
      if (going.length === 1) return moveOne(going[0], dest);
      return moveReply('They’d go here:', going, (s) => (dest?.any ? seat(s, dest) : week.openings(s).find((o) => o.day !== s.day)));
    }
    if (verb === 'start') {
      const can = (f.words.length ? match(f) : [study.current()]).filter((s) => s && !s.done && s.day === weekday());
      return can.length ? { say: `Ready when you are: ${can[0].title}, ${hours(can[0].minutes)}.`, more: [begin(can[0])] } : { say: 'That one isn’t on today. I can move it here if you like.', mood: 'no', more: subject ? [`Move ${subject.short} to today`] : [] };
    }
    if (verb === 'tick' || is(/\b(i|ive|just|im)\b.*\b(finished|did|completed|done)\b/)) {
      f.states.clear();
      const can = (f.words.length ? match({ ...f, days: f.days }) : sessions).filter((s) => !s.done && s.day <= weekday());
      return !can.length ? { say: 'I can’t find one like that waiting to be done.', mood: 'no' } : can.length > 1 ? which('Nice! Which one?', can, tickReply) : tickReply(can[0]);
    }
    if (verb === 'remove') {
      const can = match(f).filter(study.own);
      if (!can.length) return { say: 'I can only remove sessions you added yourself. I can move the others out of the way, though.', mood: 'no' };
      const gone = (s) => ({ say: 'I’d take this one out:', card: { title: `Remove ${s.title}`, lines: [[s.name, upper(at(s))]], picture: picture([{ s, day: s.day, from: s.from }], []), ok() { const copy = { subject: s.subject, title: s.title, day: s.day, start: s.start, minutes: s.minutes }; study.remove(s); return did('Removed', () => study.add(copy)); } } });
      return can.length > 1 ? which('Which one?', can, gone) : gone(can[0]);
    }

    /* just looking */
    if (is(/\b(explain|teach|solve|homework|essay|translate|write me|answer this)\b/)) return { say: `I can’t help with the work itself yet, only with when to do it.${subject ? ` I can find you time for ${subject.name}.` : ''}`, mood: 'no', more: subject ? [`Add ${estimateMinutes(subject.id)} min ${subject.short}`] : HELP.slice(0, 2) };
    if (f?.days && !f.words.length) return programReply(f.days);
    if (f?.words.length || f?.states.size || f?.topic || f?.from != null) {
      const hits = match(f);
      if (hits.length) return { say: `${hits.length === 1 ? `That’s ${at(hits[0])}.` : `${some(hits.length)}${f.days ? ' on those days' : ' this week'}${left(hits).length ? `. The next is ${at(left(hits)[0])}` : ', all behind you'}.`}`, show: [listOf(hits)], more: subject ? [`How am I doing in ${subject.short}?`] : [] };
      if (subject) return { say: `No ${subject.name} like that this week.`, more: [`Add ${estimateMinutes(subject.id)} min ${subject.short}`] };
    }
    if (is(/\b(week|plan|schedule)\b/)) return trackReply();
    return { say: 'I didn’t get that one. I’m good with your plan, grades and tests, so try something like this:', mood: 'puzzled', more: HELP };
  }
  /* ================================================================ Claude, through the server */
  let brain = !SevenData.demo;                                     // off for the visit once the server says there's no Claude
  // what stays here: an answer to Dot's own question, yes or no to a card, undo, and anyone who isn't okay
  const CONFIRM = /^(ok|okay|yes|yep|yeah|sure|do it|go ahead|yes please|please|no|nope|no thanks|cancel|dont|leave it)[.!]*$/;
  const LOCAL = /^(?:please )?undo(?: (?:that|it|(?:my |the )?last change))?[.!]*$|\b(kill myself|suicid\w*|want to die|wanna die|hurt(ing)? myself|self ?harm|end my life)\b/;
  const courseSubjects = () => SevenData.state.subjects.map((subject) => ({
    name: subject.name, curriculum: curriculum.courseOf(subject, SevenData.state.profile),
  }));
  const courses = {
    text: 'Practice by course',
    reply() {
      const saved = courseSubjects();
      const choices = saved.length ? saved : window.SevenCatalog.paths;
      return {
        say: saved.length ? 'Which course are you working on?' : 'What are you studying for?',
        more: choices.map(({ name, curriculum: course }) => ({
          text: name, ask: `${course ? 'Study breakdown for' : 'Help me study for'} ${name}`,
        })),
      };
    },
  };
  function subjectBreakdown(profile, target) {
    const greek = /^[\p{Script=Greek}]/u.test(profile.focus);
    const labels = greek ? ['Τι να μελετήσεις', 'Εξάσκηση', 'Έλεγχος', 'Ενότητες στο Seven'] : ['What to study', 'Practice', 'Self-check', 'Topics in Seven'];
    const details = [profile.focus, profile.practice, profile.check, profile.topics.join(' · ')];
    const content = make('dl', { className: 'dk__breakdown' }, ...labels.flatMap((label, index) => details[index] ? [
      make('dt', { textContent: label }), make('dd', { textContent: details[index] }),
    ] : []));
    const name = target.match(/^(?:study breakdown for|subject guide for|οδηγός μελέτης για)\s+(.+)$/iu)?.[1] ?? profile.title;
    return {
      say: profile.title,
      show: [content],
      more: [{ text: greek ? 'Κάνε μου μια ερώτηση' : 'Quiz me', ask: greek ? `Κάνε μου μια ερώτηση για ${name}` : `Quiz me on ${name}` }, courses],
    };
  }
  function snapshot(courseList) {
    const day = (d) => week.dayName(d, 'long');
    const subjects = new Map(courseList.map(({ name, curriculum }) => [name, curriculum]));
    return {
      now: `${day(weekday())} ${clock(nowMinutes())}`,
      subjects: PLAN.subjects.map((s) => ({ name: s.name, short: s.short, average: s.mean == null ? null : s.shown, goal: s.target == null ? null : SevenScales.of(s).show(s.target), scale: SevenScales.of(s).name, curriculum: subjects.get(s.name) ?? null })),
      week: all.slice(0, 80).map((s) => ({ day: day(s.day), at: clock(s.from), minutes: s.minutes, title: s.title, subject: s.subject ? short(s) : 'calendar', ...(s.topic ? { topic: s.topic } : {}), done: Boolean(s.done) })),
      tests: upcoming().slice(0, 12).map((t) => ({ name: nameOf(t), subject: subjectOf(t.subject)?.name ?? null, date: t.date, when: inDays(ahead(t.date)) })),
      tasks: (SevenData.state.tasks ?? []).filter((t) => !t.done).slice(0, 20).map((t) => t.title),
    };
  }
  async function smart(typed) {
    const raw = plain(tag(typed)).replace(/\s+/g, ' ').trim();
    if (waiting || programRequest(raw) || LOCAL.test(raw) || (CONFIRM.test(raw) && $('.dk__card:not(.is-ok, .is-old)', log))) return answer(typed);
    if (/^(?:what should i (?:do|study)(?: now)?|what should i start with|what now)[?.!]*$/.test(raw)) return nowReply();
    if (/^practi[cs]e by course[?.!]*$/.test(raw)) return courses.reply();
    const courseList = courseSubjects();
    const profile = curriculum.breakdown(typed, courseList);
    if (profile) return subjectBreakdown(profile, typed);
    const choices = curriculum.breakdownChoices(typed);
    if (choices.length) return { say: 'Which study system is this subject for?', more: choices };
    const fallback = () => {
      const advice = curriculum.fallback(typed, courseList);
      if (advice?.profile) {
        const reply = subjectBreakdown(advice.profile, typed);
        return { ...reply, more: [courses, studySkills.guide] };
      }
      return advice ? { ...advice, more: [courses, studySkills.guide] } : studySkills.reply(raw) ?? answer(typed);
    };
    if (!brain) return fallback();
    const history = [...log.querySelectorAll('.dk__me, .dk__say')].slice(-10).map((el) => ({ who: el.classList.contains('dk__me') ? 'me' : 'dot', text: el.textContent }));
    let got;
    try {
      const res = await fetch('/api/dot', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Seven-Account': String(SevenData.account) }, body: JSON.stringify({ text: typed, history, plan: snapshot(courseList) }) });
      if (res.status === 503) brain = false;
      if (!res.ok) { console.warn('Dot:', (await res.json().catch(() => ({}))).error ?? res.status); return fallback(); }
      got = await res.json();
    } catch { return fallback(); }
    const more = got.more?.length ? got.more.map(studySkills.tap) : undefined;
    if (got.do) {
      const done = answer(got.do);                                // the planner's own answer: real numbers, and the card
      if (!done.say.startsWith('I didn’t get that one')) return { ...done, more: done.more?.length ? done.more : more };
    }
    return { say: got.say, mood: got.mood, more };
  }

  function moveOne(s, dest) {
    const to = dest?.any ? seat(s, dest) : null;
    if (to) return to.day === s.day && to.from === s.from ? { say: 'It’s there already.' } : { say: dest.at != null && to.from !== dest.at ? `${clock(dest.at)} is taken, but ${clock(to.from)} works.` : `Yes, ${at(to)} is free.`, card: moveCard([{ s, to, was: { day: s.day, from: s.from } }]) };
    const spots = week.openings(s).filter((o) => o.day !== s.day || week.over(s)).slice(0, 4);
    if (!spots.length) return { say: 'There’s no free study time left for it this week.', mood: 'no' };
    return { say: dest?.any ? 'There’s no room then. These are free:' : `Where should ${s.title} go?`, more: spots.map((o) => ({ text: upper(at(o)), reply: () => moveOne(s, { any: true, days: new Set([o.day]), at: o.from }) })) };
  }

  /* ================================================================ the box: Dot watches the words as you type them */
  const coarse = matchMedia('(pointer: coarse)');
  const UP = bitmap(['...#...', '..###..', '.#.#.#.', '#..#..#', '...#...', '...#...', '...#...']), STOP = bitmap(['.......', '.#####.', '.#####.', '.#####.', '.#####.', '.#####.', '.......']);
  const mirror = make('div', { className: 'dk__mirror', ariaHidden: 'true' }), caret = make('span', { textContent: '​' });
  field.after(mirror);
  function grow() {
    field.style.height = 'auto'; field.style.height = `${Math.min(152, field.scrollHeight)}px`;
    const stop = busy && !field.value.trim();
    if (go.dataset.stop !== String(stop)) { go.dataset.stop = String(stop); draw($('.sb__glyph', go), stop ? STOP : UP); go.setAttribute('aria-label', stop ? 'Skip to the end of the answer' : 'Ask'); }
  }
  function typed(ripple) {
    grow();
    if (!field.value) { face.glance(0, 0); return; }
    mirror.style.width = `${field.clientWidth}px`;
    mirror.replaceChildren(field.value.slice(0, field.selectionEnd), caret);
    const b = field.getBoundingClientRect(), x = b.left + caret.offsetLeft;
    face.at(x, b.top + 24);
    if (ripple) face.ripple(x, box.getBoundingClientRect().top);
  }
  let stirred = Date.now();                                        // late at night Dot nods off if you leave it alone
  const stir = () => { stirred = Date.now(); if (face.mood() === 'sleep') face.feel('open'); };
  const late = () => nowMinutes() < 7 * 60 || nowMinutes() >= 23 * 60;
  setInterval(() => { if (!page.hidden && !busy && !field.value && late() && Date.now() - stirred > 12000 && face.mood() === 'open') face.feel('sleep', 0); }, 2000);
  page.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; stir(); if (!busy) face.at(e.clientX, e.clientY); });
  $('canvas', foot).addEventListener('pointerdown', (e) => { stir(); face.ripple(e.clientX, e.clientY); if (!busy) face.feel('happy', 1100); });

  /* ================================================================ the conversation */
  let line = Promise.resolve(), round = 0, rush = false, wake = null, busy = false, waits = 0;
  const wait = (ms) => (rush ? null : new Promise((done) => { wake = done; setTimeout(done, ms); }));
  const hurry = () => { rush = true; wake?.(); };
  const tidy = () => { log.querySelectorAll('.dk__more').forEach((el) => el.remove()); log.querySelectorAll('[data-undo]').forEach((el) => el.remove()); };
  const put = (el) => { log.append(el); return el; };
  // keep the newest words in view, but never push your own question off the top
  const end = () => document.documentElement.scrollHeight - innerHeight;
  function follow() {
    const mine = [...log.querySelectorAll('.dk__me')].at(-1), roof = innerWidth < 900 ? $('.sb').offsetHeight : $('.tb').offsetHeight;
    const top = $('.dk__card:not(.is-ok, .is-old)', log) ? end() : mine ? mine.getBoundingClientRect().top + scrollY - roof - 24 : 0;      // with a card, OK has to be in reach
    scrollTo({ top: Math.max(0, Math.min(top, end())), behavior: still.matches ? 'auto' : 'smooth' });
  }
  function buttons(more) {
    return more.map((m) => {
      if (typeof m === 'string') m = { text: m };
      const el = make(m.href ? 'a' : 'button', { className: m.main ? 'is-main' : '', textContent: m.text, ...(m.href ? { href: m.href } : { type: 'button' }) });
      if (!m.href) el.addEventListener('click', () => {
        if (m.run) m.run();
        else say(typeof m.ask === 'string' ? m.ask : m.text, m.reply ?? (m.ask ? undefined : () => answer(m.text)));
      });
      return el;
    });
  }
  function cardOf(c) {
    const ok = make('button', { type: 'button', className: 'is-main', textContent: 'OK' }), no = make('button', { type: 'button', textContent: 'Cancel' }), acts = make('div', { className: 'dk__acts' }, ok, no);
    const el = make('div', { className: 'dk__card' }, make('h3', { textContent: c.title }), ...(c.picture ? [c.picture] : []), make('ul', {}, ...c.lines.map(([name, more]) => make('li', {}, make('b', { textContent: name }), make('span', { textContent: more })))), acts);
    el.setAttribute('role', 'group'); el.setAttribute('aria-label', c.title);
    ok.setAttribute('aria-label', `OK: ${c.title}`);
    const settle = (text, name, back) => {
      const key = ok.matches(':focus-visible') || no.matches(':focus-visible');
      acts.replaceChildren(make('p', { textContent: text }));
      if (back) { const b = make('button', { type: 'button', textContent: 'Undo' }); b.dataset.undo = ''; b.addEventListener('click', () => say('Undo', undo)); acts.append(b); }
      el.classList.add(name); study.announce(text); keep();
      if (key) (back ? acts.lastChild : field).focus({ preventScroll: true });
    };
    ok.addEventListener('click', () => {
      log.querySelectorAll('[data-undo]').forEach((b) => b.remove());
      const text = c.ok();
      if (text == null) { settle('That doesn’t fit any more. Ask me again and I’ll find another way.', 'is-old'); face.feel('puzzled'); return; }
      settle(text, 'is-ok', true); face.feel('happy', 2200);
      const b = foot.getBoundingClientRect(); face.ripple(b.left + b.width / 2, b.top + 60);
    });
    no.addEventListener('click', () => settle('Okay, nothing changed.', 'is-old'));
    return el;
  }
  // a card from an earlier question can't be pressed any more: only the newest one is on the table
  const shelve = (at = log) => at.querySelectorAll('.dk__card:not(.is-ok, .is-old)').forEach((el) => { el.classList.add('is-old'); $('.dk__acts', el).replaceChildren(make('p', { textContent: 'Left as it was' })); });

  // what Dot is looking at while it works it out
  const working = (text) => {
    const t = plain(text).replace(/\s+/g, ' ').trim();
    if (programRequest(t)) return 'Checking your calendar';
    if (/\b(grade|average|points?|weak)\b/.test(t)) return 'Looking at your grades';
    if (/\b(next test|ready|test date)\b/.test(t)) return 'Checking your tests';
    if (/\b(move|busy|free|add|fit|skip)\b/.test(t)) return 'Finding free time';
    return 'Thinking it through';
  };

  // one question at a time: asking again hurries the answer before it along
  function say(text, reply) { stir(); hurry(); waits++; line = line.then(() => { rush = still.matches; return talk(text, reply); }).finally(() => { waits--; busy = waits > 0; face.think(false); grow(); }); }
  async function talk(text, reply = () => smart(text)) {
    const mine = round;
    busy = true; grow();
    if (log.hidden) { talking(true); await wait(440); if (mine !== round) return; }      // the blue gets out of the way first
    log.querySelectorAll('.dk__more').forEach((el) => el.remove());
    let result = reply();                                          // before the cards are put away: "yes" looks for one
    shelve();
    put(make('p', { className: 'dk__me', textContent: text }));
    const thought = put(make('p', { className: 'dk__think' }, make('i'), make('i'), make('i'), working(text)));
    follow(); face.think(true);
    for (const x of [-1, 1]) { face.glance(x, -1); await wait(420); }
    result = await result;                                         // Claude takes a few seconds; the eyes keep thinking
    thought.remove(); face.think(false); face.glance(0, -1);
    if (mine !== round) return;
    const words = result.say.split(' ').map((w) => make('span', { textContent: w }));
    const p = put(make('p', { className: 'dk__say' }, ...words.flatMap((w, i) => (i ? [' ', w] : [w]))));
    follow(); study.announce(result.say);
    if (result.mood === 'no') face.no(); else if (result.mood) face.feel(result.mood, 2600);
    for (const w of words) { w.className = 'is-said is-tip'; await wait(30); w.className = 'is-said'; }
    if (mine !== round) return;
    result.show?.forEach((el) => { el.classList.add('dk__show'); put(el); });
    if (result.card) put(cardOf(result.card));
    if (result.more?.length) put(make('div', { className: 'dk__more' }, ...buttons(result.more)));
    p.classList.add('is-whole'); follow(); keep();
    if (!result.mood) face.glance(0, 0);
  }
  // the face closes down to a band for a conversation, and opens up again for a new one
  function talking(on) {
    if (page.classList.contains('is-talking') === on) return;
    const before = box.getBoundingClientRect(), turned = face.turn(!on);
    page.classList.toggle('is-talking', on);
    log.hidden = again.hidden = !on; tries.hidden = on;
    place(); scrollTo(0, 0); grow();
    const lift = before.bottom - box.getBoundingClientRect().bottom;
    turned();
    if (!still.matches && !page.hidden) box.animate([{ transform: `translateY(${lift}px)` }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }

  /* ================================================================ earlier chats, kept in this browser */
  const earlier = $('.dk__earlier'), list = $('.dk__chats');
  let chat = null;                                                 // the one that's open
  const { chats: shelf, legacyChats } = SevenBrowserData;
  try {
    const old = SevenData.demo || SevenBrowserData.resetCount ? null : localStorage.getItem(legacyChats);
    if (old && localStorage.getItem(shelf) === null) {
      localStorage.setItem(shelf, old);
      localStorage.removeItem(legacyChats);
    }
  } catch {}
  const chats = () => { try { return SevenData.demo ? [] : JSON.parse(localStorage.getItem(shelf)) ?? []; } catch { return []; } };
  const store = (all) => { try { if (all.length) localStorage.setItem(shelf, JSON.stringify(all.slice(0, 12))); else localStorage.removeItem(shelf); } catch {} earlier.hidden = !all.length; };
  function keep() {
    if (SevenData.demo) return;
    const copy = log.cloneNode(true);
    copy.querySelectorAll('.dk__more, .dk__think, [data-undo]').forEach((el) => el.remove()); shelve(copy);
    copy.querySelectorAll('.dk__say').forEach((el) => { el.textContent = el.textContent; el.classList.add('is-whole'); });
    chat ??= { id: Date.now(), title: $('.dk__me', copy).textContent };
    Object.assign(chat, { at: Date.now(), html: copy.innerHTML });
    store([chat, ...chats().filter((c) => c.id !== chat.id)]);
  }
  function clear() { round++; hurry(); chat = null; waiting = null; last = null; log.replaceChildren(); face.think(false); face.feel('open'); }
  function fresh() { clear(); talking(false); ideas(); if (!coarse.matches) field.focus({ preventScroll: true }); typed(); }
  function reopen(c) { clear(); chat = c; talking(true); log.innerHTML = c.html; scrollTo(0, end()); if (!coarse.matches) field.focus({ preventScroll: true }); }
  const show = (on) => {
    if (on) {
      const day = (at) => { const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 86400000); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
      const wipe = make('button', { type: 'button', className: 'dk__wipe', textContent: 'Delete all chats' });
      wipe.addEventListener('click', () => { store([]); show(false); fresh(); study.announce('All chats deleted'); });
      list.replaceChildren(make('ul', {}, ...chats().map((c) => { const b = make('button', { type: 'button' }, make('span', { textContent: c.title }), make('small', { textContent: day(c.at) })); if (c.id === chat?.id) b.setAttribute('aria-current', 'true'); b.addEventListener('click', () => { show(false); reopen(c); }); return make('li', {}, b); })), wipe);
    }
    list.hidden = !on; earlier.setAttribute('aria-expanded', String(on));
  };
  earlier.addEventListener('click', () => show(list.hidden));
  document.addEventListener('pointerdown', (e) => { if (!list.hidden && !list.contains(e.target) && !earlier.contains(e.target)) show(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) { show(false); earlier.focus(); } });
  again.addEventListener('click', fresh);

  box.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = field.value.trim();
    if (!text) { if (busy) hurry(); field.focus({ preventScroll: true }); return; }
    field.value = ''; grow(); say(text);
    if (coarse.matches) field.blur(); else field.focus({ preventScroll: true });      // on a phone the keyboard makes room for the answer
  });
  box.addEventListener('pointerdown', (e) => { if (!e.target.closest('button, textarea')) { e.preventDefault(); field.focus(); } });
  field.addEventListener('keydown', (e) => { stir(); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); box.requestSubmit(); } });
  field.addEventListener('input', () => typed(true));

  /* ================================================================ things to ask, each one about your own week */
  function ideas() {
    const t = upcoming()[0], missed = room(all.filter(week.missed)), low = ranked.find((s) => s.average != null);
    const busyDay = [1, 2, 3].map((d) => weekday() + d).find((d) => d < 6 && left(all.filter((s) => s.day === d)).length);
    const asks = [studySkills.guide, courses, studySkills.tap(studySkills.quiz), { text: 'What should I do now?' }, { text: 'View your program' },
      { text: missed ? 'Fit in what I missed' : t ? `Am I ready for ${subjectOf(t.subject).name}?` : busyDay != null ? `I’m busy ${onDay(busyDay)}` : low ? `Why so much ${low.short}?` : 'When am I free?' }];
    if (SevenData.demo) asks.unshift({ text: 'I have a Mathematics test tomorrow' });
    const key = asks.map(({ text }) => text).join();
    if (tries.dataset.key === key) return;
    tries.dataset.key = key;
    tries.replaceChildren(...buttons(asks).map((button) => make('li', {}, button)));
  }
  function place() { if (!page.hidden) page.style.setProperty('--top', `${Math.round(page.getBoundingClientRect().top + scrollY)}px`); }
  function arrive() {
    show(false);
    if (page.hidden) return;
    place(); ideas(); grow(); earlier.hidden = !chats().length; face.play();
    if (matchMedia('(pointer: fine)').matches) field.focus({ preventScroll: true });
    if (!log.hidden) scrollTo(0, end());
  }
  addEventListener('hashchange', arrive);
  addEventListener('resize', () => { place(); if (!page.hidden) grow(); });
  document.addEventListener('seven:tick', () => { if (!page.hidden) { ideas(); earlier.hidden = !chats().length; } });
  arrive(); ideas();
})();
