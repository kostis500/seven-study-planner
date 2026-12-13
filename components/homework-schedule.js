/* Where Homework puts a study session: the first free time inside the student's study hours, from now until the day
   before it's due (or the day itself, when it's due today), never on top of a session or a busy time. It spreads the
   load: a day that already has three study sessions is passed over while a lighter day before the deadline still has
   room. Works on the saved dashboard, so it sees every week, not just this one. */

const BREAK = 10;
const FULL_DAY = 3;
const pad = (n) => String(n).padStart(2, '0');

export const isoDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const minutesOf = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
export const timeOf = (minutes) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
const dateOf = (text) => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (text, n) => { const d = dateOf(text); d.setDate(d.getDate() + n); return isoDay(d); };
export const daysBetween = (a, b) => Math.round((dateOf(b) - dateOf(a)) / 86400000);
export const dayIndex = (text) => (dateOf(text).getDay() + 6) % 7;            // Monday is 0, as in the saved weeks
export const mondayOf = (text) => addDays(text, -dayIndex(text));

// the sessions on a date, where they are now
const sessionsOn = (state, date) => {
  const week = state.weeks[mondayOf(date)], day = dayIndex(date);
  return week ? week.added.map((s) => ({ ...s, ...week.moves[s.id] })).filter((s) => s.day === day) : [];
};

// what's already on a date: sessions and busy times, as [from, to, title]
export function busyOn(state, date) {
  const week = state.weeks[mondayOf(date)], day = dayIndex(date);
  return [...sessionsOn(state, date), ...(week?.events ?? []).filter((e) => e.day === day)]
    .map((s) => [minutesOf(s.start), minutesOf(s.start) + s.minutes, s.title]);
}

/* items: [{ subject, due, minutes, from? }] in the order to plan them; from is the first day it may go on.
   Returns one { date, start } or null for each: null when there's no subject or due date, or no free time before it's due. */
export function suggest(state, items, { now = new Date(), horizon = 60 } = {}) {
  const today = isoDay(now);
  const soonest = Math.ceil((now.getHours() * 60 + now.getMinutes() + BREAK) / 5) * 5;
  const placed = [];

  function startOn(date, minutes, light) {
    const mine = placed.filter((p) => p.date === date);
    if (light && sessionsOn(state, date).length + mine.length >= FULL_DAY) return null;
    const [open, close] = state.availability[dayIndex(date)].map(minutesOf);
    const taken = [...busyOn(state, date), ...mine.map((p) => [p.from, p.to])];
    let start = date === today ? Math.max(open, soonest) : open;
    while (start + minutes <= close) {
      const clash = taken.find(([a, b]) => start < b + BREAK && a < start + minutes + BREAK);
      if (!clash) return start;
      start = Math.ceil((clash[1] + BREAK) / 5) * 5;
    }
    return null;
  }

  return items.map((item) => {
    if (!item.subject || !item.due || item.due < today) return null;
    const first = item.from && item.from > today ? item.from : today;
    const last = item.due === today ? today : addDays(item.due, -1);
    for (const light of [true, false]) {
      for (let date = first, n = 0; date <= last && n <= horizon; date = addDays(date, 1), n++) {
        const start = startOn(date, item.minutes, light);
        if (start == null) continue;
        placed.push({ date, from: start, to: start + item.minutes });
        return { date, start: timeOf(start) };
      }
    }
    return null;
  });
}
