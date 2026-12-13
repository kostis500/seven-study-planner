/* Fills free study time with sessions. Setup uses it for your first week, This week for any week that's still empty.
   Subjects take turns: the ones you said need work, the ones furthest from your goal and the ones with a test close by come
   round more often. Nothing is planned outside your study hours or on top of something that's already there. */
globalThis.SevenPlanner = (() => {
  const BREAK = 10;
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

  /* state is a saved dashboard; perDay how many sessions a day; focus the subjects that need most; need says how far a subject
     is from its goal, where that's known. Returns sessions with the Monday of their week, earliest first. */
  function plan(state, { perDay, days = 14, focus = [], need = () => 0, ends = () => false, now = new Date() }) {
    const length = estimateMinutes(state), subjects = state.subjects, out = [];
    if (!subjects.length) return out;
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
      let start = k ? from : Math.max(from, Math.ceil((now.getHours() * 60 + now.getMinutes() + 10) / 5) * 5), before = null;
      for (let n = 0; n < perDay && start + length <= until;) {
        const clash = taken.find(([a, b]) => start < b && a < start + length);
        if (clash) { start = clash[1] + BREAK; continue; }
        const weights = subjects.map((subject) => [subject, weigh(subject, iso(date))]), all = weights.reduce((sum, [, w]) => sum + w, 0);
        if (!all) break;
        weights.forEach(([{ id }, w]) => credit.set(id, credit.get(id) + w));
        const ready = weights.filter(([, w]) => w > 0).map(([subject]) => subject).sort((a, b) => credit.get(b.id) - credit.get(a.id));
        const subject = ready.find(({ id }) => id !== before) ?? ready[0], [title, topic] = topicFor(subject);
        credit.set(subject.id, credit.get(subject.id) - all);
        out.push({ week, date: iso(date), session: { subject: subject.id, title, day, start: `${pad(Math.floor(start / 60))}:${pad(start % 60)}`, minutes: length, ...(topic ? { topic } : {}) } });
        before = subject.id; start += length + BREAK; n++;
      }
    }
    return out;
  }
  return { plan, mondayOf, estimateMinutes, eligible };
})();
