import { useEffect, useRef, useState } from 'react';
import { addDays, dayIndex, daysBetween, isoDay, minutesOf, mondayOf, suggest } from './homework-schedule';
import { findDate, readHomework } from '../server/homework-rules.mjs';

/* Homework: pick the lesson, write what the homework is, say when it's due and how big it is, press Add. Seven puts it on
   the To do list and fits study time for it into the plan before it's due; big homework gets two sessions on different
   days. Below, everything still to do, soonest first: tick it off and its planned time is freed, or fit in anything
   that has no time yet. Homework that's already in is never added twice, and every change can be undone. */

const MESSAGE_LIMIT = 6000;
const NO_SESSION = /^(?:bring|sign|return|print|email|send|upload|hand in|turn in|submit|collect|wear|pay)\b/i;
const QUICK = 15;
const WEEK = 7;
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const label = (date, options = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  new Date(`${date}T12:00`).toLocaleDateString('en-GB', options).replace(',', '');
const plain = (text) => text.trim().toLowerCase().replace(/[.!]+$/, '').replace(/\s+/g, ' ');
const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const partOf = (title, n, of) => (of > 1 ? `${title.slice(0, 120 - 14)} (part ${n} of ${of})` : title);
// dashboard-data.js declares SevenData with const, so it's a global name but not a property of window
// eslint-disable-next-line no-undef
const data = () => (typeof SevenData === 'undefined' ? null : SevenData);

function when(due, today) {
  const n = daysBetween(today, due);
  if (n < 0) return n === -1 ? 'was due yesterday' : `was due ${-n} days ago`;
  return n === 0 ? 'due today' : n === 1 ? 'due tomorrow' : `due in ${n} days`;
}

const GROUPS = [
  ['late', 'Late'],
  ['soon', 'Today and tomorrow'],
  ['week', 'This week'],
  ['later', 'Later'],
  ['open', 'No due date'],
];
function groupOf(task, today) {
  if (!task.date) return 'open';
  const n = daysBetween(today, task.date);
  return n < 0 ? 'late' : n <= 1 ? 'soon' : n <= WEEK ? 'week' : 'later';
}

// every session planned for a piece of homework, in any week, with its date
function sessionsFor(state, task) {
  const title = plain(task.title);
  const out = [];
  for (const [week, saved] of Object.entries(state.weeks)) {
    for (const s of saved.added) {
      const t = plain(s.title);
      if (s.subject !== task.subject || (t !== title && !t.startsWith(`${title} (part `))) continue;
      const at = { ...s, ...saved.moves[s.id] };
      out.push({ id: s.id, week, date: addDays(week, at.day), start: at.start, minutes: s.minutes, done: saved.done.includes(s.id), session: { ...s } });
    }
  }
  return out.sort((a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`));
}

// the weekday this lesson's homework is usually due, once two pieces of homework agree on it
function usualDay(state, subject) {
  const days = state.tasks.filter((t) => t.subject === subject && t.date).slice(-12).map((t) => dayIndex(t.date));
  const counts = days.reduce((map, d) => map.set(d, (map.get(d) ?? 0) + 1), new Map());
  const [best] = [...counts].sort((a, b) => b[1] - a[1]);
  return best && best[1] >= 2 ? best[0] : null;
}
const nextWeekday = (today, day) => addDays(today, ((day - dayIndex(today) + 7) % 7) || 7);

/* Saves sessions for a piece of homework: one, or two on different days. Returns what was planned, so it can be undone. */
function plan(store, seven, { subject, title, due, parts }) {
  const today = isoDay(new Date());
  const thisWeek = store.monday();
  const planned = [];
  let from = null;
  parts.forEach((minutes, i) => {
    const [slot] = suggest(store.state, [{ subject, due: due ?? addDays(today, WEEK), minutes, from }]);
    if (!slot) return;
    from = addDays(slot.date, 1);
    const session = { subject, title: partOf(title, i + 1, parts.length), day: dayIndex(slot.date), start: slot.start, minutes };
    const week = mondayOf(slot.date);
    if (week === thisWeek) {
      const made = seven.study.add(session);
      planned.push({ ...slot, week, id: made.id, session: { ...session, id: made.id } });
    } else {
      const saved = (store.state.weeks[week] ??= store.blankWeek());
      const id = store.id();
      saved.added.push({ ...session, id });
      planned.push({ ...slot, week, id, session: { ...session, id } });
    }
  });
  return planned;
}

function unplan(store, seven, sessions) {
  const thisWeek = store.monday();
  for (const s of sessions) {
    if (s.week === thisWeek) seven.study.remove({ id: s.id });
    else if (store.state.weeks[s.week]) {
      const week = store.state.weeks[s.week];
      week.added = week.added.filter((x) => x.id !== s.id);
      week.done = week.done.filter((x) => x !== s.id);
      delete week.moves[s.id];
      delete week.rest[s.id];
    }
  }
}

function replan(store, seven, sessions) {
  const thisWeek = store.monday();
  for (const s of sessions) {
    if (s.week === thisWeek) seven.study.add(s.session);
    else (store.state.weeks[s.week] ??= store.blankWeek()).added.push(s.session);
  }
}

const whereText = (planned) => planned.map((p) => `${label(p.date)} at ${p.start}`).join(' and ');

export default function HomeworkInbox({ initialSubjects }) {
  const [subjects, setSubjects] = useState(initialSubjects);
  const [subject, setSubject] = useState(initialSubjects.length === 1 ? initialSubjects[0].id : '');
  const [text, setText] = useState('');
  const [due, setDue] = useState('');
  const [dueSaid, setDueSaid] = useState('');           // the words a due date was read from
  const [dueTouched, setDueTouched] = useState(false);
  const [size, setSize] = useState('normal');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);                 // { text, undo? }
  const [ready, setReady] = useState(false);
  const [, setVersion] = useState(0);
  const box = useRef(null);
  const lesson = useRef(null);
  const refresh = () => setVersion((v) => v + 1);

  useEffect(() => {
    const update = () => { if (data()) { setSubjects([...data().state.subjects]); setReady(true); refresh(); } };
    document.addEventListener('seven:tasks', update);
    document.addEventListener('seven:grades', update);
    addEventListener('hashchange', update);
    update();
    return () => {
      document.removeEventListener('seven:tasks', update);
      document.removeEventListener('seven:grades', update);
      removeEventListener('hashchange', update);
    };
  }, []);

  const today = isoDay(new Date());
  const store = ready ? data() : null;
  const lengthFor = (id) => store ? (store.estimateMinutes?.(id) ?? store.sessionMinutes()) : 35;
  const length = lengthFor(subject);
  const name = (id) => subjects.find((s) => s.id === id)?.name ?? '';
  const short = (id) => subjects.find((s) => s.id === id)?.short ?? name(id);

  // a due date in the words fills in Due, until the student picks one themselves
  function write(value) {
    setText(value);
    if (note && !note.undo) setNote(null);
    if (dueTouched) return;
    const found = value.trim() ? findDate(value, today) : null;
    setDue(found?.date ?? '');
    setDueSaid(found?.words ?? '');
  }
  function pickDue(value) {
    setDue(value);
    setDueSaid('');
    setDueTouched(Boolean(value));
  }

  const usual = store && subject ? usualDay(store.state, subject) : null;
  const choices = [
    ['Tomorrow', addDays(today, 1)],
    ...(usual != null ? [[`Next ${short(subject)} lesson`, nextWeekday(today, usual)]] : []),
    ['In a week', addDays(today, WEEK)],
  ].filter(([, date], i, all) => all.findIndex(([, d]) => d === date) === i);

  const sizes = [
    ['quick', 'Quick', `${QUICK} min`],
    ['normal', 'Normal', `${length} min`],
    ['big', 'Big', `2 × ${length} min`],
  ];

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const seven = window.Seven;
    const words = text.trim();
    if (!subject) { setNote({ text: 'Pick the lesson first.' }); lesson.current.focus(); return; }
    if (!words) { setNote({ text: 'Write what the homework is.' }); box.current.focus(); return; }
    if (!store || !seven?.tasks || !seven?.study) { setNote({ text: 'The dashboard is still loading. Try again in a moment.' }); return; }
    if (due && due < today) { setNote({ text: 'That due date has passed. Pick another one.' }); return; }

    // one line is read here and now; a pasted message with several tasks goes to the server (and Claude)
    let found;
    if (words.length <= 160 && !words.includes('\n')) found = readHomework(words, { today, subjects: [] }).tasks;
    else {
      setBusy(true);
      setNote({ text: 'Reading the homework…' });
      try {
        const response = await fetch('/api/inbox', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Seven-Account': String(store.account) },
          body: JSON.stringify({ text: words, today }),
          signal: AbortSignal.timeout(90_000),
        });
        const answer = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(answer.error || 'Seven couldn’t add that. Try again.');
        found = answer.tasks;
      } catch (failure) {
        setBusy(false);
        setNote({ text: failure.name === 'TimeoutError' ? 'That took too long. Try again.' : failure.message });
        return;
      }
    }
    if (!found.length) {
      const said = findDate(words, today)?.words;
      const title = (said ? words.replace(said, '').replace(/\s*(?:,|-)?\s*(?:due|by|for|before|on)?\s*$/i, '') : words).replace(/\s+/g, ' ').trim();
      found = [{ title: (title || words).slice(0, 120), due: null, minutes: null }];
    }

    const state = store.state;
    const added = [], skipped = [];
    for (const task of found) {
      const title = task.title.trim().slice(0, 120);
      const date = (dueTouched ? due : task.due ?? due) || null;
      if (state.tasks.some((t) => !t.done && t.subject === subject && plain(t.title) === plain(title))) { skipped.push(title); continue; }
      const saved = seven.tasks.add({ title, subject, date: date && date >= today ? date : null });
      const minutes = size === 'quick' ? QUICK : task.minutes ?? lengthFor(subject);
      const planned = NO_SESSION.test(title) || sessionsFor(state, saved).length ? []
        : plan(store, seven, { subject, title, due: saved.date, parts: size === 'big' ? [minutes, minutes] : [minutes] });
      added.push({ task: saved, planned });
    }
    store.save();

    let message;
    if (!added.length) message = skipped.length === 1 ? 'That homework is already in.' : 'All of that is already in.';
    else if (added.length === 1) {
      const [{ task, planned }] = added;
      message = `Added “${task.title}”${task.date ? `, ${when(task.date, today)}` : ''}. ${planned.length ? `Planned ${whereText(planned)}.` : NO_SESSION.test(task.title) ? 'It’s on your To do list.' : 'No free study time before it’s due, so it’s on your To do list.'}`;
    } else {
      const sessions = added.reduce((n, a) => n + a.planned.length, 0);
      message = `Added ${added.length} pieces of homework and planned ${sessions === 1 ? 'one session' : `${sessions} sessions`}.`;
    }
    if (added.length && skipped.length) message += ` ${skipped.length === 1 ? 'One was' : `${skipped.length} were`} already in.`;
    setNote({
      text: message,
      undo: added.length ? () => {
        for (const a of added) { unplan(store, seven, a.planned); seven.tasks.remove(a.task); }
        store.save();
        return added.length === 1 ? `Removed “${added[0].task.title}”.` : `Removed ${added.length} pieces of homework.`;
      } : null,
    });
    setText('');
    setDue('');
    setDueSaid('');
    setDueTouched(false);
    setSize('normal');
    setBusy(false);
    refresh();
    box.current.focus();
  }

  function finish(task) {
    const seven = window.Seven;
    // the time planned for it that hasn't come yet is free again
    const later = sessionsFor(store.state, task).filter((s) => !s.done && (s.date > today || (s.date === today && minutesOf(s.start) > nowMinutes())));
    unplan(store, seven, later);
    seven.tasks.update(task.id, { done: true });
    store.save();
    setNote({
      text: `“${task.title}” done${later.length ? `, and ${later.length === 1 ? 'its session is' : 'its sessions are'} free again` : ''}.`,
      undo: () => {
        replan(store, seven, later);
        seven.tasks.update(task.id, { done: false });
        store.save();
        return `“${task.title}” is back on your list.`;
      },
    });
    refresh();
  }

  function fitIn(task) {
    const seven = window.Seven;
    // late homework gets the first free time there is, today or tomorrow
    const late = task.date && task.date < today;
    const planned = plan(store, seven, { subject: task.subject, title: task.title, due: late ? addDays(today, 1) : task.date, parts: [lengthFor(task.subject)] });
    store.save();
    setNote(planned.length
      ? { text: `Planned “${task.title}” ${whereText(planned)}.`, undo: () => { unplan(store, seven, planned); store.save(); return 'Session removed.'; } }
      : { text: late ? 'No free study time today or tomorrow. Free up some time in This week.' : task.date ? `No free study time before “${task.title}” is due. Free up some time in This week, or do it now.` : 'No free study time in the coming week.' });
    refresh();
  }

  if (!subjects.length) {
    return <p>Add your lessons in <a href="#settings">Settings</a> first, then add homework here.</p>;
  }

  const open = store ? store.state.tasks.filter((t) => !t.done && t.subject) : [];
  const sorted = [...open].sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'));
  const groups = GROUPS.map(([key, title]) => [key, title, sorted.filter((t) => groupOf(t, today) === key)]).filter(([, , list]) => list.length);

  return (
    <>
      <form className="ib__form" onSubmit={submit} aria-busy={busy}>
        <div className="ib__row">
          <label className="ib__field">
            Lesson
            <select ref={lesson} value={subject} onChange={(e) => { setSubject(e.target.value); if (note && !note.undo) setNote(null); }}>
              <option value="" disabled>Pick a lesson</option>
              {subjects.map((s) => <option value={s.id} key={s.id}>{s.name}</option>)}
            </select>
          </label>
        </div>

        <label className="ib__field">
          Homework
          <textarea
            ref={box}
            rows={2}
            maxLength={MESSAGE_LIMIT}
            value={text}
            readOnly={busy}
            placeholder="Worksheet 4B, questions 1–12"
            onChange={(e) => write(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e); }}
            onPaste={(e) => {
              const kinds = [...e.clipboardData.items].map((entry) => entry.kind);
              if (kinds.includes('file') && !e.clipboardData.getData('text/plain').trim()) {
                e.preventDefault();
                setNote({ text: 'Paste the words of the homework, not a picture.' });
              }
            }}
          />
        </label>

        <fieldset className="ib__choose">
          <legend>Due</legend>
          <div className="ib__chips">
            {choices.map(([text, date]) => (
              <button type="button" key={text} className="ib__chip" aria-pressed={due === date} onClick={() => pickDue(due === date ? '' : date)}>
                {text} <span>{label(date)}</span>
              </button>
            ))}
            <label className="ib__chip ib__date" data-on={due && !choices.some(([, d]) => d === due) ? '' : undefined}>
              <span className="sb__sr">Due date</span>
              <input type="date" value={due} min={today} onChange={(e) => pickDue(e.target.value)} />
            </label>
          </div>
          <p className="ib__hint">
            {due
              ? <>{dueSaid ? <>Read from “{dueSaid}”: </> : null}{label(due, { weekday: 'long', day: 'numeric', month: 'long' })}, {when(due, today)}.{' '}
                  <button type="button" className="ib__link" onClick={() => { setDue(''); setDueSaid(''); setDueTouched(true); }}>No due date</button></>
              : 'No due date: it gets time in the coming week.'}
          </p>
        </fieldset>

        <fieldset className="ib__choose">
          <legend>How big is it?</legend>
          <div className="ib__chips">
            {sizes.map(([key, text, detail]) => (
              <button type="button" key={key} className="ib__chip" aria-pressed={size === key} onClick={() => setSize(key)}>
                {text} <span>{detail}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="ib__go">
          <button type="submit" disabled={busy}>{busy ? 'Adding…' : 'Add homework'}</button>
        </div>
        <p className="ib__note" role="status" hidden={!note}>
          {note?.text}
          {note?.undo ? (
            <>
              {' '}
              <button type="button" className="ib__link" onClick={() => { const said = note.undo(); setNote({ text: said }); refresh(); }}>Undo</button>
            </>
          ) : null}
        </p>
      </form>

      {store ? (
        <section className="ib__todo" aria-labelledby="ib-todo">
          <h2 id="ib-todo">Still to do {open.length ? <span>{open.length}</span> : null}</h2>
          {!open.length ? <p className="ib__empty">Nothing left. Add homework above when you get some.</p> : null}
          {groups.map(([key, title, list]) => (
            <div className="ib__group" data-group={key} key={key}>
              <h3>{title}</h3>
              <ul>
                {list.map((task) => {
                  const sessions = sessionsFor(store.state, task);
                  const next = sessions.find((s) => !s.done && (s.date > today || (s.date === today && minutesOf(s.start) + s.minutes > nowMinutes())));
                  const all = sessions.length, done = sessions.filter((s) => s.done).length;
                  return (
                    <li key={task.id}>
                      <label className="ib__tick">
                        <input type="checkbox" onChange={() => finish(task)} />
                        <span className="sb__sr">Done: {task.title}</span>
                      </label>
                      <div className="ib__what">
                        <b>{task.title}</b>
                        <small>
                          {name(task.subject)}
                          {task.date ? <> · <span className="ib__when">{when(task.date, today)}</span> ({label(task.date)})</> : null}
                        </small>
                        <small>
                          {next
                            ? `${next.date === today ? 'Today' : label(next.date)} at ${next.start}, ${next.minutes} min${all > 1 ? ` · ${done} of ${all} sessions done` : ''}`
                            : all && done === all
                              ? 'Studied. Tick it off when it’s handed in.'
                              : NO_SESSION.test(task.title) ? 'Nothing to plan' : 'No study time planned'}
                        </small>
                      </div>
                      {!next && !(all && done === all) && !NO_SESSION.test(task.title) ? (
                        <button type="button" className="ib__fit" onClick={() => fitIn(task)}>Fit it in</button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      ) : null}
    </>
  );
}
