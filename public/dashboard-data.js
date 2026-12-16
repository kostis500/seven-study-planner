const SevenData = (() => {
  const { account, email, demo, revision: initialRevision, state } = JSON.parse(document.getElementById('dashboard-data').textContent);
  const id = () => crypto.randomUUID();
  const sessionMinutes = () => state.profile?.sessionMinutes ?? 35;
  const estimateMinutes = (subject) => state.subjects.find((s) => s.id === subject)?.preferredMinutes ?? SevenPlanner.estimateMinutes(state);
  const resumeNote = (subject, sessionId) => SevenPlanner.resumeNote(state, subject, sessionId);
  const day = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  function monday() {
    const date = new Date();
    date.setDate(date.getDate() - (date.getDay() + 6) % 7);
    return day(date);
  }
  const blankWeek = () => ({ added: [], events: [], done: [], moves: {}, rest: {}, timer: null });

  // subjects from before grades had scales: an exam Seven knows gets its own, unless it already has grades out of 7
  for (const subject of state.subjects) {
    if (subject.scale || state.grades.some((grade) => grade.subject === subject.id)) continue;
    const known = window.SevenCatalog.find(subject.name);
    if (known && !['school', 'uni', 'me'].includes(known.item.path.id)) subject.scale = window.SevenCatalog.scaleAt(known.item, state.profile?.country);
  }

  let revision = initialRevision;
  let committed = serialize();
  let pending = null;
  let conflict = false;
  const notice = document.querySelector('.db__save');
  const message = notice.querySelector('span');
  const retry = notice.querySelector('button');
  const reload = notice.querySelector('a');
  function report(text, { again = false, newer = false } = {}) {
    message.textContent = text;
    notice.hidden = !text;
    retry.hidden = !again;
    reload.hidden = !newer;
  }
  function serialize() {
    // A computed average belongs to the dashboard view, and is rebuilt from the stored grades.
    return JSON.stringify({ ...state, subjects: state.subjects.map(({ id, name, short, topics, scale, target, track, preferredStart, preferredMinutes }) => ({
      id, name, short, topics, scale, target, track, preferredStart, preferredMinutes,
    })) });
  }
  async function send() {
    while (serialize() !== committed) {
      const snapshot = serialize();
      report('Saving your changes…');
      try {
        const response = await fetch('/api/dashboard', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: `{"account":${account},"revision":${revision},"state":${snapshot}}`,
          signal: AbortSignal.timeout(15000),
        });
        if (response.status === 401) {
          if (demo) {
            report('Your sample workspace expired. Return to the home page to start another.');
            return false;
          }
          report('Your session expired. Open the login page in another tab, then retry here.', { again: true });
          return false;
        }
        if (response.status === 403) {
          report('The signed-in account changed. Sign back in to this account, then retry here.', { again: true });
          return false;
        }
        if (response.status === 409) {
          conflict = true;
          report('This account was updated in another tab. Your unsaved changes are still here. Reload to see the saved version.', { newer: true });
          return false;
        }
        if (response.status === 400) {
          report('Seven could not save these changes. Review your entries, then try saving again.', { again: true });
          return false;
        }
        if (!response.ok) throw new Error('Save failed');
        const result = await response.json();
        revision = result.revision;
        committed = snapshot;
      } catch {
        report('Your changes are still here. Check your connection and retry saving.', { again: true });
        return false;
      }
    }
    report('');
    return true;
  }
  function save() {
    if (conflict) return Promise.resolve(false);
    pending ??= send().finally(() => { pending = null; });
    return pending;
  }
  retry.addEventListener('click', save);
  reload.addEventListener('click', (event) => {
    event.preventDefault();
    location.reload();
  });
  addEventListener('beforeunload', (event) => {
    if (serialize() === committed) return;
    event.preventDefault();
    event.returnValue = true;
  });

  function importLegacy() {
    if (state.legacyImported || SevenBrowserData.resetCount) return;
    let old;
    try { old = JSON.parse(localStorage.getItem(SevenBrowserData.legacyStudy)); } catch {}
    if (!old || typeof old !== 'object') return;
    const subjects = LEGACY_SUBJECTS;
    function cleanTime(value) {
      if (typeof value !== 'string') return undefined;
      const padded = value.padStart(5, '0');
      return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(padded) ? padded : undefined;
    }
    function include(subjectId) {
      if (state.subjects.some((subject) => subject.id === subjectId)) return true;
      const subject = subjects.find((item) => item.id === subjectId);
      if (!subject || state.subjects.length >= 24) return false;
      state.subjects.push(subject);
      return true;
    }
    for (const test of Array.isArray(old.tests) ? old.tests.slice(0, 1000) : []) {
      if (typeof test?.what !== 'string' || !test.what.trim() || typeof test.date !== 'string') continue;
      const parsed = new Date(test.date + 'T00:00:00Z');
      if (!Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== test.date || !include(test.subject)) continue;
      const what = test.what.trim().slice(0, 120);
      const time = cleanTime(test.time);
      if (!state.tests.some((t) => t.subject === test.subject && t.date === test.date && t.what === what && t.time === time)
        && state.tests.length < 1500) state.tests.push({ id: id(), subject: test.subject, what, date: test.date, time });
    }
    const date = /^\d{4}-\d{2}-\d{2}$/.test(old.week ?? '') ? new Date(old.week + 'T00:00:00Z') : null;
    if (date?.getUTCDay() === 1 && date.toISOString().slice(0, 10) === old.week && Array.isArray(old.added)) {
      const week = state.weeks[old.week] ??= blankWeek();
      for (const session of old.added.slice(0, 300)) {
        if (!session || typeof session !== 'object') continue;
        const position = old.moves?.[session.id] ?? session;
        const start = cleanTime(position?.start);
        if (!position || !Number.isInteger(position.day) || position.day < 0 || position.day > 6 || !start
          || !Number.isInteger(session.minutes) || session.minutes < 1
          || Number(start.slice(0, 2)) * 60 + Number(start.slice(3)) + session.minutes > 1440
          || typeof session.title !== 'string' || !session.title.trim() || !include(session.subject)) continue;
        const { day } = position;
        const title = session.title.trim().slice(0, 120);
        if (week.added.some((s) => s.subject === session.subject && s.day === day && s.start === start && s.title === title)
          || week.added.length >= 300) continue;
        const key = id();
        week.added.push({ id: key, subject: session.subject, title, day, start, minutes: session.minutes });
        if (Array.isArray(old.done) && old.done.includes(session.id)) week.done.push(key);
        const elapsed = old.rest?.[session.id];
        if (Number.isSafeInteger(elapsed) && elapsed >= 0) week.rest[key] = elapsed;
      }
    }
    state.legacyImported = true;
    save();
  }

  addEventListener('pageshow', (event) => {
    if (event.persisted && serialize() === committed) location.reload();
  });
  return { account, email, demo, state, id, day, monday, blankWeek, save, importLegacy, sessionMinutes, estimateMinutes, resumeNote, dashboardJSON: serialize };
})();

const LEGACY_SUBJECTS = [
    { id: 'gr', name: 'Modern Greek', short: 'Greek', topics: [['Paper 1: guided analysis', 'weak'], ['Paper 1: writing', 'weak'], ['Paper 2: reading', 'weak'],
      ['Paper 2: comparing texts', 'improving'], ['Individual oral', 'solid'], ['HL essay']] },
    { id: 'ma', name: 'Math HL', short: 'Math', topics: [['Functions', 'solid'], ['Exponents & logs', 'weak'], ['Sequences & series', 'solid'], ['Binomial theorem', 'improving'],
      ['Proofs', 'improving'], ['Trigonometry', 'weak'], ['Vectors', 'solid'], ['Calculus']] },
    { id: 'cs', name: 'Computer Science', short: 'CS', topics: [['Hardware & CPU', 'improving'], ['Data representation', 'weak'], ['Operating systems', 'solid'],
      ['Networks', 'improving'], ['Databases'], ['Machine learning', 'weak']] },
    { id: 'ph', name: 'Physics', short: 'Physics', code: 'Phys', topics: [['Kinematics', 'weak'], ['Forces & momentum', 'weak'], ['Work, energy & power', 'improving'],
      ['Thermal energy', 'solid'], ['Gas laws', 'weak'], ['Waves']] },
    { id: 'bm', name: 'Business', short: 'Business', code: 'Biz', topics: [['Marketing', 'improving'], ['Finance & accounts', 'weak'], ['Human resources', 'solid'],
      ['Business strategy', 'solid'], ['Growth', 'improving'], ['Operations']] },
    { id: 'en', name: 'English B', short: 'English', code: 'Eng', topics: [['Paper 1: writing', 'improving'], ['Paper 2: listening', 'improving'], ['Paper 2: reading', 'solid'],
      ['Individual oral', 'solid'], ['Grammar', 'solid'], ['Vocabulary', 'improving']] },
  ];
SevenData.importLegacy();
