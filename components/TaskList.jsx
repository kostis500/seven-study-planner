import { useEffect, useRef, useState } from 'react';

const dateLabel = (value) =>
  new Date(value + 'T12:00').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });

export default function TaskList({ initialTasks, initialSubjects }) {
  const [data, setData] = useState({ tasks: initialTasks, subjects: initialSubjects });
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const form = useRef(null);

  useEffect(() => {
    function refresh() {
      const snapshot = window.Seven?.tasks?.snapshot();
      if (snapshot) {
        setData({ tasks: [...snapshot.tasks], subjects: [...snapshot.subjects] });
        setReady(true);
      }
    }
    document.addEventListener('seven:tasks', refresh);
    document.addEventListener('seven:grades', refresh);
    refresh();
    return () => {
      document.removeEventListener('seven:tasks', refresh);
      document.removeEventListener('seven:grades', refresh);
    };
  }, []);

  useEffect(() => {
    if (editing && !data.tasks.some((task) => task.id === editing)) form.current.reset();
  }, [data.tasks, editing]);

  function submit(event) {
    event.preventDefault();
    const store = window.Seven?.tasks;
    if (!store) return;
    const fields = new FormData(event.currentTarget);
    const title = fields.get('title').trim();
    if (!title) {
      setMessage('Enter a task.');
      return;
    }
    const values = { title, subject: fields.get('subject') || null, date: fields.get('date') || null };
    if (editing) store.update(editing, values);
    else store.add(values);
    form.current.reset();
  }

  function edit(task) {
    setEditing(task.id);
    setMessage('');
    const fields = form.current.elements;
    fields.title.value = task.title;
    fields.subject.value = task.subject ?? '';
    fields.date.value = task.date ?? '';
    fields.title.focus();
  }

  const tasks = [...data.tasks].sort(
    (a, b) => Number(a.done) - Number(b.done) || (a.date ?? '9999').localeCompare(b.date ?? '9999'),
  );

  return (
    <section className="df" aria-labelledby="task-heading">
      <h2 id="task-heading">To do</h2>
      <form
        className="df__form"
        id="task-form"
        ref={form}
        onSubmit={submit}
        onReset={() => {
          setEditing(null);
          setMessage('');
        }}
      >
        <label>
          Task
          <input name="title" maxLength={120} placeholder="What do you need to do?" required />
        </label>
        <label>
          Subject
          <select name="subject" defaultValue="">
            <option value="">No subject</option>
            {data.subjects.map((subject) => (
              <option value={subject.id} key={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Due date
          <input name="date" type="date" />
        </label>
        <div className="df__actions">
          <button type="submit" disabled={!ready}>
            {editing ? 'Save task' : 'Add task'}
          </button>
          <button type="reset" hidden={!editing}>
            Cancel
          </button>
        </div>
        <p className="df__message" role="status" hidden={!message}>
          {message}
        </p>
      </form>
      <ul className="df__list" id="task-list">
        {tasks.map((task) => {
          const subject = data.subjects.find((item) => item.id === task.subject);
          const detail = [subject?.name, task.date && `Due ${dateLabel(task.date)}`]
            .filter(Boolean)
            .join(' · ');
          return (
            <li key={task.id} data-task={task.id} data-done={task.done ? '' : undefined}>
              <div>
                <label>
                  <input
                    type="checkbox"
                    checked={task.done}
                    disabled={!ready}
                    onChange={(event) => {
                      window.Seven.tasks.update(task.id, { done: event.target.checked });
                      const checkbox = event.currentTarget;
                      requestAnimationFrame(() => {
                        if (checkbox.isConnected) checkbox.focus();
                      });
                    }}
                  />
                  <span>{task.title}</span>
                </label>
                {detail ? <small>{detail}</small> : null}
              </div>
              <div>
                <button
                  type="button"
                  disabled={!ready}
                  aria-label={`Edit ${task.title}`}
                  onClick={() => edit(task)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={!ready}
                  aria-label={`Remove ${task.title}`}
                  onClick={() => {
                    window.Seven.tasks.remove(task);
                    form.current.elements.title.focus();
                  }}
                >
                  Remove
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
