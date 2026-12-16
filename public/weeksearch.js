/* The week's search. Type what you're after and its squares light up while the rest go pale; type what you want
   done and the field shows where it would land before you press Enter.

     math · weak · missed · paper 1 · friday · after 18:00 · moved     find sessions, in any mix
     free friday                                                       free study time; choosing a gap fills it
     move kinematics to saturday 14:00 · busy friday · fit · reset     change the plan, with Undo
     add 35 min greek sunday · remove                                  sessions of your own
     start · finish kinematics · by subject · undo

   read() turns the words into what's asked for, answers() into rows, and everything a row does goes through
   Seven.week (thisweek.js) and Seven.study (topbar.js). Words it doesn't know are forgiven a typo or two. */
(() => {
  const { estimateMinutes } = SevenData;
  const { $, make, draw, bitmap, glyph, level, weekday, clock, nowMinutes, hush, hours, some, study, subjectOf, testFor, week } = window.Seven;
  const { all, events, windows, ranked } = week;
  const page = $('.tw'), seek = $('.tw__seek'), field = $('input', seek), drop = $('.tw__drop', seek), list = $('ul', drop), none = $('.tw__none', drop), tally = $('.tw__tally', seek), wipe = $('.tw__wipe', seek), hint = $('kbd', seek);
  const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’']/g, '').replace(/ς/g, 'σ');
  const total = (items) => hours(items.reduce((n, s) => n + s.minutes, 0));
  const upper = (s) => s[0].toUpperCase() + s.slice(1);

  /* ================================================================ the words it knows */
  const DAYS = { mon: 0, monday: 0, tue: 1, tues: 1, tuesday: 1, wed: 2, weds: 2, wednesday: 2, thu: 3, thur: 3, thurs: 3, thursday: 3, fri: 4, friday: 4, sat: 5, saturday: 5, sun: 6, sunday: 6 };
  const VERBS = {
    move: 'move', shift: 'move', reschedule: 'move', put: 'move', drag: 'move',
    add: 'add', new: 'add', plan: 'add', create: 'add', schedule: 'add',
    free: 'free', gap: 'free', gaps: 'free', empty: 'free', fill: 'fill',
    busy: 'clear', clear: 'clear', skip: 'clear',
    start: 'start', begin: 'start', finish: 'tick', tick: 'tick', complete: 'tick', mark: 'tick',
    fit: 'fit', reset: 'reset', restore: 'reset', undo: 'undo', remove: 'remove', delete: 'remove', group: 'view', arrange: 'view', sort: 'view',
  };
  const STATES = { done: 'done', finished: 'done', left: 'left', todo: 'left', open: 'left', missed: 'missed', late: 'missed', overdue: 'missed', earlier: 'missed', next: 'next', moved: 'moved', added: 'added', test: 'test', tests: 'test', exam: 'test', exams: 'test' };
  const TOPICS = { weak: 'weak', improving: 'improving', solid: 'solid' };
  const PARTS = { morning: [0, 720], afternoon: [720, 1080], evening: [1080, 1440], tonight: [1080, 1440] };
  const SMALL = new Set('a an the my me i im am is are on in of for to at and it its all show find please can you session sessions topic topics time times this week what when do have with as whats which from before after until by only just still study time lets let us need want could would pls plz u teh hte thw'.split(' '));
  const ALIASES = { maths: 'math', mathematics: 'math', bio: 'biology', comp: 'computer', econ: 'economics', chem: 'chemistry' };

  // SAT is also Saturday. In capitals, or after "for", "in" or a length of time, it's the exam, if that's one of yours
  // asked each time, so a SAT added in Settings counts straight away
  const satMine = () => PLAN.subjects.some((x) => /\bsat\b/i.test(`${x.name} ${x.short ?? ''}`));
  const tag = (text) => (satMine() ? text.replace(/\bSAT\b/g, 'satx').replace(/\b(in|for|my|the|is|much|about|min|mins|minutes|h|hours?) sat\b/gi, '$1 satx') : text);
  const words = (text) => plain(text).split(/[^\p{L}\p{N}.]+/u).filter(Boolean);
  // everything a session can be found by: "P1: Proofs" answers to "paper 1" too
  const hay = (s) => ` ${words(tag(`${s.title} ${s.title.replace(/\bP(\d)\b/g, 'Paper $1')} ${s.name} ${subjectOf(s.subject)?.short ?? ''} ${subjectOf(s.subject)?.code ?? ''} ${week.dayName(s.day, 'long')}`)).join(' ')}`;
  // "HL" or "AP" on its own doesn't say which subject; it only helps choose between two
  const LEVEL = new Set('hl sl a b ab initio level as ap gcse igcse gk lk class year leaving cert wassce csec dse bac abitur γ ii iii iv'.split(' '));
  const wordsOf = (x) => words(tag(`${x.name} ${x.short ?? ''} ${x.code ?? ''} `)).flatMap((w) => (w === 'satx' ? ['satx', 'sat'] : [w]));
  const subjectFor = (word) => (word.length > 1 || /[^a-z\d]/.test(word)) && !LEVEL.has(word) ? PLAN.subjects.find((x) => wordsOf(x).some((w) => !LEVEL.has(w) && w.startsWith(word))) : undefined;
  // the subject most of these words belong to, so "ap bio" isn't AP Chemistry and "math ai" isn't Math AA
  function subjectIn(list) {
    const named = list.filter(subjectFor);
    if (!named.length) return null;
    const score = (x) => list.filter((word) => wordsOf(x).some((w) => (word.length > 1 ? w.startsWith(word) : w === word))).length - (named.some((word) => wordsOf(x).some((w) => !LEVEL.has(w) && w.startsWith(word))) ? 0 : 99);
    return PLAN.subjects.reduce((best, x) => (score(x) > score(best) ? x : best));
  }

  // how many slips apart two words are; swapped neighbours count as one
  function slips(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  function mend(word, known) {
    word = ALIASES[word] ?? word;
    if (word.length < 4 || /\d/.test(word) || known.some((k) => k.startsWith(word))) return word;
    const best = known.filter((k) => k.length > 3).map((k) => [slips(word, k), k]).sort((a, b) => a[0] - b[0])[0];
    return best && best[0] <= (word.length > 5 ? 2 : 1) ? best[1] : word;
  }

  /* ================================================================ reading what you typed */
  function facts(text) {
    const f = { days: null, from: null, to: null, at: null, states: new Set(), topic: null, minutes: null, words: [], any: false };
    // how long: "35 min", "1 h", "1 h 10 min"
    let rest = ` ${text} `.replace(/\b(?:(\d+(?:\.\d+)?)\s*(?:h|hrs?|hours?)\b)?\s*(?:(\d+)\s*(?:m|mins?|minutes?)\b)?/g, (all, h, m) => { if (!h && !m) return all; f.minutes = Math.round((+(h ?? 0) * 60 + +(m ?? 0)) / 5) * 5; return ' '; });
    // what time: "18:00", "6pm", "after 6"
    rest = rest.replace(/\b(after|from|before|until|till|by|at|around)?\s*\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b/g, (all, how, h, m, half) => {
      if (!how && !half && !m) return all;
      let t = +h; if (t > 23) return all;
      if (half === 'pm' && t < 12) t += 12; else if (!half && !m && t < 8) t += 12;       // "after 6" is the evening
      t = t * 60 + +(m ?? 0);
      if (how === 'after' || how === 'from') f.from = t; else if (['before', 'until', 'till', 'by'].includes(how)) f.to = t; else f.at = t;
      return ' ';
    });
    const add = (...d) => { f.days = new Set([...(f.days ?? []), ...d]); };
    words(rest).forEach((w) => {
      if (Object.hasOwn(DAYS, w)) add(DAYS[w]);
      else if (w === 'today') add(weekday()); else if (w === 'tonight') { add(weekday()); [f.from, f.to] = PARTS.tonight; } else if (w === 'tomorrow') add(weekday() + 1); else if (w === 'yesterday') add(weekday() - 1);
      else if (w === 'weekend') add(5, 6); else if (w === 'weekdays') add(0, 1, 2, 3, 4);
      else if (Object.hasOwn(PARTS, w)) [f.from, f.to] = PARTS[w];
      else if (Object.hasOwn(STATES, w)) f.states.add(STATES[w]);
      else if (Object.hasOwn(TOPICS, w)) f.topic = w;
      else if (!SMALL.has(w)) f.words.push(w);
    });
    f.any = Boolean(f.days || f.from != null || f.to != null || f.at != null || f.states.size || f.topic || f.words.length);
    return f;
  }
  function read(typed) {
    const known = [...new Set([...Object.keys(DAYS), ...Object.keys(VERBS), ...Object.keys(STATES), ...Object.keys(TOPICS), ...Object.keys(PARTS), ...SMALL, 'today', 'tomorrow', 'yesterday', 'weekend', 'weekdays', 'after', 'before', 'until', 'subject', 'subjects', ...all.flatMap((s) => hay(s).trim().split(' '))])];
    let text = plain(tag(typed)).replace(/\b(still )?to[ -]do\b|\bnot done( yet)?\b|\bunfinished\b|\bundone\b/g, 'left').replace(/\p{L}+/gu, (w) => mend(w, known)).trim();
    const tokens = words(text);
    if (/^(by|group|arrange|sort)\b.*\b(subjects?|days?)$/.test(text)) return { verb: 'view', to: /subjects?$/.test(text) ? 'subject' : 'day' };
    let verb = VERBS[tokens.find((w) => !SMALL.has(w))];
    if (tokens.some((w) => VERBS[w] === 'free')) verb = 'free';
    if (verb) { const key = tokens.find((w) => VERBS[w] === verb); text = text.replace(new RegExp(`\\b${key}\\b`), ' '); }
    // "move greek friday to saturday": before "to" is which one, after it is where
    const [, which, where] = verb === 'move' ? text.match(/^(.*?)\b(?:to|onto|until)\b(.*)$/) ?? [] : [];
    const f = facts(which ?? text);
    let dest = where == null ? null : facts(where);
    if (verb === 'move' && !dest && f.words.length && (f.days || f.at != null || f.from != null)) { dest = { ...f }; f.days = null; f.at = f.from = f.to = null; }
    if (verb === 'tick') f.states.delete('done');                  // "mark it as done" isn't asking for done ones
    return { verb, f, dest };
  }

  /* ================================================================ what matches */
  const within = (f, from, to = from + 1) => (f.from == null || from >= f.from) && (f.to == null || from < f.to) && (f.at == null || (from <= f.at && f.at < to));
  const upNext = () => study.current() ?? all.find((s) => !s.done && !week.over(s)) ?? null;
  function match(f) {
    const next = f.states.has('next') ? upNext() : null;
    const tests = { done: (s) => s.done, left: (s) => !s.done, missed: week.missed, next: (s) => s === next, moved: (s) => Boolean(study.moved(s)), added: study.own, test: (s) => Boolean(testFor(s)) };
    return all.filter((s) => (!f.days || f.days.has(s.day)) && within(f, s.from, s.to) && [...f.states].every((x) => tests[x](s)) && (!f.topic || s.topic === f.topic) && f.words.every((w) => hay(s).includes(` ${w}`)));
  }
  const movable = (s) => !s.done && study.under() !== s.id;
  const isFree = (day, m) => week.fits({ minutes: 5 }, day, m) && m >= windows[day][0] && m < windows[day][1];
  function gaps(f) {
    const out = [];
    for (let day = weekday(); day < 7; day++) {
      if (f.days && !f.days.has(day)) continue;
      let from = null;
      for (let m = windows[day][0]; m <= windows[day][1]; m += 5) {
        const ok = m < windows[day][1] && isFree(day, m) && (f.from == null || m >= f.from) && (f.to == null || m < f.to);
        if (ok && from == null) from = m;
        if (!ok && from != null) { if (m - from >= 10 && (f.at == null || (from <= f.at && f.at < m)) && (!f.minutes || m - from >= f.minutes)) out.push({ day, from, to: m }); from = null; }
      }
    }
    return out;
  }
  // where a session would go: the time you said or the nearest to it, or the first free start on the days you said
  function seat(s, dest) {
    const days = dest?.days ? [...dest.days] : null;
    if (dest?.at != null) { for (const day of days ?? [0, 1, 2, 3, 4, 5, 6]) { const to = day >= weekday() && day < 7 && week.nearest(s, day, dest.at); if (to) return to; } return null; }
    if (!days && dest?.from == null && dest?.to == null) return week.openings(s).find((o) => o.day !== s.day || week.over(s)) ?? null;
    for (let day = weekday(); day < 7; day++) {
      if (days && !days.includes(day)) continue;
      if (day === s.day && !week.over(s) && dest.from == null && dest.to == null) continue;   // it's there already
      for (let from = windows[day][0]; from + s.minutes <= windows[day][1]; from += 5) if (within(dest, from) && week.fits(s, day, from)) return { day, from };
    }
    return null;
  }
  const span = (f) => [f?.days && [...f.days].filter((d) => d >= 0 && d < 7).sort().map((d) => week.dayName(d, 'long')).join(' and '), f?.at != null ? `at ${clock(f.at)}` : f?.from && f.to != null ? `${clock(f.from)} to ${f.to === 1440 ? 'midnight' : clock(f.to)}` : f?.from ? `after ${clock(f.from)}` : f?.to != null ? `before ${clock(f.to)}` : ''].filter(Boolean).join(', ');

  /* ================================================================ the rows
     { icon, text, kind, run, stay, fill, peek, ghost }: run does it; fill puts words in the box instead;
     peek and ghost are what the field shows while the row is chosen */
  const ARROW = bitmap(['.......', '....#..', '....##.', '#######', '....##.', '....#..', '.......']);
  const MINUS = bitmap(['.......', '.......', '.......', '.#####.', '.......', '.......', '.......']);
  const BACK = bitmap(['..#....', '.##....', '######.', '.##...#', '..#...#', '......#', '..####.']);
  const icon = { go: (el) => draw(el, ARROW), minus: (el) => draw(el, MINUS), back: (el) => draw(el, BACK), of: (name) => (el) => glyph(el, name), at: (id) => (el, on) => draw(el, level(subjectOf(id)?.average, on)) };
  const one = (...s) => (x) => s.includes(x);
  const sessionRow = (s) => ({ icon: s.done ? icon.of('check') : icon.at(s.subject), text: s.title, kind: `${s.name}, ${week.place(s.day, s.from)}${s.done ? ', done' : week.missed(s) ? ', still to do' : ''}`, peek: one(s), run: () => week.card(s) });
  const moveRow = (s, to) => ({ icon: icon.go, text: `Move ${s.title}`, kind: `To ${week.place(to.day, to.from)}`, peek: one(s), ghost: [{ ...to, minutes: s.minutes }], run: () => week.shift([s], () => to) });
  const fillRow = (text, kind, name) => ({ icon: icon.of(name), text, kind, fill: text });
  const tickRow = (s) => ({ icon: icon.of('check'), text: `Mark ${s.title} as done`, kind: `${s.name}, ${week.place(s.day, s.from)}`, peek: one(s), run: () => { study.mark(s, true); week.tell('Marked as done', () => study.mark(s, false), `${s.title} done`); } });
  const startRow = (s) => ({ icon: icon.of('play'), text: `Start ${s.title}`, kind: `${s.name}, opens in Today`, peek: one(s), run: () => { if (study.stateOf(s).state !== 'run') study.toggle(s); location.hash = '#today'; } });
  function addRow(subject, title, to, minutes) {
    return { icon: icon.of('plus'), text: `Add ${title === 'Extra practice' ? subject.name : title}`, kind: `${title === 'Extra practice' ? '' : `${subject.name}, `}${hours(minutes)}, ${week.place(to.day, to.from)}`, peek: () => false, ghost: [{ ...to, minutes }],
      run: () => { const s = study.add({ subject: subject.id, title, day: to.day, start: clock(to.from), minutes }); week.tell(`Added on ${week.place(to.day, to.from)}`, () => study.remove(s), `${subject.name} added on ${week.place(to.day, to.from)}`); } };
  }
  const load = (day) => all.filter((s) => s.day === day).reduce((n, s) => n + s.minutes, 0);
  const clearRow = (f, going) => ({
    icon: icon.go, text: `Clear ${span({ ...f, days: f.days })}`, kind: `Moves ${some(going.length)} to other days`, peek: one(...going),
    // to the emptiest day each time, so they spread out instead of piling up
    run: () => week.shift(going, (s) => week.openings(s).filter((o) => !f.days.has(o.day)).sort((a, b) => load(a.day) - load(b.day))[0] ?? null),
  });

  function answers(typed) {
    if (!typed.trim()) return { rows: ideas() };
    const { verb, to: turnTo, f, dest } = read(typed);
    const say = (text) => ({ rows: [], none: text });

    if (/\bnext week\b/.test(plain(typed))) return say('You can only see this week here. Next week opens on Monday.');
    if (verb === 'view') return { rows: [{ icon: icon.of(turnTo === 'day' ? 'week' : 'grades'), text: `Arrange by ${turnTo}`, kind: week.view() === turnTo ? 'It is already' : 'Every square moves', run: () => week.turn(turnTo) }] };
    if (verb === 'undo') return week.canUndo() ? { rows: [{ icon: icon.back, text: 'Undo the last change', kind: '', run: () => week.undo() }] } : say('Nothing to undo. It’s there for ten seconds after a change.');
    if (verb === 'reset') {
      const away = all.filter((s) => study.moved(s) && movable(s));
      return away.length ? { found: one(...away), rows: [{ icon: icon.back, text: `Put ${some(away.length)} back`, kind: 'Where Seven planned them', run: () => {
        const was = away.map((s) => [s, { day: s.day, start: s.start }]);
        away.forEach((s) => study.move(s, null)); week.tell(`${some(away.length)} back in place`, () => was.forEach(([s, p]) => study.move(s, p)));
      } }, ...away.map(sessionRow)] } : say('You haven’t moved anything this week.');
    }
    if (verb === 'fit') {
      const late = all.filter(week.missed);
      return late.length ? { found: one(...late), rows: [{ icon: icon.go, text: `Fit in ${some(late.length)}`, kind: 'First free study time', run: () => week.shift(late, (s) => week.openings(s)[0]) }, ...late.map(sessionRow)] } : say('Nothing was missed. The week is on track.');
    }

    if (verb === 'free') {
      const open = gaps(f), free = (day, m) => open.some((g) => g.day === day && m >= g.from && m < g.to);
      if (!open.length) return say(`No free study time ${span(f) ? `on ${span(f)}` : 'left this week'}.`.replace('on after', 'after').replace('on before', 'before').replace('on at', 'at'));
      return { found: () => false, free, tally: hours(open.reduce((n, g) => n + g.to - g.from, 0)), rows: [...(open.length > 1 ? [{ icon: icon.of('find'), text: 'Show all free time', kind: `${open.length} gaps`, keep: true }] : []), ...open.map((g) => ({ icon: icon.of('week'), text: `${week.place(g.day, g.from)} to ${clock(g.to)}`, kind: `${hours(g.to - g.from)} free`, fill: `Fill ${week.dayName(g.day, 'long')} ${clock(g.from)}`, only: (day, m) => day === g.day && m >= g.from && m < g.to }))] };
    }
    if (verb === 'fill') {
      if (!f.days || f.at == null) return { rows: gaps(f).slice(0, 6).map((g) => fillRow(`Fill ${week.dayName(g.day, 'long')} ${clock(g.from)}`, `${hours(g.to - g.from)} free`, 'week')) };
      const gap = gaps({ ...f, minutes: null })[0];
      if (!gap) return say(`${upper(span(f))} isn’t free.`);
      const start = Math.ceil(Math.max(gap.from, f.at) / 5) * 5, room = gap.to - start, spot = { day: gap.day, from: start };
      const rows = [...all.filter((s) => week.missed(s) && week.fits(s, spot.day, spot.from)).map((s) => moveRow(s, spot)), ...(room >= 10 ? ranked.map((x) => addRow(x, 'Extra practice', spot, Math.min(f.minutes ?? estimateMinutes(x.id), room))) : [])];
      return { found: () => false, rows };
    }

    if (verb === 'add') {
      const subject = subjectIn(f.words), mine = subject ? wordsOf(subject) : [];
      const length = (id) => Math.min(120, Math.max(10, f.minutes ?? estimateMinutes(id)));
      const rest = { days: f.days, at: f.at, from: f.from, to: f.to };
      const row = (x, title) => {
        const minutes = length(x.id), to = seat({ subject: x.id, minutes, day: -1, from: 0, to: 0 }, rest);
        return to && addRow(x, title, to, minutes);
      };
      if (!subject) { const rows = ranked.map((x) => row(x, 'Extra practice')).filter(Boolean); return rows.length ? { found: () => false, rows } : say(`No room for another session ${span(rest) || 'this week'}.`); }
      // any words left over are its title, as you typed them
      const extra = f.words.filter((w) => !mine.some((m) => m.startsWith(w)) && !LEVEL.has(w)), asTyped = typed.split(/\s+/).filter((w) => extra.includes(plain(w).replace(/[^\p{L}\p{N}.]/gu, ''))).join(' ') || extra.join(' ');
      const made = row(subject, asTyped ? upper(asTyped).slice(0, 60) : 'Extra practice');
      return made ? { found: () => false, rows: [made] } : say(`No room for ${length(subject.id)} minutes${span(rest) ? `, ${span(rest)}` : ' this week'}.`);
    }

    const hits = match(f);
    if (verb === 'clear') {
      if (!f.days) return { rows: [0, 1, 2, 3, 4, 5, 6].filter((d) => d >= weekday() && all.some((s) => s.day === d && movable(s))).map((d) => fillRow(`Busy ${week.dayName(d, 'long')}`, `${some(all.filter((s) => s.day === d && movable(s)).length)} to move`, 'week')) };
      const going = hits.filter((s) => movable(s) && !week.over(s));
      return going.length ? { found: one(...going), rows: [clearRow(f, going), ...going.map(sessionRow)] } : say(`Nothing to move ${span(f) ? `on ${span(f)}` : ''}.`.replace(' .', '.'));
    }
    if (verb === 'move') {
      const going = hits.filter(movable);
      if (!f.any || !going.length) return f.any ? say('No session like that left to move.') : { rows: all.filter((s) => movable(s)).slice(0, 7).map((s) => fillRow(`Move ${s.title} to `, `${s.name}, ${week.place(s.day, s.from)}`, 'week')) };
      if (going.length === 1 && !dest?.any) {
        const spots = week.openings(going[0]).filter((o) => o.day !== going[0].day || week.over(going[0])).slice(0, 5);
        return spots.length ? { found: one(...going), rows: spots.map((to) => moveRow(going[0], to)) } : say('No free study time left this week.');
      }
      const rows = going.map((s) => [s, seat(s, dest)]).filter((x) => x[1]).map(([s, to]) => moveRow(s, to));
      if (!rows.length) return say(`No room ${span(dest) ? `on ${span(dest)}` : 'left this week'}.`.replace('on at', 'at').replace('on after', 'after').replace('on before', 'before'));
      if (rows.length > 1 && dest?.any) rows.push({ icon: icon.go, text: rows.length === 2 ? 'Move both' : `Move all ${rows.length}`, kind: `To ${span(dest)}`, peek: one(...going), run: () => week.shift(going, (s) => seat(s, dest)) });
      return { found: one(...going), rows };
    }
    if (verb === 'start') {
      const can = (f.any ? hits : sessionsToday()).filter((s) => s.day === weekday() && !s.done);
      return can.length ? { found: one(...can), rows: can.map(startRow) } : say('You can start today’s sessions. Move one to today first.');
    }
    if (verb === 'tick') {
      const can = hits.filter((s) => !s.done && s.day <= weekday());
      return can.length ? { found: one(...can), rows: can.slice(0, 8).map(tickRow) } : say('Nothing like that to mark as done up to today.');
    }
    if (verb === 'remove') {
      const can = hits.filter(study.own);
      return can.length ? { found: one(...can), rows: can.map((s) => ({ icon: icon.minus, text: `Remove ${s.title}`, kind: `${s.name}, ${week.place(s.day, s.from)}`, peek: one(s), run: () => week.drawOut(s) })) } : say('You can remove sessions you added yourself. To get one out of the way, move it.');
    }

    /* just looking */
    if (!f.any) return say('Keep typing: a subject, a topic or a day.');
    if (!hits.length) {
      const day = f.days && [...f.days].every((d) => d < 0 || d > 6);
      return say(day ? 'That’s outside this week.' : `Nothing this week matches “${typed.trim()}”.`);
    }
    const rows = [], left = hits.filter(movable), days = f.days ? [...f.days] : [];
    if (hits.length > 1) rows.push({ icon: icon.of('find'), text: `Show ${hits.length === all.length ? 'all ' : ''}${some(hits.length)}`, kind: `${total(hits)}${hits.some((s) => s.done) && left.length ? `, ${hits.filter((s) => s.done).length} done` : ''}`, keep: true });
    rows.push(...[...hits.filter((s) => !s.done), ...hits.filter((s) => s.done)].map(sessionRow));                // what's ahead first
    if (hits.length === 1 && left.length) {
      const [s] = hits, [to] = week.openings(s).filter((o) => o.day !== s.day || week.over(s));
      if (s.day === weekday()) rows.push(startRow(s));
      if (s.day <= weekday()) rows.push(tickRow(s));
      if (to) rows.push(moveRow(s, to));
    }
    if (days.length === 1 && days[0] >= weekday() && !f.words.length && !f.states.size && !f.topic) {
      const name = week.dayName(days[0], 'long'), open = gaps(f), going = left.filter((s) => !week.over(s));
      if (open.length) rows.splice(1, 0, { ...fillRow(`Free time on ${name}`, hours(open.reduce((n, g) => n + g.to - g.from, 0)), 'week') });
      if (going.length) rows.splice(2, 0, clearRow(f, going));
    }
    return { found: one(...hits), rows, tally: some(hits.length) };
  }
  const sessionsToday = () => all.filter((s) => s.day === weekday());

  // nothing typed yet: things worth asking this week, each one real
  function ideas() {
    const late = all.filter(week.missed).length, weak = all.filter((s) => s.topic === 'weak' && !s.done).length, next = upNext(), tests = all.filter((s) => !s.done && testFor(s)).length;
    const away = all.find((s) => movable(s) && !week.over(s) && s.day < 6 && s !== next && seat(s, { days: new Set([6]) })), low = ranked[0];
    const busy = [1, 2, 3].map((d) => weekday() + d).find((d) => d < 7 && all.some((s) => s.day === d && movable(s)));
    return [
      late && fillRow('Still to do from earlier', some(late), 'today'),
      weak && fillRow('Weak topics left', some(weak), 'grades'),
      tests && fillRow('Left before tests', some(tests), 'tests'),
      fillRow('Free time', 'Gaps you can fill', 'week'),
      away && { ...fillRow(`Move ${away.title} to Sunday`, away.name, 'week'), icon: icon.go },
      low && fillRow(`Add ${estimateMinutes(low.id)} min ${subjectOf(low.id).short ?? low.name}`, 'A session of your own', 'plus'),
      busy != null && { ...fillRow(`Busy ${week.dayName(busy, 'long')}`, 'Moves that day’s sessions', 'week'), icon: icon.go },
      fillRow(week.view() === 'day' ? 'By subject' : 'By day', 'Rearrange the week', 'grades'),
    ].filter(Boolean);
  }

  /* ================================================================ the box */
  let result = { rows: [] }, at = -1, wait = 0;
  const shown = () => !drop.hidden;
  // what the field shows: everything that matches, and more closely the row you're on
  function light() {
    const row = shown() ? result.rows[at] : null;
    week.seek({ found: result.found, free: row?.only ?? result.free, peek: row?.peek, ghost: row?.ghost });
  }
  function choose(i) {
    at = i;
    [...list.children].forEach((li, k) => { li.setAttribute('aria-selected', String(k === i)); result.rows[k].icon(li.firstElementChild, k === i); });
    if (i > -1) field.setAttribute('aria-activedescendant', `tw-r${i}`); else field.removeAttribute('aria-activedescendant');
    light();
  }
  function search() {
    result = answers(field.value);
    list.replaceChildren(...result.rows.map((r, i) => {
      const li = make('li', { id: `tw-r${i}` }, make('span', { className: 'sb__glyph' }), make('span', { textContent: r.text.trim() }), make('span', { textContent: r.kind }));
      li.setAttribute('role', 'option');
      li.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && at !== i) choose(i); });
      li.addEventListener('click', () => act(i));
      return li;
    }));
    none.hidden = !result.none; none.textContent = result.none ?? '';
    tally.textContent = field.value.trim() ? result.tally ?? '' : '';
    wipe.hidden = !field.value; hint.hidden = Boolean(field.value);
    choose(field.value.trim() && result.rows.length ? 0 : -1); list.scrollTop = 0;
  }
  function show(on) {
    if (on === shown()) return;
    drop.hidden = !on; field.setAttribute('aria-expanded', String(on));
    if (on) { hush(); search(); } else { field.removeAttribute('aria-activedescendant'); light(); }
  }
  function clear() { field.value = ''; search(); }
  function act(i) {
    const row = result.rows[i];
    if (!row) return;
    if (row.fill) { field.value = row.fill; field.focus(); search(); field.setSelectionRange(field.value.length, field.value.length); return; }
    if (row.keep) { show(false); if (matchMedia('(pointer: coarse)').matches) field.blur(); return; }          // the squares stay lit until you clear it
    clear(); show(false); row.run();
  }

  field.addEventListener('focus', () => show(true));
  field.addEventListener('pointerdown', () => { if (document.activeElement === field) show(true); });
  field.addEventListener('input', () => { if (shown()) search(); else show(true); });
  field.addEventListener('blur', () => show(false));
  drop.addEventListener('pointerdown', (e) => e.preventDefault());                                               // keep typing while you point
  field.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], n = result.rows.length;
    if (step) {
      e.preventDefault();
      if (!shown()) { show(true); return; }
      if (n) { choose(at < 0 ? (step > 0 ? 0 : n - 1) : (at + step + n) % n); list.children[at].scrollIntoView({ block: 'nearest' }); }
    } else if (e.key === 'Enter') { e.preventDefault(); if (shown()) act(at); else show(true); }
    else if (e.key === 'Tab' && shown() && result.rows[at]?.fill && field.value) { e.preventDefault(); act(at); }
    else if (e.key === 'Escape') { e.stopPropagation(); if (field.value) { clear(); show(true); } else { show(false); field.blur(); } }
  });
  wipe.addEventListener('pointerdown', (e) => e.preventDefault());
  wipe.addEventListener('click', () => { clear(); field.focus(); });
  addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || page.hidden || $('dialog[open]') || e.target.closest?.('input, select, textarea')) return;
    e.preventDefault(); field.focus(); field.select();
  });
  // the plan changed, or a minute went by: what matches may have too
  document.addEventListener('seven:study', () => {
    if (!field.value.trim() || page.hidden) return;
    clearTimeout(wait);
    wait = setTimeout(() => { const { found, free, tally: n } = answers(field.value); if (shown()) return; Object.assign(result, { found, free }); tally.textContent = n ?? ''; light(); }, 60);
  });
  addEventListener('hashchange', () => { clear(); show(false); });

  // Dot reads the same words (askdot.js)
  window.Seven.words = { read, match, gaps, seat, movable, hay, subjectFor, subjectIn, wordsOf, tag, plain };
})();
