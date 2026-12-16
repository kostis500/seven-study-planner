(() => {
  const { $, make, minutes, weekday, study, week, calendar, subjectOf } = window.Seven;
  const { state, id, day, save, sessionMinutes, estimateMinutes } = SevenData;
  const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const cleanLines = (value) => [...new Set(value.split('\n').map((line) => line.trim()).filter(Boolean))];
  const validTopics = (topics) => topics.length <= 60 && topics.every((topic) => topic.length <= 80);
  const fields = (form) => form.elements;
  const button = (text, run, label) => {
    const control = make('button', { type: 'button', textContent: text });
    if (label) control.setAttribute('aria-label', label);
    control.addEventListener('click', run);
    return control;
  };
  function tell(form, text) {
    const message = $('.df__message', form);
    message.textContent = text; message.hidden = !text;
  }
  function options(select, placeholder, optional = false) {
    select.replaceChildren(make('option', { value: '', textContent: placeholder, disabled: !optional }),
      ...state.subjects.map((s) => make('option', { value: s.id, textContent: s.name })));
    select.value = '';
  }
  async function submit(form, run, after) {
    const control = $('button[type="submit"]', form);
    if (control.disabled) return;
    control.disabled = true;
    try {
      if (await run()) after?.();
    } finally { control.disabled = false; }
  }

  // The React task list and Dot share the dashboard's existing save queue.
  const notifyTasks = () => document.dispatchEvent(new Event('seven:tasks'));
  const saveTasks = () => { notifyTasks(); return save(); };
  window.Seven.tasks = {
    snapshot: () => ({ tasks: state.tasks, subjects: state.subjects }),
    add(values) {
      const task = { ...values, id: id(), done: false };
      state.tasks.push(task);
      saveTasks();
      return task;
    },
    update(taskId, changes) {
      const task = state.tasks.find(entry => entry.id === taskId);
      if (task) {
        Object.assign(task, changes);
        saveTasks();
      }
    },
    remove(task) {
      const index = state.tasks.findIndex(entry => entry.id === task.id);
      if (index >= 0) {
        state.tasks.splice(index, 1);
        saveTasks();
      }
    },
  };
  notifyTasks();

  const weekForm = $('#week-form'), wf = fields(weekForm), eventList = $('#event-list');
  const weekSubmit = $('button[type="submit"]', weekForm), weekCancel = $('button[type="reset"]', weekForm);
  let editingWeekItem = null, customWeekMinutes = false;
  function suggestWeekMinutes() {
    if (editingWeekItem || customWeekMinutes) return;
    const suggested = String(wf.kind.value === 'event' ? sessionMinutes() : estimateMinutes(wf.subject.value));
    if (wf.minutes.value !== suggested) wf.minutes.value = suggested;
  }
  function editWeek(item) {
    editingWeekItem = item;
    $('#week-entry').open = true;
    wf.kind.value = item.subject ? 'study' : 'event';
    wf.kind.disabled = true;
    weekFields();
    wf.subject.value = item.subject ?? '';
    wf.title.value = item.title; wf.day.value = item.day; wf.start.value = item.start; wf.minutes.value = item.minutes;
    weekSubmit.textContent = 'Save changes'; weekCancel.hidden = false;
    wf.title.focus();
  }
  window.Seven.planner = { edit: editWeek };
  weekForm.addEventListener('reset', (event) => {
    event.preventDefault();
    editingWeekItem = null;
    customWeekMinutes = false;
    wf.kind.disabled = false;
    wf.title.value = ''; wf.start.value = ''; wf.day.value = weekday();
    weekSubmit.textContent = 'Add to week'; weekCancel.hidden = true;
    weekFields();
  });
  options(wf.subject, 'Choose a subject');
  function weekFields() {
    const busy = wf.kind.value === 'event';
    wf.subject.disabled = busy; wf.subject.required = !busy;
    wf.subject.closest('label').hidden = busy;
    suggestWeekMinutes();
    if (!busy && !state.subjects.length) tell(weekForm, 'Add a subject in Settings before planning a study session.');
    else tell(weekForm, '');
  }
  function weekDays() {
    const current = wf.day.value;
    wf.day.replaceChildren(...names.map((name, i) => make('option', { value: i, textContent: name })));
    wf.day.value = current || String(weekday());
  }
  function showEvents() {
    eventList.replaceChildren(...PLAN.week.events.map((event) => make('li', {},
      make('span', {}, make('b', { textContent: event.title }), make('small', { textContent: `${names[event.day]} at ${event.start}, ${event.minutes} min` })),
      make('div', {}, button('Edit', () => editWeek(event), `Edit busy time ${event.title}`),
        button('Remove', () => {
          if (editingWeekItem?.id === event.id) weekForm.reset();
          calendar.remove(event); wf.title.focus();
        }, `Remove busy time ${event.title}`)))));
  }
  wf.kind.addEventListener('change', weekFields);
  wf.subject.addEventListener('change', suggestWeekMinutes);
  wf.minutes.addEventListener('input', () => { customWeekMinutes = true; });
  weekDays(); weekFields(); showEvents();
  let currentWeek = SevenData.monday(), events = JSON.stringify(PLAN.week.events);
  document.addEventListener('seven:study', () => {
    suggestWeekMinutes();
    if (currentWeek !== SevenData.monday()) { currentWeek = SevenData.monday(); weekDays(); }
    const next = JSON.stringify(PLAN.week.events);
    if (events !== next) { events = next; showEvents(); }
  });
  weekForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = wf.title.value.trim(), start = wf.start.value, duration = Number(wf.minutes.value), which = Number(wf.day.value);
    const from = minutes(start), busy = wf.kind.value === 'event', subject = wf.subject.value;
    if (!title || !start || !Number.isInteger(which) || which < 0 || which > 6 || !Number.isInteger(duration)
      || duration < 5 || duration > 720 || from + duration > 1440) return tell(weekForm, 'Enter a title and a time that ends before midnight.');
    if (!busy && !subjectOf(subject)) return tell(weekForm, 'Choose a subject or add one in Settings.');
    if ([...week.all, ...week.events].some((item) => item.id !== editingWeekItem?.id && item.day === which && from < item.to && item.from < from + duration)) {
      return tell(weekForm, 'That time overlaps something already on the week. Choose another time.');
    }
    const values = { title, day: which, start, minutes: duration };
    if (editingWeekItem) {
      const updated = busy ? calendar.update(editingWeekItem, values) : study.update(editingWeekItem, { ...values, subject });
      if (!updated) return tell(weekForm, 'This item is no longer on the week. Cancel to add a new one.');
      weekForm.reset();
      tell(weekForm, `${title} updated.`);
    } else {
      if (busy) calendar.add(values);
      else study.add({ ...values, subject });
      wf.title.value = '';
      tell(weekForm, `${title} added to ${names[which]}.`);
    }
  });

  const gradeForm = $('#grade-form'), gf = fields(gradeForm);
  let gradeBeingEdited = null;
  gradeForm.hidden = !state.subjects.length;
  $('#grade-empty').hidden = Boolean(state.subjects.length);
  options(gf.subject, 'Choose a subject');
  gf.date.value = gf.date.max = day();
  // the grade is typed the way that subject is graded: a number in its range, or a letter from a list
  function gradeField() {
    const subject = subjectOf(gf.subject.value), scale = SevenScales.of(subject ?? state.subjects[0]), letters = Boolean(scale.letters);
    $('.df__grade-label', gradeForm).textContent = subject ? `Grade (${scale.range})` : 'Grade';
    gf.grade.closest('label').hidden = gf.grade.disabled = letters;
    gf.letter.closest('label').hidden = gf.letter.disabled = !letters;
    if (letters) gf.letter.replaceChildren(...[...scale.letters].reverse().map((letter) => make('option', { value: letter, textContent: letter })));
    return scale;
  }
  gf.subject.addEventListener('change', gradeField);
  // tests, exams and term grades all count; the example name follows the type
  const EXAMPLES = { test: 'Unit 3 test', exam: 'Mock exam, Paper 1', term: 'Autumn term' };
  const kindField = () => { gf.what.placeholder = EXAMPLES[gf.kind.value] ?? EXAMPLES.test; };
  gf.kind.addEventListener('change', kindField);
  gradeForm.addEventListener('reset', () => setTimeout(() => { gradeField(); kindField(); }));
  function gradesChanged() {
    document.dispatchEvent(new Event('seven:grades'));
    return save();
  }
  const grades = {
    add(values) {
      const grade = { ...values, id: id() };
      state.grades.push(grade); gradesChanged();
      return grade;
    },
    remove(grade) {
      const index = state.grades.findIndex((item) => item.id === grade.id);
      if (index < 0) return;
      state.grades.splice(index, 1); gradesChanged();
    },
    edit(grade) {
      gradeBeingEdited = grade;
      location.hash = 'new-grade';
      gf.subject.value = grade.subject; gf.what.value = grade.what; gf.date.value = grade.date;
      gf.kind.value = grade.kind ?? 'test'; kindField();
      const scale = gradeField();
      (scale.letters ? gf.letter : gf.grade).value = scale.show(grade.grade).replace('%', ''); gf.topics.value = grade.topics.join('\n');
      tell(gradeForm, 'Editing a saved grade.');
      requestAnimationFrame(() => gf.what.focus());
    },
  };
  window.Seven.grades = grades;
  addEventListener('hashchange', (e) => {
    if (location.hash === '#new-grade') {
      // from a subject's page, the grade is for that subject
      const from = new URL(e.oldURL).hash;
      if (!gradeBeingEdited && from.startsWith('#subject/') && subjectOf(from.slice(9))) { gf.subject.value = from.slice(9); gradeField(); }
      return;
    }
    gradeBeingEdited = null; gradeForm.reset(); gf.date.value = day(); tell(gradeForm, '');
  });
  gradeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const what = gf.what.value.trim(), topics = cleanLines(gf.topics.value), scale = SevenScales.of(subjectOf(gf.subject.value)), grade = scale.read((scale.letters ? gf.letter : gf.grade).value);
    if (!subjectOf(gf.subject.value) || !what || !gf.date.value || grade == null || !validTopics(topics)) {
      return tell(gradeForm, !gf.subject.value ? 'Choose a subject.' : grade == null ? `Enter a grade from ${scale.range}${scale.step < 1 || scale.step > 1 ? `, in steps of ${scale.step}` : ''}.` : 'Enter an assessment and a date. Use up to 60 topics of 80 characters each.');
    }
    const values = { subject: gf.subject.value, kind: gf.kind.value, what, date: gf.date.value, grade, topics };
    if (gradeBeingEdited) { Object.assign(gradeBeingEdited, values); gradesChanged(); }
    else grades.add(values);
    location.hash = 'grades';
  });

  const subjectForm = $('#subject-form'), sf = fields(subjectForm), subjectList = $('#subject-list');
  let subjectBeingEdited = null;
  $('.db__account-name').textContent = SevenData.email;
  $('#settings-download').addEventListener('click', () => {
    const data = new Blob([SevenData.dashboardJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(data);
    const link = make('a', { href: url, download: `seven-study-data-${day()}.json` });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  // how it's graded, and what you're aiming for on that scale
  sf.scale.append(...Object.values(SevenScales.ALL).map((scale) => make('option', { value: scale.id, textContent: scale.name })));
  const usualScale = () => (!state.profile?.level || /\bIB\b/.test(state.profile.level) ? 'ib' : 'percent');
  function targets(value = null) {
    const scale = SevenScales.ALL[sf.scale.value], list = [...new Set([...scale.aims, ...(scale.valid(value) ? [value] : [])])].sort((a, b) => b - a);
    sf.target.replaceChildren(make('option', { value: '', textContent: 'No goal yet' }), ...list.map((aim) => make('option', { value: aim, textContent: scale.show(aim) })));
    sf.target.value = scale.valid(value) ? String(value) : '';
  }
  sf.scale.addEventListener('change', () => targets());
  const resetSubject = () => {
    subjectBeingEdited = null;
    sf.scale.disabled = false;
    setTimeout(() => { sf.scale.value = usualScale(); targets(); });
    $('button[type="submit"]', subjectForm).textContent = 'Add subject';
    $('button[type="reset"]', subjectForm).hidden = true; tell(subjectForm, '');
  };
  function showSubjects() {
    subjectList.replaceChildren(...state.subjects.map((subject) => {
      const edit = button('Edit', () => {
        subjectBeingEdited = subject;
        sf.name.value = subject.name; sf.short.value = subject.short; sf.topics.value = subject.topics.map(([name]) => name).join('\n');
        sf.scale.value = SevenScales.of(subject).id; targets(subject.target);
        // grades already written down keep their scale
        sf.scale.disabled = state.grades.some((grade) => grade.subject === subject.id);
        $('button[type="submit"]', subjectForm).textContent = 'Save subject';
        tell(subjectForm, sf.scale.disabled ? 'To change how it’s graded, remove its grades first.' : '');
        $('button[type="reset"]', subjectForm).hidden = false; sf.name.focus();
      }, `Edit ${subject.name}`);
      const remove = button('Remove', async () => {
        const used = [state.tests, state.grades, state.tasks, ...Object.values(state.weeks).map((w) => w.added)]
          .some((items) => items.some((item) => item.subject === subject.id));
        if (used) return tell(subjectForm, 'This subject has saved records. Remove those records before removing the subject.');
        state.subjects.splice(state.subjects.indexOf(subject), 1);
        showSubjects(); subjectForm.reset();
        if (await save()) location.reload();
      }, `Remove ${subject.name}`);
      return make('li', {}, make('span', { textContent: subject.name }), make('div', {}, edit, remove));
    }));
  }
  // a name Seven knows brings its short name and topics along, unless you've typed your own
  $('#subject-names').append(...window.SevenCatalog.names().map((value) => make('option', { value })));
  sf.name.addEventListener('input', () => {
    const known = window.SevenCatalog.find(sf.name.value.trim());
    if (!known || subjectBeingEdited) return;
    const { short, topics, scale } = window.SevenCatalog.subjectAt(known.item, known.level, state.profile?.country);
    if (sf.scale.value !== scale) { sf.scale.value = scale; targets(); }
    sf.short.value ||= short;
    sf.topics.value ||= topics.map(([topic]) => topic).join('\n');
  });
  subjectForm.addEventListener('reset', resetSubject);
  subjectForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = sf.name.value.trim(), short = sf.short.value.trim() || name, topics = cleanLines(sf.topics.value);
    if (!name || !validTopics(topics)) return tell(subjectForm, 'Enter a name and up to 60 topics of 80 characters each.');
    if (state.subjects.some((s) => s !== subjectBeingEdited && s.name.toLowerCase() === name.toLowerCase())) return tell(subjectForm, 'You already have a subject by that name.');
    if (!subjectBeingEdited && state.subjects.length >= 24) return tell(subjectForm, 'You can save up to 24 subjects.');
    const scale = sf.scale.value, target = sf.target.value === '' ? undefined : Number(sf.target.value);
    const track = window.SevenDotCurriculum.courseOf({ name, scale }, state.profile)?.track;
    submit(subjectForm, () => {
      const existing = subjectBeingEdited;
      const topicRows = topics.map((title) => existing?.topics.find(([name]) => name === title) ?? [title]);
      if (existing) {
        if (existing.name.toLowerCase() !== name.toLowerCase()) existing.track = track;
        Object.assign(existing, { name, short, topics: topicRows, scale, target });
      }
      else {
        const subject = { id: id(), name, short, topics: topicRows, scale, target, track };
        state.subjects.push(subject); subjectBeingEdited = subject;
      }
      return save();
    }, () => location.reload());
  });
  showSubjects();
  sf.scale.value = usualScale(); targets();

  const preferences = $('#study-preferences-form'), pf = fields(preferences);
  options(pf.subject, 'Choose a subject');
  preferences.hidden = !state.subjects.length;
  const preferenceSubject = () => state.subjects.find((s) => s.id === pf.subject.value);
  function showPreferences() {
    const subject = preferenceSubject();
    pf.preferredStart.value = subject?.preferredStart ?? '';
    pf.preferredMinutes.value = subject?.preferredMinutes ?? '';
    tell(preferences, '');
    suggestWeekMinutes();
  }
  pf.subject.addEventListener('change', showPreferences);
  document.addEventListener('seven:preferences', showPreferences);
  preferences.addEventListener('submit', (event) => {
    event.preventDefault();
    const subject = preferenceSubject();
    if (!subject) return;
    submit(preferences, () => {
      subject.preferredStart = pf.preferredStart.value || undefined;
      subject.preferredMinutes = pf.preferredMinutes.value ? Number(pf.preferredMinutes.value) : undefined;
      document.dispatchEvent(new Event('seven:preferences'));
      return save();
    }, () => tell(preferences, 'Subject preferences saved.'));
  });

  const profileForm = $('#profile-form');
  const profileFields = fields(profileForm);
  for (const key of ['name', 'level', 'goal']) profileFields.namedItem(key).value = state.profile?.[key] ?? '';
  profileFields.sessionMinutes.value = sessionMinutes();
  profileFields.country.append(make('option', { value: '', textContent: 'Not set' }), ...window.SevenCatalog.countries.map(({ code, name }) => make('option', { value: code, textContent: name })));
  profileFields.country.value = state.profile?.country ?? '';
  $('.df__looks div', profileForm).append(...window.SevenLooks.LIST.map(([value, name]) => {
    const face = make('span'); face.innerHTML = window.SevenLooks.portrait(value);
    return make('label', {}, make('input', { type: 'radio', name: 'look', value, checked: value === (state.profile?.look ?? 'classic') }), face, make('small', { textContent: name }));
  }));
  profileForm.addEventListener('submit', (event) => {
    event.preventDefault();
    tell(profileForm, '');
    submit(profileForm, () => {
      state.profile = {
        ...state.profile,
        step: null,
        name: profileFields.namedItem('name').value.trim(),
        level: profileFields.level.value.trim(),
        goal: profileFields.goal.value.trim(),
        sessionMinutes: Number(profileFields.sessionMinutes.value),
        look: profileFields.namedItem('look').value,
        country: profileFields.country.value || undefined,
      };
      suggestWeekMinutes();
      return save();
    }, () => tell(profileForm, 'Study profile saved.'));
  });

  const programForm = $('#study-program-form');
  const { mode, sessionsPerDay, sessionMinutes: programMinutes } = fields(programForm);
  const savedProgram = state.studyProgram;
  mode.value = savedProgram?.mode ?? 'normal';
  sessionsPerDay.value = savedProgram?.custom?.sessionsPerDay ?? SevenPlanner.programPaces.normal;
  programMinutes.value = savedProgram?.custom?.sessionMinutes ?? sessionMinutes();
  function showProgramFields() {
    for (const input of [sessionsPerDay, programMinutes]) {
      input.closest('label').hidden = input.disabled = mode.value !== 'custom';
    }
  }
  showProgramFields();
  programForm.addEventListener('input', () => tell(programForm, ''));
  mode.addEventListener('change', showProgramFields);
  programForm.addEventListener('submit', (event) => {
    event.preventDefault();
    tell(programForm, '');
    submit(programForm, () => {
      const program = { ...state.studyProgram, mode: mode.value };
      if (mode.value === 'custom') {
        program.custom = { sessionsPerDay: sessionsPerDay.valueAsNumber, sessionMinutes: programMinutes.valueAsNumber };
      }
      state.studyProgram = program;
      return save();
    }, () => tell(programForm, 'Study program saved.'));
  });

  /* dream university: pick one, see what it would change, save it. Goals and pace only ever go up, and
     removing it leaves them as they are. universities.js knows the places and what each asks for. */
  const universities = window.SevenUniversities;
  const dreamForm = $('#dream-form'), dreamSearch = $('#dream-search'), dreamTier = fields(dreamForm).tier;
  const dreamChanges = $('.df__dream-changes', dreamForm), dreamRemove = $('.df__dream-remove', dreamForm);
  let dream = state.profile?.dream ?? null;
  // what's in the box: the place picked, or a name typed that isn't on the list
  const dreamTyped = () => {
    const name = dreamSearch.value.trim().replace(/\s+/g, ' ');
    if (!name) return null;
    if (dream && name === dream.name) return dream;
    const country = state.profile?.country;
    return { name, ...(country ? { country } : {}), tier: dreamTier.value || 'standard' };
  };
  function writeDream() {
    const chosen = dreamTyped(), saved = state.profile?.dream;
    dreamTier.closest('label').hidden = !chosen;
    if (chosen) dreamTier.value = chosen.tier;
    dreamRemove.hidden = !saved;
    const list = chosen ? universities.changes(state, chosen) : [];
    const same = saved && chosen && saved.name === chosen.name && saved.tier === chosen.tier;
    dreamChanges.hidden = !chosen || (same && !list.length);
    $('ul', dreamChanges).replaceChildren(...list.map(({ text }) => make('li', { textContent: text })));
    $('ul', dreamChanges).hidden = !list.length;
    let note = $('p', dreamChanges);
    if (!note) { note = make('p'); dreamChanges.append(note); }
    note.hidden = list.length > 0;
    note.textContent = 'Your goals and pace already match. Nothing else changes.';
  }
  dreamSearch.value = dream?.name ?? '';
  universities.picker({
    input: dreamSearch,
    list: $('#dream-options'),
    country: () => state.profile?.country ?? '',
    pick(place) { dream = place; tell(dreamForm, ''); writeDream(); },
  });
  // typing a new name starts it again from standard entry, until one is picked from the list
  dreamSearch.addEventListener('input', () => {
    if (dream && dreamSearch.value.trim() !== dream.name) { dream = null; dreamTier.value = 'standard'; }
    tell(dreamForm, ''); writeDream();
  });
  dreamTier.addEventListener('change', () => {
    const chosen = dreamTyped();
    if (chosen) dream = { ...chosen, tier: dreamTier.value };
    writeDream();
  });
  writeDream();
  dreamForm.addEventListener('submit', (event) => {
    event.preventDefault();
    tell(dreamForm, '');
    const chosen = dreamTyped();
    if (!chosen) { tell(dreamForm, 'Search for a university first, or choose Remove.'); dreamSearch.focus(); return; }
    const list = universities.changes(state, chosen);
    submit(dreamForm, () => {
      for (const { run } of list) run(state);
      dream = chosen;
      state.profile = { ...state.profile, dream: chosen };
      document.dispatchEvent(new Event('seven:grades'));
      mode.value = state.studyProgram?.mode ?? 'normal';
      sessionsPerDay.value = state.studyProgram?.custom?.sessionsPerDay ?? sessionsPerDay.value;
      showProgramFields();
      return save();
    }, () => {
      writeDream();
      const goals = list.filter(({ kind }) => kind === 'goal').length, pace = list.some(({ kind }) => kind === 'pace');
      const did = [goals ? `${goals} ${goals === 1 ? 'goal' : 'goals'} raised` : '', pace ? `pace set to ${SevenPlanner.sessionsPerDay(state)} sessions a day` : ''].filter(Boolean).join(' and ');
      tell(dreamForm, `${chosen.name} saved.${did ? ` ${did[0].toUpperCase()}${did.slice(1)}.` : ''}`);
    });
  });
  dreamRemove.addEventListener('click', () => {
    if (!state.profile?.dream) return;
    submit(dreamForm, () => {
      const { dream: _, ...rest } = state.profile;
      state.profile = rest;
      dream = null;
      dreamSearch.value = '';
      document.dispatchEvent(new Event('seven:grades'));
      return save();
    }, () => {
      writeDream();
      tell(dreamForm, 'Dream university removed. Your goals and pace stay as they are.');
      dreamSearch.focus();
    });
  });

  const hoursForm = $('#availability-form');
  const rows = state.availability.map(([from, until], i) => {
    const off = make('input', { type: 'checkbox', checked: from === until, ariaLabel: `${names[i]} off` });
    const start = make('input', { type: 'time', required: true, value: from, ariaLabel: `${names[i]} start` });
    const end = make('input', { type: 'time', required: true, value: until, ariaLabel: `${names[i]} end` });
    const entry = make('div', {}, make('span', { textContent: names[i] }), start, end, make('label', {}, off));
    const band = make('span', { className: 'df__plot-window' });
    const detail = make('span', { className: 'sb__sr' });
    const cells = make('span', { className: 'df__plot-cells', ariaHidden: 'true' }, band);
    const bar = make('li', {}, cells, make('span', { textContent: names[i].slice(0, 3), ariaHidden: 'true' }), detail);
    return { start, end, off, entry, band, detail, bar };
  });
  $('.df__hours', hoursForm).append(...rows.map((row) => row.entry));
  $('.df__plot-days').append(...rows.map((row) => row.bar));
  const total = $('.df__week-total');
  function showAvailability() {
    let studyMinutes = 0, studyDays = 0;
    rows.forEach(({ start, end, off, band, detail }, i) => {
      start.disabled = end.disabled = off.checked;
      const duration = minutes(end.value) - minutes(start.value);
      const active = !off.checked && duration > 0;
      band.hidden = !active;
      if (active) {
        band.style.setProperty('--from', `${minutes(start.value) / 14.4}%`);
        band.style.setProperty('--duration', `${duration / 14.4}%`);
        studyMinutes += duration;
        studyDays += 1;
      }
      const description = active ? `${start.value} to ${end.value}` : off.checked ? 'day off' : 'choose a valid time range';
      detail.textContent = `${names[i]}, ${description}`;
    });
    const hourText = `${Math.floor(studyMinutes / 60)}h`;
    const minuteText = studyMinutes % 60 ? ` ${studyMinutes % 60}m` : '';
    total.textContent = studyDays
      ? `${hourText}${minuteText} available across ${studyDays} ${studyDays === 1 ? 'day' : 'days'}`
      : 'No study time set';
  }
  function invalidHours(index) {
    tell(hoursForm, `Choose an end time after the start time for ${names[index]}, or mark the day off.`);
    rows[index].end.focus();
  }
  showAvailability();
  $('.df__hours', hoursForm).addEventListener('input', () => {
    tell(hoursForm, '');
    showAvailability();
  });
  $('#copy-weekdays').addEventListener('click', () => {
    const monday = rows[0];
    if (!monday.start.reportValidity() || !monday.end.reportValidity()) return;
    if (!monday.off.checked && monday.start.value >= monday.end.value) return invalidHours(0);
    rows.slice(1, 5).forEach(({ start, end, off }) => {
      start.value = monday.start.value;
      end.value = monday.end.value;
      off.checked = monday.off.checked;
    });
    showAvailability();
    tell(hoursForm, 'Copied to Tuesday through Friday. Save to apply the changes.');
  });
  hoursForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const hours = rows.map(({ start, end, off }, i) => {
      const from = start.value || state.availability[i][0];
      return [from, off.checked ? from : end.value];
    });
    const invalidDay = hours.findIndex(([start, end], i) => !rows[i].off.checked && start >= end);
    if (invalidDay >= 0) return invalidHours(invalidDay);
    tell(hoursForm, '');
    submit(hoursForm, () => {
      state.availability.splice(0, state.availability.length, ...hours);
      return save();
    }, () => location.reload());
  });
})();
