import '../public/scales.js';
import '../public/catalog.js';
import '../public/planner.js';
import '../public/universities.js';

const scales = globalThis.SevenScales;
const tracks = new Set(globalThis.SevenCatalog.paths.map(({ id }) => id));
const defaultAvailability = () => [
  ...Array.from({ length: 5 }, () => ['16:00', '21:30']),
  ['10:00', '18:00'], ['10:00', '18:00'],
];

export const emptyDashboard = () => ({
  subjects: [], grades: [], tests: [], tasks: [], weeks: {},
  availability: defaultAvailability(), legacyImported: false,
});
const dashboardKeys = new Set([...Object.keys(emptyDashboard()), 'profile', 'studyProgram', 'schoolTimetable']);

export const initialStudyProfile = () => ({
  step: 0, name: '', level: '', goal: '', sessionMinutes: 35,
});

const profileKeys = Object.keys(initialStudyProfile());
const LOOKS = ['classic', 'glasses', 'shades', 'wide', 'sleepy', 'lashes'];   // the eyes in dot-looks.js
const GRADE_KINDS = ['test', 'exam', 'term'];                                  // GRADE_KINDS in sidebar.js

export const initialDashboard = () => ({ ...emptyDashboard(), profile: initialStudyProfile() });

const record = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const time = (value) => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const date = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value;
};
const id = (value) => typeof value === 'string' && /^[\w-]{1,80}$/.test(value);
const rows = (items, max, check) => Array.isArray(items) && items.length <= max
  && items.every((item) => record(item) && id(item.id) && check(item))
  && new Set(items.map((item) => item.id)).size === items.length;
const minute = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
const duration = (row) => integer(row.minutes, 1, 1440)
  && minute(row.start) + row.minutes <= 1440;
const placement = (row) => record(row) && integer(row.day, 0, 6) && time(row.start);
const elapsed = (value) => integer(value, 0, Number.MAX_SAFE_INTEGER);
const topic = (value) => value == null || ['weak', 'improving', 'solid'].includes(value);

// where you'd love to study: a name from the list or typed, its country when known, and how selective it is
function validDream(dream) {
  return record(dream) && Object.keys(dream).every((key) => ['name', 'country', 'tier'].includes(key))
    && text(dream.name, 160) && (dream.country == null || /^[A-Z]{2}$/.test(dream.country))
    && Object.hasOwn(globalThis.SevenUniversities.TIERS, dream.tier);
}

function validStudyProgram(program) {
  if (!record(program) || Object.keys(program).some((key) => key !== 'mode' && key !== 'custom')) return false;
  if (typeof program.mode !== 'string'
    || (program.mode !== 'custom' && !Object.hasOwn(globalThis.SevenPlanner.programPaces, program.mode))) return false;
  if (!Object.hasOwn(program, 'custom')) return program.mode !== 'custom';
  const { custom } = program;
  return record(custom) && Object.keys(custom).length === 2
    && integer(custom.sessionsPerDay, 1, 6)
    && integer(custom.sessionMinutes, 10, 120) && custom.sessionMinutes % 5 === 0;
}

function validWeek(week, subjects) {
  if (!record(week) || !rows(week.added, 300, (s) => placement(s) && duration(s)
    && subjects.has(s.subject) && text(s.title, 120) && topic(s.topic)
    && (!Object.hasOwn(s, 'nextStep') || s.nextStep === '' || text(s.nextStep, 240)))) return false;
  if (!rows(week.events, 300, (event) => placement(event) && duration(event) && text(event.title, 120))) return false;
  const sessions = new Map(week.added.map((s) => [s.id, s]));
  if (!Array.isArray(week.done) || week.done.length > sessions.size || !week.done.every((key) => sessions.has(key))) return false;
  if (!record(week.moves) || !Object.entries(week.moves).every(([key, p]) =>
    sessions.has(key) && placement(p) && duration({ start: p.start, minutes: sessions.get(key).minutes }))) return false;
  if (!record(week.rest) || !Object.entries(week.rest).every(([key, value]) => sessions.has(key) && elapsed(value))) return false;
  if (Object.hasOwn(week, 'feedback')) {
    const done = new Set(week.done);
    if (!record(week.feedback) || !Object.entries(week.feedback).every(([key, rating]) =>
      done.has(key) && !key.startsWith('tg-') && record(rating) && integer(rating.planned, 1, 1440)
      && ['shorter', 'right', 'longer'].includes(rating.choice))) return false;
  }
  const timer = week.timer;
  return timer === null || (record(timer) && sessions.has(timer.id) && !week.done.includes(timer.id)
    && elapsed(timer.spent) && (timer.since === null || elapsed(timer.since)) && date(timer.day));
}

export function validDashboard(state) {
  if (!record(state) || Object.keys(state).some((key) => !dashboardKeys.has(key))
    || typeof state.legacyImported !== 'boolean') return false;
  if (Object.hasOwn(state, 'studyProgram') && !validStudyProgram(state.studyProgram)) return false;
  if (Object.hasOwn(state, 'schoolTimetable')) {
    const timetable = state.schoolTimetable;
    if (!Array.isArray(timetable) || timetable.length !== 7
      || !timetable.every((day) => Array.isArray(day) && day.length <= 16 && day.every((period) =>
        record(period) && Object.keys(period).every((key) => ['title', 'room', 'start', 'end'].includes(key))
        && text(period.title, 80) && (period.room === undefined || text(period.room, 40))
        && ((period.start === undefined && period.end === undefined)
          || (time(period.start) && time(period.end) && period.start < period.end))))) return false;
  }
  if (Object.hasOwn(state, 'profile')) {
    const p = state.profile;
    if (!record(p) || !profileKeys.every((key) => Object.hasOwn(p, key)) || Object.keys(p).some((key) => !profileKeys.includes(key) && !['country', 'look', 'dream'].includes(key))
      || (p.step !== null && !integer(p.step, 0, 4))
      || (p.country != null && !/^[A-Z]{2}$/.test(p.country)) || (p.look != null && !LOOKS.includes(p.look))
      || (p.dream != null && !validDream(p.dream))
      || ![[p.name, 80], [p.level, 160], [p.goal, 80]].every(([value, limit]) => value === '' || text(value, limit))
      || !integer(p.sessionMinutes, 10, 120) || p.sessionMinutes % 5 !== 0) return false;
  }
  if (!rows(state.subjects, 24, (s) => text(s.name, 60) && text(s.short, 60)
    && (s.preferredStart === undefined || time(s.preferredStart))
    && (s.preferredMinutes === undefined || (integer(s.preferredMinutes, 10, 120) && s.preferredMinutes % 5 === 0))
    && (s.track == null || tracks.has(s.track))
    && (s.scale == null || Object.hasOwn(scales.ALL, s.scale)) && (s.target == null || scales.of(s).valid(s.target))
    && Array.isArray(s.topics) && s.topics.length <= 60 && s.topics.every((t) => Array.isArray(t) && text(t[0], 80) && t.length <= 2 && topic(t[1])))) return false;
  const subjects = new Map(state.subjects.map((s) => [s.id, s]));
  const owned = (entry) => subjects.has(entry.subject) && text(entry.what, 120) && date(entry.date);
  if (!rows(state.tests, 1500, (t) => owned(t) && (t.time == null || time(t.time)))) return false;
  if (!rows(state.grades, 3000, (g) => owned(g) && scales.of(subjects.get(g.subject)).valid(g.grade)
    && (g.kind == null || GRADE_KINDS.includes(g.kind)) && Array.isArray(g.topics)
    && g.topics.length <= 60 && g.topics.every((t) => text(t, 80)))) return false;
  if (!rows(state.tasks, 1500, (t) => text(t.title, 120) && typeof t.done === 'boolean'
    && (t.subject === null || subjects.has(t.subject)) && (t.date === null || date(t.date)))) return false;
  if (!Array.isArray(state.availability) || state.availability.length !== 7
    || !state.availability.every((pair) => Array.isArray(pair) && pair.length === 2
      && pair.every(time) && pair[0] <= pair[1])) return false;
  return record(state.weeks) && Object.entries(state.weeks).every(([key, week]) =>
    date(key) && new Date(key + 'T00:00:00Z').getUTCDay() === 1 && validWeek(week, subjects));
}

export function dashboardStore(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS dashboards (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      revision INTEGER NOT NULL,
      state TEXT NOT NULL,
      reset_count INTEGER NOT NULL DEFAULT 0
    ) STRICT;
  `);
  db.exec('BEGIN IMMEDIATE');
  try {
    if (!db.prepare('PRAGMA table_info(dashboards)').all().some(({ name }) => name === 'reset_count')) {
      db.exec('ALTER TABLE dashboards ADD COLUMN reset_count INTEGER NOT NULL DEFAULT 0');
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  const select = db.prepare('SELECT revision, state, reset_count AS resetCount FROM dashboards WHERE user_id = ?');
  const write = db.prepare(`
    INSERT INTO dashboards (user_id, revision, state) VALUES (?, 1, ?)
    ON CONFLICT (user_id) DO UPDATE SET revision = dashboards.revision + 1, state = excluded.state
    WHERE dashboards.revision = ?
    RETURNING revision
  `);
  const reset = db.prepare(`
    INSERT INTO dashboards (user_id, revision, state, reset_count) VALUES (?, 1, ?, 1)
    ON CONFLICT (user_id) DO UPDATE SET revision = dashboards.revision + 1,
      state = excluded.state, reset_count = dashboards.reset_count + 1
  `);
  const get = (userId) => {
    const row = select.get(userId);
    return row ? { revision: row.revision, state: JSON.parse(row.state), resetCount: row.resetCount }
      : { revision: 0, state: emptyDashboard(), resetCount: 0 };
  };
  return {
    get,
    reset(userId) {
      reset.run(userId, JSON.stringify({ ...initialDashboard(), legacyImported: true }));
    },
    save(userId, revision, state) {
      const current = get(userId);
      const json = JSON.stringify(state);
      if (JSON.stringify(current.state) === json) return { revision: current.revision };
      if (current.revision !== revision) return null;
      return write.get(userId, json, revision) ?? null;
    },
  };
}
