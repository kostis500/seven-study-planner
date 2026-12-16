/* Setup: you, your subjects, your hours, your goals, and a first week to start from. catalog.js holds everything you can
   pick, scales.js how each is graded, planner.js fills the week and setup-scene.js draws Dot's side. A level is part of a
   subject's name ("Biology HL"), the way the dashboard reads it. */
(() => {
  const { account, revision: initialRevision, state: initialState } = JSON.parse(document.querySelector('#dashboard-data').textContent);
  const catalog = window.SevenCatalog, scene = window.SetupScene, scales = window.SevenScales;
  const find = (selector) => document.querySelector(selector);
  const form = find('#setup-form'), questions = find('.setup__questions');
  const field = (name) => form.elements.namedItem(name);
  const panels = [...form.querySelectorAll('.setup__step')], steps = [...document.querySelectorAll('.setup__steps li')];
  const primary = find('.setup__primary'), back = find('#setup-back'), skip = find('#setup-skip');
  const error = find('.setup__error'), status = find('.setup__status'), finder = find('#finder');
  const MOST = 24;
  const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const make = (tag, properties = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), properties);
    node.append(...children);
    return node;
  };
  const keyOf = (name) => name.toLowerCase();
  const clockMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
  const daysTo = (date) => Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
  const goodDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today;

  let step = initialState.profile.step, revision = initialRevision, saved = initialState;
  let saving = false, conflicted = false;
  const initialProfile = saved.profile;
  field('name').value = initialProfile.name;
  field('goal').value = initialProfile.goal;
  field('sessionMinutes').value = String(initialProfile.sessionMinutes);

  function report(message = '', control, link) {
    const previous = form.querySelector('[aria-invalid="true"]');
    previous?.removeAttribute('aria-invalid');
    previous?.removeAttribute('aria-describedby');
    error.hidden = !message;
    error.textContent = message;
    if (link) error.append(' ', link);
    if (control) {
      control.setAttribute('aria-invalid', 'true');
      control.setAttribute('aria-describedby', 'setup-error');
      control.focus();
    }
  }

  /* ================================================================ 1. what you're studying for */
  // a first guess at the country, from this computer's clock; nothing is looked up online
  const ZONES = { 'Europe/Athens': 'GR', 'Asia/Nicosia': 'CY', 'Asia/Famagusta': 'CY', 'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Vienna': 'AT', 'Europe/Zurich': 'CH', 'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Europe/Lisbon': 'PT', 'Europe/Amsterdam': 'NL', 'Europe/Brussels': 'BE', 'Europe/Luxembourg': 'LU', 'Europe/Copenhagen': 'DK', 'Europe/Oslo': 'NO', 'Europe/Stockholm': 'SE', 'Europe/Helsinki': 'FI', 'Europe/Warsaw': 'PL', 'Europe/Prague': 'CZ', 'Europe/Bratislava': 'SK', 'Europe/Budapest': 'HU', 'Europe/Bucharest': 'RO', 'Europe/Sofia': 'BG', 'Europe/Belgrade': 'RS', 'Europe/Zagreb': 'HR', 'Europe/Ljubljana': 'SI', 'Europe/Sarajevo': 'BA', 'Europe/Skopje': 'MK', 'Europe/Tirane': 'AL', 'Europe/Istanbul': 'TR', 'Europe/Kiev': 'UA', 'Europe/Kyiv': 'UA', 'Europe/Moscow': 'RU', 'Europe/Vilnius': 'LT', 'Europe/Riga': 'LV', 'Europe/Tallinn': 'EE', 'Europe/Malta': 'MT',
    'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Amman': 'JO', 'Asia/Beirut': 'LB', 'Asia/Jerusalem': 'IL', 'Africa/Cairo': 'EG', 'Africa/Lagos': 'NG', 'Africa/Accra': 'GH', 'Africa/Nairobi': 'KE', 'Africa/Johannesburg': 'ZA', 'Africa/Casablanca': 'MA', 'Africa/Tunis': 'TN',
    'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD', 'Asia/Colombo': 'LK', 'Asia/Shanghai': 'CN', 'Asia/Hong_Kong': 'HK', 'Asia/Taipei': 'TW', 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Singapore': 'SG', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Jakarta': 'ID', 'Asia/Bangkok': 'TH', 'Asia/Ho_Chi_Minh': 'VN', 'Asia/Saigon': 'VN', 'Asia/Manila': 'PH',
    'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU', 'Pacific/Auckland': 'NZ', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Detroit': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Halifax': 'CA',
    'America/Mexico_City': 'MX', 'America/Bogota': 'CO', 'America/Lima': 'PE', 'America/Santiago': 'CL', 'America/Buenos_Aires': 'AR', 'America/Argentina/Buenos_Aires': 'AR', 'America/Sao_Paulo': 'BR', 'America/Jamaica': 'JM', 'America/Port_of_Spain': 'TT' };
  let country = initialProfile.country ?? (initialProfile.step ? '' : ZONES[Intl.DateTimeFormat().resolvedOptions().timeZone] ?? '');
  const countryField = field('country');
  countryField.append(new Option('Choose a country', ''), ...catalog.countries.map(({ code, name }) => new Option(name, code)));
  countryField.value = country;
  countryField.addEventListener('change', () => { country = countryField.value; showPaths(); narrate(); });

  let look = initialProfile.look ?? 'classic';
  find('.looks__list').append(...window.SevenLooks.LIST.map(([id, name]) => {
    const box = make('input', { type: 'radio', name: 'look', value: id, checked: id === look }), face = make('span', { className: 'looks__face' });
    face.innerHTML = window.SevenLooks.portrait(id);
    box.addEventListener('change', () => { look = id; scene.look(id); });
    return make('label', {}, box, face, make('span', { textContent: name }));
  }));
  scene.look(look);

  const OLD_LEVELS = { 'High school': 'school', 'Middle school': 'school', 'Independent study': 'me', Other: 'me' };
  const chosen = new Set(initialProfile.level.split(', ').map((name) => OLD_LEVELS[name] ?? catalog.paths.find((path) => path.name === name)?.id).filter(Boolean));
  const chosenPaths = () => [...new Set([...catalog.pathsFor(country), ...catalog.paths])].filter(({ id }) => chosen.has(id));
  const icon = (rows) => {
    const svg = make('span', { className: 'paths__icon' });
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<svg viewBox="0 0 27 27" fill="currentColor" shape-rendering="crispEdges">${rows.flatMap((row, y) => [...row].map((ch, x) => (ch === '#' ? `<path d="M${x * 4} ${y * 4}h3v3h-3z"/>` : ''))).join('')}</svg>`;
    return svg;
  };
  // what people in your country are usually after comes first
  function showPaths() {
    const order = catalog.pathsFor(country), tiles = [...order, ...chosenPaths().filter((path) => !order.includes(path))];
    find('.paths').replaceChildren(...tiles.map((path) => {
      const box = make('input', { type: 'checkbox', checked: chosen.has(path.id) });
      box.addEventListener('change', () => {
        if (box.checked) { chosen.add(path.id); scene.cheer(); } else chosen.delete(path.id);
        openPath = null;
        narrate();
      });
      const [hint] = path.id === 'national' && country ? [...new Set(path.groups.filter((group) => group.places.includes(country)).map((group) => group.name)), path.hint] : [path.hint];
      return make('label', {}, box, make('span', { className: 'paths__tile' }, icon(path.icon), make('b', { textContent: path.name }), make('small', { textContent: hint })));
    }));
  }
  showPaths();

  /* ================================================================ 2. subjects */
  const subjects = new Map(structuredClone(saved.subjects).map((subject) => [keyOf(subject.name), subject]));
  const selected = () => [...subjects.values()];
  const entryOf = (subject) => catalog.courses(subject.name).find(({ item }) => item.path.id === subject.track) ?? catalog.find(subject.name);
  const isExam = (subject) => Boolean(entryOf(subject)?.item.exam);
  const levelsOf = (item) => (item.levels.length ? item.levels : ['']);
  // the level an item is picked at: a level, '' when it has none, or undefined when it isn't picked
  const pickedAt = (item) => levelsOf(item).find((level) => subjects.has(keyOf(catalog.nameAt(item, level))));

  function toggle(item, level) {
    const before = pickedAt(item);
    report();
    if (before === level) subjects.delete(keyOf(catalog.nameAt(item, level)));
    else if (before !== undefined) {
      // another level of the same subject takes its place, where it stood
      const entries = [...subjects], at = entries.findIndex(([key]) => key === keyOf(catalog.nameAt(item, before)));
      const subject = { ...entries[at][1], ...catalog.subjectAt(item, level, country) };
      entries[at] = [keyOf(subject.name), subject];
      subjects.clear();
      entries.forEach(([key, value]) => subjects.set(key, value));
    } else if (subjects.size >= MOST) return report(`That’s ${MOST}, the most Seven can hold. Take one out to add another.`);
    else {
      const subject = { id: crypto.randomUUID(), ...catalog.subjectAt(item, level, country) };
      subjects.set(keyOf(subject.name), subject);
    }
    showSubjects();
  }
  // a whole set at once: your class, or one of the Panhellenics' directions
  const packIn = (pack) => pack.items.every((item) => pickedAt(item) !== undefined);
  function togglePack(pack) {
    report();
    if (packIn(pack)) pack.items.forEach((item) => subjects.delete(keyOf(catalog.nameAt(item, pickedAt(item)))));
    else {
      const fresh = pack.items.filter((item) => pickedAt(item) === undefined);
      if (subjects.size + fresh.length > MOST) return report(`That would be more than ${MOST}, the most Seven can hold. Take some out first.`);
      for (const item of fresh) { const subject = { id: crypto.randomUUID(), ...catalog.subjectAt(item, levelsOf(item)[0], country) }; subjects.set(keyOf(subject.name), subject); }
      scene.cheer();
    }
    showSubjects();
  }
  const packs = [];                                              // every pack's button, repainted with the rows
  function packRow(list) {
    const row = make('div', { className: 'packs' }, make('span', { textContent: 'Add a whole set' }), ...list.map((pack) => {
      const button = make('button', { type: 'button', textContent: pack.name });
      button.title = pack.items.map(({ label }) => label).join(', ');
      button.addEventListener('click', () => togglePack(pack));
      button.paint = () => button.setAttribute('aria-pressed', String(packIn(pack)));
      button.paint();
      packs.push(button);
      return button;
    }));
    return row;
  }
  function remove(key) {
    const blocks = () => [...document.querySelectorAll('.scene__take')], at = blocks().indexOf(document.activeElement);
    const name = [...subjects.values()].find(({ id }) => id === key)?.name;
    if (!name) return;
    subjects.delete(keyOf(name));
    report();
    showSubjects();
    if (at >= 0) (blocks()[Math.min(at, blocks().length - 1)] ?? finder).focus();
  }
  // your own subject is graded the way the rest of your school is
  const ownScale = () => (chosen.size && [...chosen].every((id) => ['ib', 'myp', 'me'].includes(id)) && (chosen.has('ib') || chosen.has('myp')) ? 'ib' : catalog.scaleAt({ scale: 'school' }, country));
  function addOwn(text) {
    const name = text.trim();
    if (!name) return true;
    if (subjects.has(keyOf(name))) { report(`${name} is already in your pile.`, finder); return false; }
    if (subjects.size >= MOST) { report(`That’s ${MOST}, the most Seven can hold. Take one out to add another.`, finder); return false; }
    const known = catalog.find(name), subject = known ? catalog.subjectAt(known.item, known.level, country) : { name, short: name, topics: [], scale: ownScale() };
    if (!subjects.has(keyOf(subject.name))) subjects.set(keyOf(subject.name), { id: crypto.randomUUID(), ...subject });
    return true;
  }

  // one row: the name, then a button for each level, or a single one
  const shown = [];                                              // every row on the page, so a pick only repaints its state
  function rowFor(item, full) {
    const levels = levelsOf(item), title = full ? item.title : item.label;
    const buttons = levels.map((level) => {
      const button = make('button', { type: 'button', className: level ? 'row__level' : 'row__level row__add', textContent: level });
      button.setAttribute('aria-label', level ? `${item.title} ${level}` : item.title);
      button.addEventListener('click', () => toggle(item, level));
      return button;
    });
    const name = make('span', { className: 'row__name', textContent: title });
    const small = [item.note, full && item.path.name].filter(Boolean).join(', ');
    if (small) name.append(make('small', { textContent: small }));
    const row = make('li', { className: levels.length === 1 ? 'row row--one' : 'row' }, name, make('span', { className: 'row__levels' }, ...buttons));
    if (levels.length === 1) name.addEventListener('click', () => buttons[0].click());
    row.paint = () => {
      const at = pickedAt(item);
      row.classList.toggle('is-in', at !== undefined);
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(levels[i] === at)));
    };
    row.paint();
    shown.push(row);
    return row;
  }

  let openPath = null, everything = false;
  const tabs = find('.shelf__tabs'), groups = find('.shelf__groups');
  function showShelf() {
    const mine = chosenPaths(), rest = [...catalog.pathsFor(country), ...catalog.paths];
    const list = everything || !mine.length ? [...new Set([...mine, ...rest])] : mine;
    const path = list.find(({ id }) => id === openPath) ?? list[0];
    openPath = path.id;
    tabs.replaceChildren(...list.map((each) => {
      const tab = make('button', { type: 'button', textContent: each.name });
      tab.setAttribute('aria-pressed', String(each === path));
      tab.addEventListener('click', () => { openPath = each.id; showShelf(); tabs.querySelector('[aria-pressed="true"]').focus(); });
      return tab;
    }));
    if (mine.length && !everything) {
      const more = make('button', { type: 'button', className: 'shelf__more', textContent: 'Show more' });
      more.setAttribute('aria-label', 'Show subjects for everything else');
      more.addEventListener('click', () => { everything = true; showShelf(); tabs.children[mine.length].focus(); });
      tabs.append(more);
    }
    shown.length = packs.length = 0;
    // your country's own come first, then the region it's in, then everyone else's
    const near = (group) => (!country ? 0 : group.places.includes(country) ? 0 : !group.places.length && group.items.some((item) => item.places.includes(country)) ? 1 : group.places.length ? 3 : 2);
    const order = path.id === 'national' ? [...path.groups].sort((a, b) => near(a) - near(b)) : path.groups;
    groups.replaceChildren(...(path.packs.length ? [packRow(path.packs)] : []), ...order.map((group, i) => {
      const list = make('ul', { className: 'picks' }), sum = make('span', { className: 'shelf__sum' });
      const box = make('details', { open: i === 0 }, make('summary', {}, make('b', { textContent: group.name }), sum));
      if (group.packs.length) box.append(packRow(group.packs));
      box.append(list);
      if (group.perLanguage) {
        // every language is here: yours first, then the ones most people take, and the rest behind one button
        const own = catalog.spokenIn(country), learning = !group.name.startsWith('Language A (');
        const first = learning ? ['English', 'Spanish', 'French', 'German', ...own] : [...own, 'English'];
        const taken = selected().map(entryOf).filter((entry) => entry && group.items.includes(entry.item)).map((entry) => entry.item);
        const at = (item) => { const n = first.indexOf(item.language); return !item.language ? -1 : n < 0 ? 99 : n; };
        const items = [...group.items].sort((a, b) => at(a) - at(b)), few = new Set([...items.slice(0, learning ? 9 : 8), ...taken]);
        list.append(...items.filter((item) => few.has(item)).map((item) => rowFor(item)));
        const more = make('button', { type: 'button', className: 'setup__secondary picks__more', textContent: 'Show every language' });
        more.addEventListener('click', () => {
          const rest = items.filter((item) => !few.has(item)).sort((a, b) => a.label.localeCompare(b.label)).map((item) => rowFor(item));
          list.append(...rest); more.remove(); rest[0].querySelector('button').focus();
        });
        box.append(more);
      } else list.append(...group.items.map((item) => rowFor(item)));
      const names = new Set(group.items.flatMap((item) => levelsOf(item).map((level) => catalog.nameAt(item, level))));
      group.paint = () => {
        const mine = selected().filter(({ name }) => names.has(name));
        sum.textContent = mine.map(({ name }) => name).join(', ');
        box.classList.toggle('is-in', mine.length > 0);
      };
      group.paint();
      return box;
    }));
  }

  const results = find('.finder__results');
  let own = null;
  function showResults() {
    const text = finder.value.trim();
    results.hidden = !text;
    find('.shelf').hidden = Boolean(text);
    own = null;
    if (!text) { results.replaceChildren(); showExtras(); return; }
    const hits = catalog.search(text, [...chosen], country);
    const exact = catalog.find(text) || subjects.has(keyOf(text));
    results.replaceChildren(make('ul', { className: 'picks' }, ...hits.map((item) => rowFor(item, true))));
    if (!exact) {
      own = make('button', { type: 'button', className: 'setup__secondary finder__own', textContent: `Add “${text}” as your own` });
      own.addEventListener('click', takeOwn);
      results.append(...(hits.length ? [] : [make('p', { textContent: 'Nothing by that name yet, but you can still add it.' })]), own);
    }
    showExtras();
  }
  function takeOwn() {
    if (!addOwn(finder.value)) return;
    finder.value = '';
    report();
    showSubjects();
    showResults();
    finder.focus();
  }
  finder.addEventListener('input', showResults);
  finder.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing) return;
    event.preventDefault();
    const first = results.querySelector('.row');
    if (!finder.value.trim()) return;
    if (!first) { if (own) takeOwn(); return; }
    const options = first.querySelectorAll('button');
    if (options.length > 1) return options[0].focus();           // it needs a level, so the levels are next
    if (options[0].getAttribute('aria-pressed') === 'false') options[0].click();
    finder.select();
  });

  // anything in the pile that the open shelf doesn't show, so there's always a plain way to take it out
  function showExtras() {
    const listed = finder.value.trim() ? [] : chosenPaths().length && !everything ? chosenPaths() : catalog.paths;
    const extra = finder.value.trim() ? [] : selected().filter((subject) => {
      const entry = entryOf(subject);
      return !entry || !listed.some((path) => path.groups.some((group) => group.items.some((item) => item.name === entry.item.name)));
    });
    find('.extras').hidden = !extra.length;
    find('.extras ul').replaceChildren(...extra.map(({ id, name }) => {
      const out = make('button', { type: 'button', className: 'setup__secondary', textContent: 'Take out' });
      out.setAttribute('aria-label', `Take out ${name}`);
      out.addEventListener('click', () => { remove(id); finder.focus(); });
      return make('li', { className: 'row' }, make('span', { className: 'row__name', textContent: name }), out);
    }));
  }

  function showSubjects() {
    shown.forEach((row) => row.paint());
    packs.forEach((button) => button.paint());
    catalog.paths.find(({ id }) => id === openPath)?.groups.forEach((group) => group.paint?.());
    showExtras();
    scene.blocks(selected().map((subject) => {
      const entry = entryOf(subject), level = entry && entry.level !== 'Regular' ? entry.level : '', exam = isExam(subject);
      return { key: subject.id, name: entry && !exam ? (subject.short === entry.item.short && entry.item.label.length <= 22 ? entry.item.label : subject.short) : subject.short, full: subject.name, level,
        kind: exam ? 'exam' : ['SL', 'AS'].includes(level) ? 'light' : 'full', size: exam || ['HL', 'A level', 'Honors', 'Extended', 'LK'].includes(level) ? 'tall' : 'short' };
    }), remove);
    showGoals();
    showFocus();
    narrate();
  }

  /* ================================================================ 3. hours */
  const hourRows = saved.availability.map(([from, until], index) => {
    const day = weekdays[index];
    const start = make('input', { type: 'time', value: from }), end = make('input', { type: 'time', value: until }), off = make('input', { type: 'checkbox', checked: from === until });
    start.setAttribute('aria-label', `${day} start`); end.setAttribute('aria-label', `${day} end`); off.setAttribute('aria-label', `${day} off`);
    const set = (a, b) => { start.value = a; end.value = b; off.checked = a === b; start.disabled = end.disabled = off.checked; };
    start.disabled = end.disabled = off.checked;
    off.addEventListener('change', () => {
      start.disabled = end.disabled = off.checked;
      if (!off.checked && end.value <= start.value) set(...(index < 5 ? ['16:00', '21:30'] : ['10:00', '18:00']));
      hoursChanged(index);
    });
    for (const input of [start, end]) input.addEventListener('input', () => hoursChanged(index));
    find('.setup__hours').append(make('div', {}, make('span', { textContent: day }), start, end, make('label', { className: 'setup__off' }, off)));
    return { start, end, off, set };
  });
  const availability = () => hourRows.map(({ start, end, off }, index) => (off.checked
    ? [start.value || saved.availability[index][0], start.value || saved.availability[index][0]]
    : [start.value, end.value]));
  const PRESETS = [
    ['After school', ['16:00', '21:30'], ['10:00', '18:00']],
    ['Evenings', ['19:00', '22:00'], ['19:00', '22:00']],
    ['Early mornings', ['06:30', '08:00'], ['09:00', '12:00']],
    ['Weekends only', ['16:00', '16:00'], ['10:00', '18:00']],
  ];
  const presets = PRESETS.map(([name, week, weekend]) => {
    const button = make('button', { type: 'button', textContent: name });
    button.addEventListener('click', () => {
      hourRows.forEach((row, i) => row.set(...(i < 5 ? week : weekend)));
      report();
      hoursChanged();
      scene.cheer();
    });
    return { button, hours: JSON.stringify(weekdays.map((_, i) => (i < 5 ? week : weekend))) };
  });
  find('.presets').append(...presets.map(({ button }) => button));
  function hoursChanged(day) {
    const hours = availability(), now = JSON.stringify(hours.map(([a, b]) => [a, b]));
    const same = (json) => json === now || JSON.stringify(JSON.parse(json).map(([a, b]) => (a === b ? 0 : [a, b]))) === JSON.stringify(hours.map(([a, b]) => (a === b ? 0 : [a, b])));
    presets.forEach(({ button, hours: preset }) => button.setAttribute('aria-pressed', String(same(preset))));
    scene.week(hours.map(([a, b]) => (a && b && a < b ? [a, b] : ['00:00', '00:00'])), day);
    narrate();
  }
  scene.onWeek((day, from, until) => {
    if (saving || conflicted) return;
    hourRows[day].set(from, until);
    report();
    hoursChanged(day);
  });

  /* ================================================================ 4. goals and dates */
  const dates = new Map();                                       // an exam in the pile, by its subject: the date typed for it
  const tests = [];                                              // school tests, each a row of its own
  const kept = new Map();                                        // the saved test behind each of them
  const goalList = find('.goals'), dateList = find('.dates__list'), addDate = find('#add-date');
  const left = (date) => { const n = daysTo(date); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `${n} days`; };
  const spoken = (date) => new Date(`${date}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  function dateInput(value, label) {
    const input = make('input', { type: 'date', min: today, value });
    input.setAttribute('aria-label', label);
    const days = make('span', { className: 'dates__left' });
    const tell = () => { days.textContent = goodDate(input.value) ? left(input.value) : ''; };
    input.addEventListener('input', () => { tell(); datesChanged(); });
    tell();
    return { input, days, tell };
  }
  // an exam on its own page of the calendar: its official sittings are one tap, anything else you type
  function examDate(subject) {
    const { item } = entryOf(subject), sittings = item.dates.filter(goodDate);
    // a date saved earlier stays; with one official sitting it's filled in for you
    const before = saved.tests.find((test) => test.subject === subject.id && test.what === 'exam');
    if (before) kept.set(subject.id, before.id);
    const { input, days, tell } = dateInput(before ? before.date : sittings.length === 1 && initialProfile.step !== 4 ? sittings[0] : '', `${subject.name} date`);
    const set = (date) => { input.value = date; tell(); paint(); datesChanged(); };
    const only = sittings.length === 1, buttons = sittings.map((date) => {
      const button = make('button', { type: 'button', textContent: only ? `Official date: ${spoken(date)}` : spoken(date) });
      button.setAttribute('aria-label', `${subject.name} on ${spoken(date)}`);
      button.addEventListener('click', () => { report(); set(input.value === date ? '' : date); });
      return button;
    });
    // with one official date there's nothing to choose, so it only shows once you've moved away from it
    const paint = () => buttons.forEach((button, i) => { button.setAttribute('aria-pressed', String(sittings[i] === input.value)); if (only) { button.hidden = sittings[i] === input.value; official.hidden = !button.hidden; } });
    const official = make('span', { className: 'goals__official', textContent: 'Official date', hidden: true });
    input.addEventListener('input', paint);
    paint();
    return { name: subject.name, input, row: make('div', { className: 'goals__date' }, make('span', { textContent: 'Exam day' }), ...(only ? [] : buttons), input, days, official, ...(only ? buttons : [])) };
  }
  // the squares of a goal fill up to the grade you want
  function aimRow(subject) {
    const scale = scales.of(subject), buttons = scale.aims.map((value) => {
      const button = make('button', { type: 'button', textContent: scale.show(value) });
      button.setAttribute('aria-label', `Aim for ${scale.show(value)} in ${subject.name}`);
      button.addEventListener('click', () => {
        if (subject.target === value) delete subject.target; else subject.target = value;
        paint(); narrate(); if (subject.target === scale.max) scene.cheer();
      });
      return button;
    });
    const paint = () => buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(scale.aims[i] === subject.target));
      button.classList.toggle('is-under', subject.target != null && scale.aims[i] < subject.target);
    });
    paint();
    const row = make('div', { className: 'goals__aims' }, ...buttons);
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', `Goal for ${subject.name}`);
    return row;
  }
  const dated = (subject) => { const item = entryOf(subject)?.item; return Boolean(item?.exam || item?.dates.some(goodDate)); };
  function showGoals() {
    const mine = selected();
    for (const key of dates.keys()) if (!mine.some((subject) => subject.id === key && dates.get(key).name === subject.name)) dates.delete(key);
    goalList.replaceChildren(...mine.map((subject) => {
      if (dated(subject) && !dates.has(subject.id)) dates.set(subject.id, examDate(subject));
      return make('li', {}, make('b', { textContent: subject.name }), aimRow(subject), dates.get(subject.id)?.row ?? '');
    }));
    find('.setup__no-subjects').hidden = mine.length > 0;
    goalList.hidden = find('.dates').hidden = !mine.length;
    showTests();
  }
  function showTests() {
    const focus = document.activeElement;
    for (const test of tests) {
      const value = test.subject.value;
      test.subject.replaceChildren(new Option('Subject', ''), ...selected().map(({ name, id }) => new Option(name, id)));
      if (selected().some(({ id }) => id === value)) test.subject.value = value;
    }
    dateList.replaceChildren(...tests.map(({ row }) => row));
    if (dateList.contains(focus)) focus.focus();
    datesChanged();
  }
  function newTest() {
    const what = make('input', { maxLength: 120, placeholder: 'e.g. Algebra quiz' }), subject = make('select');
    what.setAttribute('aria-label', 'Test name'); subject.setAttribute('aria-label', 'Test subject');
    const { input, days } = dateInput('', 'Test date');
    const out = make('button', { type: 'button', className: 'setup__skip', textContent: 'Remove' });
    out.setAttribute('aria-label', 'Remove this test');
    const test = { what, subject, date: input, row: make('li', { className: 'dates__test' }, what, subject, input, days, out) };
    out.addEventListener('click', () => { tests.splice(tests.indexOf(test), 1); test.row.remove(); report(); datesChanged(); addDate.focus(); });
    tests.push(test);
    return test;
  }
  addDate.addEventListener('click', () => { const test = newTest(); showTests(); test.what.focus(); });
  const upcoming = () => [
    ...[...dates.values()].filter(({ input }) => goodDate(input.value)).map(({ name, input }) => ({ name, n: daysTo(input.value) })),
    ...tests.filter(({ date }) => goodDate(date.value)).map(({ what, date }) => ({ name: what.value.trim() || 'Your test', n: daysTo(date.value) })),
  ].sort((a, b) => a.n - b.n);
  function datesChanged() { scene.days(upcoming().map(({ n }) => n)); narrate(); }

  /* the dream university: picking one fills in the goals it asks for and the pace for the first week. Only upwards,
     so a goal you already set higher stays, and "I'll plan it myself" stays yours. universities.js knows the places. */
  const universities = window.SevenUniversities, dreamSearch = find('#dream-search'), dreamTier = field('dreamTier');
  const dreamPicked = find('.dream__picked'), dreamNote = find('.dream__note');
  let dream = initialProfile.dream ?? null, dreamLine = '';
  dreamSearch.value = dream?.name ?? '';
  function useDream() {
    dreamPicked.hidden = !dream;
    if (!dream) return;
    dreamTier.value = dream.tier;
    const list = universities.changes({ subjects: selected(), studyProgram: { mode: field('pace').value || 'normal' } }, dream);
    let goals = 0, pace = '';
    for (const change of list) {
      if (change.kind === 'goal') { const subject = selected().find(({ id }) => id === change.subject); if (subject) { subject.target = change.aim; goals += 1; } }
      else if (change.kind === 'pace' && field('pace').value) { field('pace').value = universities.TIERS[dream.tier].pace; pace = universities.TIERS[dream.tier].pace; }
    }
    showGoals();
    const done = [goals && `${count(goals, 'goal')} raised to match`, pace && `your first week set to ${pace === 'strict' ? 'Strict, 3 sessions a day' : 'Normal, 2 sessions a day'}`].filter(Boolean);
    dreamNote.textContent = done.length ? `${done.join(', and ')}. Change any of it below.` : selected().length ? 'Your goals already fit. Nice.' : 'Add subjects and their goals will follow.';
    dreamLine = `${dream.name}. Let’s get you there.`;
    narrate();
  }
  universities.picker({ input: dreamSearch, list: find('#dream-options'), country: () => country, pick(place) { dream = place; useDream(); } });
  dreamSearch.addEventListener('input', () => {
    const typed = dreamSearch.value.trim().replace(/\s+/g, ' ');
    if (!typed) { dream = null; useDream(); }
  });
  dreamTier.addEventListener('change', () => { if (dream) { dream = { ...dream, tier: dreamTier.value }; useDream(); } });
  // a name typed but never picked from the list still counts
  function dreamToSave() {
    const typed = dreamSearch.value.trim().replace(/\s+/g, ' ').slice(0, 160);
    if (!typed) return null;
    if (dream?.name === typed) return dream;
    return { name: typed, ...(country ? { country } : {}), tier: 'standard' };
  }
  dreamPicked.hidden = !dream;
  if (dream) dreamTier.value = dream.tier;

  /* ================================================================ 5. your first week */
  const focus = new Set();
  const focusList = find('.focus__list');
  function showFocus() {
    const mine = selected();
    for (const id of focus) if (!mine.some((subject) => subject.id === id)) focus.delete(id);
    focusList.replaceChildren(...mine.map((subject) => {
      const box = make('input', { type: 'checkbox', checked: focus.has(subject.id) });
      box.addEventListener('change', () => {
        if (box.checked && focus.size === 3) { box.checked = false; report('Three is the most. Take one off to pick another.'); return; }
        if (box.checked) focus.add(subject.id); else focus.delete(subject.id);
        showPlan();
      });
      return make('label', {}, box, make('span', { textContent: subject.short === entryOf(subject)?.item.short && selected().filter(({ short }) => short === subject.short).length === 1 ? subject.short : subject.name }));
    }));
  }
  let planned = [];
  function showPlan() {
    const mode = field('pace').value;
    planned = mode ? SevenPlanner.plan({ ...saved, studyProgram: { mode } }, { focus: [...focus], ends: isExam }) : [];
    const day = (date) => { const n = daysTo(date); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : new Date(`${date}T12:00`).toLocaleDateString('en-GB', { weekday: 'long' }); };
    const first = planned.slice(0, 6), days = [...new Set(first.map(({ date }) => date))];
    find('.focus').hidden = !mode || saved.subjects.length < 2;
    find('.preview').hidden = !planned.length;
    find('.preview__list').replaceChildren(...days.map((date) => make('li', {}, make('b', { textContent: day(date) }), make('ul', {}, ...first.filter((one) => one.date === date).map(({ session }) =>
      make('li', {}, make('span', { textContent: session.start.replace(/^0/, '') }), make('span', { textContent: session.title }), make('span', { textContent: saved.subjects.find(({ id }) => id === session.subject).name })))))));
    const rest = planned.length - first.length;
    find('.preview__more').textContent = rest ? `And ${count(rest, 'more session')} over two weeks. Next week’s show up on Monday.` : '';
    scene.plan(planned.filter(({ date }) => daysTo(date) < 7).map(({ date, session }) => ({ column: daysTo(date), from: clockMinutes(session.start), to: clockMinutes(session.start) + session.minutes, exam: isExam(saved.subjects.find(({ id }) => id === session.subject)) })), (now.getDay() + 6) % 7);
    narrate();
  }
  for (const box of form.querySelectorAll('[name="pace"]')) box.addEventListener('change', showPlan);

  /* ================================================================ what Dot says */
  function ibCount() {
    const ib = selected().map(entryOf).filter((entry) => entry?.item.path.id === 'ib' && entry.level);
    if (!ib.length) return '';
    const high = ib.filter(({ level }) => level === 'HL').length, low = ib.length - high, n = ib.length;
    if (n < 6) return `${high} HL and ${low} SL. ${6 - n} more for a full Diploma.`;
    if (high < 3 || high > 4) return `${high} at HL. A full Diploma takes 3, sometimes 4.`;
    return n === 6 ? `${high} HL and ${low} SL. That’s a full Diploma.` : `${n} IB subjects. A Diploma usually has 6.`;
  }
  function line() {
    const name = field('name').value.trim().slice(0, 24);
    if (step === 0) {
      const paths = chosenPaths();
      if (!paths.length) return name ? `Hi, ${name}. I’m Dot.` : 'Hi. I’m Dot.';
      const what = paths.length > 2 ? `${paths.length} things at once` : paths.map((path) => path.name).join(' and ');
      return `${name ? `${name}, ` : ''}${what}? We’ve got this.`.replace(/^./, (ch) => ch.toUpperCase());
    }
    if (step === 1) {
      const n = subjects.size;
      if (!n) return 'Pick one and I’ll climb on it.';
      return ibCount() || (n === 1 ? `${selected()[0].short}. Good start.` : `${n} in the pile.`);
    }
    if (step === 2) {
      const open = availability().filter(([a, b]) => a && b && a < b), total = open.reduce((sum, [a, b]) => sum + clockMinutes(b) - clockMinutes(a), 0);
      if (!total) return 'No study time yet. Open up a day.';
      const hours = [Math.floor(total / 60) && `${Math.floor(total / 60)} h`, total % 60 && `${total % 60} min`].filter(Boolean).join(' ');
      return `${hours} over ${count(open.length, 'day')}.${matchMedia('(min-width: 900px) and (pointer: fine)').matches ? ' You can drag these.' : ''}`;
    }
    if (step === 4) {
      if (!selected().length) return 'Nothing to plan yet. Add a subject any time.';
      if (!field('pace').value) return 'Your call. I’m here if you need me.';
      const total = planned.reduce((sum, { session }) => sum + session.minutes, 0);
      return planned.length ? `${count(planned.length, 'session')}, about ${count(Math.max(1, Math.round(total / 60)), 'hour')}. Ready when you are.` : 'There’s no study time to fill. Go back and open up a day.';
    }
    if (dreamLine) { const said = dreamLine; dreamLine = ''; return said; }
    const ib = selected().filter((subject) => subject.scale === 'ib' && entryOf(subject)?.item.path.id === 'ib'), aims = ib.filter(({ target }) => target);
    if (aims.length) return aims.length === ib.length ? `Aiming for ${aims.reduce((sum, { target }) => sum + target, 0)} of ${ib.length * 7}. I like it.` : `${count(aims.length, 'goal')} set, ${ib.length - aims.length} to go.`;
    const next = upcoming()[0];
    if (!next) return selected().some(({ target }) => target != null) ? 'Good goals. Let’s get you there.' : 'No dates yet? That’s fine.';
    return next.n === 0 ? `${next.name} is today.` : `${next.name} in ${count(next.n, 'day')}.`;
  }
  let talk = 0;
  function narrate() { clearTimeout(talk); talk = setTimeout(() => scene.say(line()), 60); }

  /* ================================================================ moving through, and saving */
  const VIEWS = ['hello', 'pile', 'week', 'days', 'plan'];
  function showStep(next, focus = true) {
    step = next;
    panels.forEach((panel, index) => { panel.hidden = index !== step; });
    steps.forEach((item, index) => {
      if (index === step) item.setAttribute('aria-current', 'step'); else item.removeAttribute('aria-current');
      item.classList.toggle('is-complete', index < step);
    });
    if (step === 4) { scene.show(VIEWS[step]); showPlan(); }
    if (step === 1) {
      finder.value = '';
      showShelf();
      showResults();
      const paths = chosenPaths();
      find('.setup__how').textContent = paths.length === 1 && paths[0].id === 'ib' ? 'Tap SL or HL to add a subject. Tap it again to take it out.' : 'Tap one to add it. Tap it again to take it out.';
    }
    back.hidden = step === 0;
    skip.hidden = step === panels.length - 1;
    primary.textContent = step === panels.length - 1 ? 'Open my dashboard' : 'Continue';
    report();
    scene.show(VIEWS[step]);
    narrate();
    if (!focus) return;
    scrollTo({ top: 0, behavior: 'instant' });
    panels[step].querySelector('h1').focus({ preventScroll: true });
  }

  function stepState() {
    const next = structuredClone(saved);
    next.profile.step = step + 1;
    if (step === 0) {
      Object.assign(next.profile, { name: field('name').value.trim(), level: chosenPaths().map(({ name }) => name).join(', '), look });
      if (country) next.profile.country = country; else delete next.profile.country;
      // school marks follow the country; a goal on the old scale goes with it
      for (const subject of selected()) {
        const item = entryOf(subject)?.item;
        if (item?.scale !== 'school' || subject.scale === catalog.scaleAt(item, country)) continue;
        subject.scale = catalog.scaleAt(item, country); delete subject.target;
      }
      next.subjects = selected();
      showSubjects();
    }
    else if (step === 1) {
      // a name typed but not added yet still counts, when it can only be their own
      if (own && !results.querySelector('.row')) { if (!addOwn(finder.value)) return null; showSubjects(); }
      next.subjects = selected();
    }
    else if (step === 2) {
      const windows = availability();
      const invalid = windows.findIndex(([from, until], index) => !hourRows[index].off.checked && (!from || !until || from >= until));
      if (invalid >= 0) {
        report(`Choose an end time after the start time for ${weekdays[invalid]}, or mark the day off.`, hourRows[invalid].end);
        return null;
      }
      next.availability = windows;
      next.profile.sessionMinutes = Number(field('sessionMinutes').value) || initialProfile.sessionMinutes;
    } else if (step === 3) {
      next.profile.goal = field('goal').value;
      const chosen = dreamToSave();
      if (chosen) next.profile.dream = chosen; else delete next.profile.dream;
      next.subjects = selected();
      return stepDates(next);
    } else {
      next.profile.step = null;
      const mode = field('pace').value;
      if (mode) next.studyProgram = { mode };
      for (const { week, session } of planned) {
        next.weeks[week] ??= { added: [], events: [], done: [], moves: {}, rest: {}, timer: null };
        next.weeks[week].added.push({ id: crypto.randomUUID(), ...session });
      }
    }
    return next;
  }
  // the dates on the goals step, as tests; the same row saved twice stays the same test
  function stepDates(next) {
    const list = [], bad = (input) => input.validity.badInput || (input.value && !goodDate(input.value));
    const keep = (key, test) => { if (!kept.has(key)) kept.set(key, crypto.randomUUID()); list.push({ id: kept.get(key), ...test }); };
    for (const [subject, { input }] of dates) {
      if (bad(input)) { report('Choose today or a later date, or clear it.', input); return null; }
      if (input.value) keep(subject, { what: 'exam', subject, date: input.value });
    }
    for (const test of tests) {
      const { what, subject, date } = test, name = what.value.trim();
      if (!name && !subject.value && !date.value && !date.validity.badInput) continue;
      const problem = [[!name, 'Give the test a name, or remove it.', what], [!subject.value, `Which subject is ${name || 'the test'} for?`, subject],
        [!date.value || bad(date), `Choose today or a later date for ${name}.`, date]].find(([wrong]) => wrong);
      if (problem) { report(problem[1], problem[2]); return null; }
      keep(test, { what: name, subject: subject.value, date: date.value });
    }
    const ids = new Set(kept.values());
    next.tests = [...next.tests.filter(({ id }) => !ids.has(id)), ...list];
    return next;
  }

  function leave() {
    const name = saved.profile.name.slice(0, 24);
    scene.say(name ? `See you inside, ${name}.` : 'See you inside.');
    clearTimeout(talk);
    setTimeout(() => location.replace('/dashboard.html'), scene.finish());
  }
  async function save(next) {
    saving = true;
    primary.disabled = back.disabled = skip.disabled = true;
    questions.inert = true;
    status.textContent = 'Saving…';
    let leaving = false;
    try {
      const response = await fetch('/api/dashboard', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account, revision, state: next }),
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 401 || response.status === 403) {
        report('Sign back in to this account in a new tab, then try again here.',
          null, make('a', { href: '/login.html', textContent: 'Log in', target: '_blank', rel: 'noopener' }));
        return;
      }
      if (response.status === 409) {
        const current = await response.json();
        if (next.profile.step === null && current.state.profile?.step === null) {
          leaving = true;
          location.replace('/dashboard.html');
          return;
        }
        conflicted = true;
        report('Your profile was updated in another tab. Reload to continue from the saved version.',
          null, make('a', { href: '/setup.html', textContent: 'Reload setup' }));
        return;
      }
      if (!response.ok) throw new Error('Save failed');
      revision = (await response.json()).revision;
      saved = structuredClone(next);
      if (saved.profile.step === null) { leaving = true; leave(); }
      else {
        questions.inert = false;
        showStep(step + 1);
      }
    } catch {
      report('Seven couldn’t save your progress. Your answers are still here. Try again.');
    } finally {
      saving = leaving;
      questions.inert = conflicted || leaving;
      primary.disabled = back.disabled = skip.disabled = conflicted || leaving;
      status.textContent = '';
    }
  }

  form.addEventListener('input', () => {
    if (!saving && !conflicted) report();
    narrate();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (saving || conflicted) return;
    const next = stepState();
    if (next) save(next);
  });
  back.addEventListener('click', () => showStep(step - 1));
  skip.addEventListener('click', () => {
    report();
    save({ ...saved, profile: { ...saved.profile, step: null } });
  });

  find('.setup__layout').hidden = false;
  for (const before of saved.tests.filter(({ what }) => what !== 'exam')) {      // back after a break: school tests already saved
    const test = newTest();
    test.what.value = before.what; test.subject.append(new Option('', before.subject)); test.subject.value = before.subject; test.date.value = before.date;
    test.date.dispatchEvent(new Event('input'));
    kept.set(test, before.id);
  }
  showSubjects();
  hoursChanged();
  showStep(step, false);
})();
