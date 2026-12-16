/* Seven's grades: a row for each subject with seven squares, filled up to your grade, and your goal marked on them. With IB
   grades every blue square is a point, so the squares on the page add up to the total at the top. Open a subject to see its grades and to try the next one.
   Grades are PLAN.grades.all and the averages come from averageOf, both in sidebar.js. grades.js is the landing page's. */
(() => {
  const { $, make, draw, bitmap, wire, look, tally } = window.Seven;
  const list = $('.gb__list');
  const day = (text) => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  const round = (average) => pointOf({ average });
  const and = (words) => words.join(', ').replace(/, ([^,]*)$/, ' and $1');
  const mood = ({ average, target, gap }) => (average != null && target != null ? (gap <= 0 ? 'At your goal' : gap <= .75 ? 'Nearly there' : gap <= 1.75 ? 'Getting there' : 'A way to go')
    : average == null ? 'No grades yet' : average >= 5.5 ? 'Great' : average >= 4.5 ? 'Going well' : average >= 3.5 ? 'Getting there' : 'Needs work');
  const PLUS = bitmap(['.......', '...#...', '...#...', '.#####.', '...#...', '...#...', '.......']);
  const MINUS = bitmap(['.......', '.......', '.......', '.#####.', '.......', '.......', '.......']);

  let opened = null;
  function editActions(grade) {
    const edit = make('button', { type: 'button', textContent: 'Edit', ariaLabel: `Edit ${grade.what}` });
    const remove = make('button', { type: 'button', textContent: 'Remove', ariaLabel: `Remove ${grade.what}` });
    edit.addEventListener('click', () => window.Seven.grades.edit(grade));
    remove.addEventListener('click', () => {
      const row = remove.closest('.gb__subject');
      row.querySelector('.gb__head').focus();
      window.Seven.grades.remove(grade);
    });
    return make('span', { className: 'gb__edit' }, edit, remove);
  }
  function render() {
    const focused = document.activeElement?.dataset.gradeSubject;
    const { points: total, all, text } = tally();
    $('.gb__points').textContent = PLAN.subjects.length ? text : 'No subjects yet';
    $('.gb__how').textContent = PLAN.subjects.length ? `${all ? 'Every blue square is a point.' : 'The fuller the row, the closer to full marks.'}${PLAN.subjects.some((s) => s.target != null) ? ' The outlined one is your goal.' : ''} Open a subject to see your grades.` : 'Add a subject in Settings to start your gradebook.';

    const rows = [...PLAN.subjects].sort(byNeed).map((subject) => {
      const { id, name, average, mean } = subject, now = round(average), scale = SevenScales.of(subject), counts = total != null && scale.id === 'ib';
      const goal = subject.target == null ? -1 : round(scale.sevenths(subject.target)) - 1;
      const grades = PLAN.grades.all.filter((g) => g.subject === id), last = grades.at(-1);

      /* ---------------------------------------------------------------- the row */
      const squares = Array.from({ length: 7 }, () => make('i')), sign = make('span', { className: 'sb__glyph gb__sign' });
      const head = make('button', { type: 'button', className: 'gb__head' },
        make('span', { className: 'gb__name' }, make('b', { textContent: name }), make('span', { textContent: last ? `Last one: ${scale.show(last.grade)} in ${last.what}` : 'Nothing here yet' })),
        make('span', { className: 'gb__squares', ariaHidden: 'true' }, ...squares),
        make('span', { className: 'gb__average' }, make('span', { className: 'sb__sr', textContent: 'Average ' }), subject.shown, goal < 0 ? '' : make('span', { className: 'sb__sr', textContent: `, your goal is ${scale.show(subject.target)}` })),
        make('span', { className: 'gb__mood', textContent: mood(subject) }), sign);
      const more = make('div', { className: 'gb__more', id: `gb-${id}` });
      head.setAttribute('aria-controls', more.id);
      head.dataset.gradeSubject = id;
      wire(head, () => look(head), () => look(null));

      /* ---------------------------------------------------------------- what if */
      const answer = make('p', { className: 'gb__answer' });
      answer.setAttribute('role', 'status');
      let picked = null;
      const picks = scale.aims.map((value) => {
        const b = make('button', { type: 'button', textContent: scale.show(value) });
        b.addEventListener('click', () => pick(picked === value ? null : value));
        return b;
      });
      function pick(g) {
        picked = g;
        picks.forEach((b, k) => b.setAttribute('aria-pressed', String(scale.aims[k] === g)));
        const then = g == null ? mean : averageOf([...grades.map((x) => x.grade), g]), will = then == null ? 0 : round(scale.sevenths(then)), points = total - now + will;
        squares.forEach((i, k) => { i.className = `${k < Math.min(now, will) ? 'is-on' : k < will ? 'is-more' : k < now ? 'is-less' : ''}${k === goal ? ' is-goal' : ''}`; });
        if (g == null) { answer.textContent = 'Pick one to find out. It won’t be saved.'; return; }
        const to = scale.mean(then), reach = subject.target != null && then >= subject.target && !(mean >= subject.target);
        const move = mean == null ? `${name} would start at ${to}.` : to === subject.shown ? `${name} would stay at ${to}.` : `${name} would go ${then > mean ? 'up' : 'down'} from ${subject.shown} to ${to}.`;
        answer.textContent = [move, reach ? 'That’s your goal.' : '', !counts ? '' : points === total ? `You’d still have ${total} points.` : `You’d have ${points} points.`].filter(Boolean).join(' ');
      }

      more.append(make('div', { className: 'gb__in' }, make('div', { className: 'gb__two' },
        make('div', {}, make('h3', { textContent: 'Your grades' }),
          grades.length ? make('ul', { className: `gb__grades${scale.max > 9 ? ' is-wide' : ''}` }, ...[...grades].reverse().map((g) => make('li', {},
            make('b', { textContent: scale.show(g.grade) }),
            make('span', { className: 'gb__what' }, make('span', {}, make('small', { className: 'gb__kind', textContent: gradeKind(g) }), g.what), g.topics?.length ? make('span', { textContent: `Lost marks on ${and(g.topics)}` }) : ''),
            make('span', { className: 'gb__day' }, day(g.date), editActions(g))))) : make('p', { textContent: 'Your first grade will show up here.' }),
          grades.length > 1 ? make('p', { className: 'gb__newer', textContent: 'Newer grades count a bit more in your average.' }) : ''),
        make('div', {}, make('h3', { textContent: 'What if your next grade is…', id: `gb-if-${id}` }),
          (() => { const g = make('div', { className: `gb__picks${scale.max > 99 ? ' is-wide' : ''}` }, ...picks); g.setAttribute('role', 'group'); g.setAttribute('aria-labelledby', `gb-if-${id}`); return g; })(),
          answer))));

      const row = { show(on) {
        more.inert = !on; li.classList.toggle('is-open', on);
        head.setAttribute('aria-expanded', String(on)); draw(sign, on ? MINUS : PLUS);
        if (!on) pick(null);
      } };
      head.addEventListener('click', () => {
        const on = opened !== id;
        list.querySelector('.is-open')?.closeGradeRow(); opened = on ? id : null;
        if (on) row.show(true);
      });
      const li = make('li', { className: 'gb__subject' }, make('h3', {}, head), more);
      li.closeGradeRow = () => row.show(false);
      pick(null); row.show(opened === id);
      return li;
    });
    list.replaceChildren(...rows);
    if (focused) list.querySelector(`[data-grade-subject="${focused}"]`)?.focus();
  }
  document.addEventListener('seven:grades', render);
  render();
})();
