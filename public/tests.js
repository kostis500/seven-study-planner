/* Seven's tests: how many days you have left, one square a day, blue on the days you're studying for it. Open a test to
   see that study time and what's worth another look. The tests belong to topbar.js (Seven.tests); this file only draws them. */
(() => {
  const { $, make, draw, bitmap, wire, look, weekday, nowMinutes, clock, upcoming, nameOf, ahead, inDays, some, tests, glyph } = window.Seven;
  const page = $('.ts'), list = $('.ts__list'), plus = $('.ts__add'), past = $('.ts__past');
  const PLUS = bitmap(['.......', '...#...', '...#...', '.#####.', '...#...', '...#...', '.......']);
  const MINUS = bitmap(['.......', '.......', '.......', '.#####.', '.......', '.......', '.......']);
  const MOST = 42;                                                // six weeks of squares; a test further off has no end in sight
  const dateOf = (text) => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d); };
  const idOf = (t) => t.id;

  // the sessions for a test's subject still to come before it; the plan only runs to Sunday
  const studyFor = (t) => PLAN.week.sessions.filter((s) => s.subject === t.subject && !s.done
    && s.day - weekday() < ahead(t.date) && (s.day > weekday() || (s.day === weekday() && s.to > nowMinutes())));
  // what cost marks in the last two grades, newest first
  function weakSpots(t) {
    const seen = new Map();
    PLAN.grades.all.filter((g) => g.subject === t.subject).slice(-2).reverse().forEach((g) => g.topics?.forEach((x) => { if (!seen.has(x)) seen.set(x, g.what); }));
    return [...seen];
  }
  const dayName = (s) => { const n = s.day - weekday(); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : new Date(Date.now() + n * 86400000).toLocaleDateString('en-GB', { weekday: 'long' }); };

  let opened = null, drawn = null;

  function row(t) {
    const n = ahead(t.date), study = studyFor(t), topics = weakSpots(t), id = idOf(t), busy = new Set(study.map((s) => s.day - weekday()));
    const far = n > MOST, squares = Array.from({ length: far ? MOST : n + 1 }, (_, i) => make('i', { className: i === n ? 'is-test' : busy.has(i) ? 'is-on' : far && i > MOST - 8 && i % 2 ? 'is-torn' : '' }));
    const sign = make('span', { className: 'sb__glyph ts__sign' });
    const when = dateOf(t.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    const head = make('button', { type: 'button', className: 'ts__head' },
      n ? make('span', { className: 'ts__left' }, make('b', { textContent: n }), ` ${n === 1 ? 'day' : 'days'}`) : make('span', { className: 'ts__left is-today', textContent: 'Today' }),
      make('span', { className: 'ts__name' }, make('b', { textContent: nameOf(t) }), make('span', { textContent: `${when}${t.time ? ` at ${t.time.replace(/^0/, '')}` : ''}` })),
      make('span', { className: 'ts__days', ariaHidden: 'true' }, ...squares),
      make('span', { className: 'ts__study', textContent: study.length ? `${some(study.length)} planned` : n ? 'Nothing planned yet' : 'Good luck!' }), sign);
    wire(head, () => { look(head); tests.light(t.date); }, () => { look(null); tests.light(); });

    const plan = make('div', {}, make('h3', { textContent: 'Study time before it' }));
    if (study.length) plan.append(make('ul', {}, ...study.map((s) => make('li', {}, make('span', { textContent: `${dayName(s)}, ${clock(s.from)}` }), make('b', { textContent: s.title })))));
    else plan.append(make('p', { textContent: n ? 'Nothing left this week.' : 'It’s today, so there’s nothing left to plan. Good luck!' }));
    if (n > 6 - weekday() + 1) plan.append(make('p', { textContent: 'That’s just this week. Next week isn’t planned yet.' }));
    if (n) plan.append(make('a', { href: '#week', textContent: 'Open this week' }));

    const side = make('div', {}, make('h3', { textContent: 'Worth another look' }));
    if (topics.length) side.append(make('ul', {}, ...topics.map(([topic, what]) => make('li', { className: 'ts__topic' }, make('b', { textContent: topic }), make('span', { textContent: `Lost marks in ${what}` })))));
    else side.append(make('p', { textContent: 'Nothing yet. Topics that cost you marks will show up here.' }));
    if (tests.own(t)) {
      const b = make('button', { type: 'button', className: 'ts__remove', textContent: 'Remove this test' });
      b.setAttribute('aria-label', `Remove ${nameOf(t)}`);
      b.addEventListener('click', () => { opened = null; plus.focus({ focusVisible: b.matches(':focus-visible'), preventScroll: true }); tests.remove(t); });
      const edit = make('button', { type: 'button', className: 'ts__remove', textContent: 'Edit test', ariaLabel: `Edit ${nameOf(t)}` });
      edit.addEventListener('click', () => tests.edit(t));
      side.append(edit, b);
    }

    const more = make('div', { className: 'ts__more' }, make('div', { className: 'ts__in' }, make('div', { className: 'ts__two' }, plan, side)));
    const li = make('li', { className: 'ts__test' }, make('h3', {}, head), more);
    li.dataset.id = id;
    const show = (on) => { more.inert = !on; li.classList.toggle('is-open', on); head.setAttribute('aria-expanded', String(on)); draw(sign, on ? MINUS : PLUS); };
    head.addEventListener('click', () => {
      opened = opened === id ? null : id;
      [...list.children].forEach((el) => el.show(el.dataset.id === opened));
    });
    li.show = show; show(opened === id);
    return li;
  }

  function write() {                                               // every minute, and when a test or a session changes
    const all = upcoming();
    const history = PLAN.upcoming.filter((t) => ahead(t.date) < 0).sort((a, b) => b.date.localeCompare(a.date));
    const key = JSON.stringify([isoDay(new Date()), history, all.map((t) => [t, weakSpots(t), studyFor(t).map((s) => [s.id, s.day, s.from])])]);
    if (key === drawn) return;
    drawn = key;
    const [next] = all, held = list.contains(document.activeElement) && document.activeElement.closest('.ts__test')?.dataset.id;
    $('.ts__next').textContent = next ? `${nameOf(next)} ${inDays(ahead(next.date))}` : 'No tests coming up';
    $('.ts__how').textContent = next ? 'One square is one day. Blue means you’re studying for it, black is the test.' : 'Nice. Add one when you get a date, and you’ll see the days you have left.';
    list.replaceChildren(...all.map(row));
    list.hidden = !all.length;
    past.hidden = !history.length;
    $('ul', past).replaceChildren(...history.map((t) => {
      const remove = make('button', { type: 'button', textContent: 'Remove', ariaLabel: `Remove ${nameOf(t)}` });
      remove.addEventListener('click', () => { plus.focus(); tests.remove(t); });
      const when = dateOf(t.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      return make('li', {}, make('span', {}, make('b', { textContent: nameOf(t) }), make('small', { textContent: when })), remove);
    }));
    if (held) [...list.children].find((el) => el.dataset.id === held)?.querySelector('button').focus({ preventScroll: true, focusVisible: false });
  }
  plus.addEventListener('click', () => tests.add());
  glyph($('.sb__glyph', plus), 'plus');
  document.addEventListener('seven:tick', write);
  write();
})();
