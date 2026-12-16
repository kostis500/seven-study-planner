/* Fills free study time with sessions at the pace set in the study program.
   Subjects take turns: the ones you said need work, the ones furthest from your goal and the ones with a test close by come
   round more often. Nothing is planned outside your study hours or on top of something that's already there. */
globalThis.SevenPlanner = (() => {
  const BREAK = 10;
  const programPaces = Object.freeze({ easy: 1, normal: 2, strict: 3 });
  const PRACTICE = ['Recall a topic from memory', 'Try practice questions', 'Retry a question you missed'];
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const after = (date, n) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
  const mondayOf = (date) => iso(after(date, -((date.getDay() + 6) % 7)));
  const between = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
  const feedbackMinutes = { shorter: -10, right: 0, longer: 10 };
  const eligible = (session) => !session.id.startsWith('tg-');
  const bound = (minutes) => Math.max(10, Math.min(120, minutes));

  function estimateMinutes(state) {
    const preferred = state.profile?.sessionMinutes ?? 35;
    let total = preferred, count = 1;
    const estimate = () => Math.round(total / count / 5) * 5;
    for (const key of Object.keys(state.weeks).sort().reverse()) {
      const { added, done, rest, feedback } = state.weeks[key];
      const sessions = new Map(added.map((session) => [session.id, session]));
      // The completion list is in the order sessions were marked done.
      for (const id of new Set([...done].reverse())) {
        const session = sessions.get(id);
        if (!session || !eligible(session)) continue;
        const rating = feedback && Object.hasOwn(feedback, id) ? feedback[id] : null;
        const timed = rest[id] / 60_000;
        if (rating) total += bound(rating.planned + feedbackMinutes[rating.choice]);
        else if (timed >= 1 && timed <= Math.max(120, session.minutes * 2)) total += bound(timed);
        else continue;
        if (++count === 6) return estimate();
      }
    }
    return estimate();
  }

  function resumeNote(state, subject, sessionId) {
    for (const key of Object.keys(state.weeks).filter((key) => key <= mondayOf(new Date())).sort().reverse()) {
      const { added, done } = state.weeks[key];
      const mine = new Map(added.filter((session) => session.subject === subject && session.id !== sessionId
        && eligible(session)).map((session) => [session.id, session]));
      const latest = done.findLast((id) => mine.has(id));
      if (latest) return mine.get(latest).nextStep || '';
    }
    return '';
  }

  function earlierSuggestion(state, now = new Date()) {
    const first = mondayOf(after(now, -21)), last = mondayOf(now);
    const moves = new Map();
    for (const [key, week] of Object.entries(state.weeks)) {
      if (key < first || key > last) continue;
      for (const session of week.added) {
        const moved = week.moves[session.id];
        if (!eligible(session) || !moved || moved.day !== session.day || minutes(session.start) - minutes(moved.start) < 30) continue;
        const hour = moved.start.slice(0, 2);
        const group = `${session.subject}:${hour}`;
        const entry = moves.get(group) ?? { subject: session.subject, time: `${hour}:00`, count: 0 };
        entry.count++;
        moves.set(group, entry);
      }
    }
    return [...moves.values()].sort((a, b) => b.count - a.count)
      .find(({ count, subject }) => count >= 2 && state.subjects.some((s) => s.id === subject && !s.preferredStart));
  }

  function durationSuggestion(state, key) {
    const week = state.weeks[key];
    if (!week) return;
    const done = new Set(week.done), candidates = [];
    for (const subject of state.subjects) {
      const ratings = week.added.filter((s) => s.subject === subject.id && done.has(s.id) && eligible(s))
        .map((s) => week.feedback?.[s.id]).filter(Boolean);
      for (const choice of ['shorter', 'longer']) {
        const matching = ratings.filter((r) => r.choice === choice);
        if (matching.length < 2 || matching.length <= ratings.length / 2) continue;
        const planned = Math.round(matching.reduce((sum, r) => sum + r.planned, 0) / matching.length / 5) * 5;
        const length = bound(planned + feedbackMinutes[choice]);
        if (length !== planned && length !== subject.preferredMinutes) {
          candidates.push({ subject, choice, length, count: matching.length });
        }
      }
    }
    return candidates.sort((a, b) => b.count - a.count)[0];
  }

  function sessionsPerDay(state) {
    const program = state.studyProgram;
    return program?.mode === 'custom' ? program.custom.sessionsPerDay : programPaces[program?.mode ?? 'normal'];
  }

  /* state is a saved dashboard; focus the subjects that need most; need says how far a subject
     is from its goal, where that's known. Returns sessions with the Monday of their week, earliest first. */
  function plan(state, { days = 14, focus = [], need = () => 0, ends = () => false, now = new Date() } = {}) {
    const subjects = state.subjects, out = [];
    if (!subjects.length) return out;
    const perDay = sessionsPerDay(state);
    const usualLength = state.studyProgram?.mode === 'custom' ? state.studyProgram.custom.sessionMinutes : estimateMinutes(state);
    const credit = new Map(subjects.map(({ id }) => [id, 0])), used = new Map();
    const nextTest = (subject, date) => state.tests.filter((test) => test.subject === subject.id && test.date > date).map((test) => between(date, test.date)).sort((a, b) => a - b)[0];
    const weigh = (subject, date) => {
      if (ends(subject) && state.tests.some((test) => test.subject === subject.id && test.date <= date)) return 0;        // that exam is over
      const left = nextTest(subject, date);
      return 1 + (focus.includes(subject.id) ? 2 : 0) + need(subject) + (left == null ? 0 : left <= 7 ? 3 : left <= 14 ? 2 : left <= 60 ? .6 : 0);
    };
    // weak topics first, then the ones you've never touched, then the rest, round and round
    const topicFor = (subject) => {
      const order = { weak: 0, undefined: 1, null: 1, improving: 2, solid: 3 }, topics = [...subject.topics].sort((a, b) => order[a[1]] - order[b[1]]), n = used.get(subject.id) ?? 0;
      used.set(subject.id, n + 1);
      return topics.length ? topics[n % topics.length] : [PRACTICE[n % PRACTICE.length]];
    };
    for (let k = 0; k < days; k++) {
      const date = after(now, k), day = (date.getDay() + 6) % 7, week = mondayOf(date), [from, until] = state.availability[day].map(minutes);
      const taken = [...(state.weeks[week]?.added ?? []).map((s) => ({ ...s, ...state.weeks[week].moves[s.id] })), ...(state.weeks[week]?.events ?? [])].filter((s) => s.day === day).map((s) => [minutes(s.start), minutes(s.start) + s.minutes]);
      const fromNow = k ? from : Math.max(from, Math.ceil((now.getHours() * 60 + now.getMinutes() + 10) / 5) * 5);
      const slot = (start, length) => {
        for (let clash; (clash = taken.find(([a, b]) => start < b && a < start + length));) start = clash[1] + BREAK;
        return start + length <= until ? start : null;
      };
      const onDate = iso(date);
      let before = null, start = fromNow;
      for (let n = 0; n < perDay; n++) {
        const weights = subjects.map((subject) => {
          const length = subject.preferredMinutes ?? usualLength;
          const preferred = subject.preferredStart ? minutes(subject.preferredStart) : null;
          const near = preferred === null ? null : slot(Math.max(start, preferred), length);
          const at = near !== null && near < preferred + 60 ? near : slot(start, length);
          return [subject, at === null ? 0 : weigh(subject, onDate), at, length];
        });
        const all = weights.reduce((sum, [, w]) => sum + w, 0);
        if (!all) break;
        weights.forEach(([{ id }, w]) => credit.set(id, credit.get(id) + w));
        const ready = weights.filter(([, w]) => w > 0).sort(([a], [b]) => credit.get(b.id) - credit.get(a.id));
        const [subject, , at, length] = ready.find(([{ id }]) => id !== before) ?? ready[0];
        const [title, topic] = topicFor(subject);
        credit.set(subject.id, credit.get(subject.id) - all);
        out.push({ week, date: onDate, session: { subject: subject.id, title, day, start: `${pad(Math.floor(at / 60))}:${pad(at % 60)}`, minutes: length, ...(topic ? { topic } : {}) } });
        taken.push([at - BREAK, at + length]);
        before = subject.id;
        if (!subject.preferredStart || at < minutes(subject.preferredStart)) start = at + length + BREAK;
      }
    }
    return out.sort((a, b) => `${a.date}${a.session.start}`.localeCompare(`${b.date}${b.session.start}`));
  }
  return { plan, mondayOf, estimateMinutes, resumeNote, earlierSuggestion, durationSuggestion, eligible, programPaces, sessionsPerDay };
})();
