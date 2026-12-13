/* Seven's grades: the rules pick out the days they changed in the topic graph, and a note
   follows the mouse over the graph to say what happened to a topic that day. */
(() => {
  const board = document.querySelector('.gr__board');
  if (!board) return;
  const graph = board.querySelector('.gr__graph');
  const rules = [...board.querySelectorAll('.gr__rule')];
  let pinned = null;

  const show = (key) => {
    if (key) graph.dataset.r = key; else delete graph.dataset.r;
    rules.forEach((b) => b.classList.toggle('is-lit', b.dataset.r === key));
  };

  rules.forEach((b) => {
    const key = b.dataset.r;
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(key); });
    b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(pinned); });
    b.addEventListener('focus', () => show(key));
    b.addEventListener('blur', () => show(pinned));
    b.addEventListener('click', () => {
      pinned = pinned === key ? null : key;
      rules.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.r === pinned)));
      show(pinned);
    });
  });

  // the note: which topic, which day, what happened
  const tip = board.querySelector('.gr__tip');
  const start = new Date(2026, 9, 5);
  const today = 65;
  const grades = { 4: 'Oct test', 25: 'Oct quiz', 49: 'Nov exam' };
  const state = { n: 'not graded yet', w: 'Weak', m: 'Improving', s: 'Solid' };
  const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const say = (cell) => {
    const row = cell.closest('.gr__row');
    const i = [...cell.parentNode.children].indexOf(cell);
    const day = new Date(start); day.setDate(start.getDate() + i);
    const when = i === today ? 'today' : fmt.format(day);
    const c = cell.classList;
    if (c.contains('q')) return `<b>${grades[i]}</b>, ${when}: grade ${cell.textContent}`;
    if (row.classList.contains('gr__row--grades')) return '';
    const topic = esc(row.querySelector('.gr__t').textContent);
    const now = Object.keys(state).find((k) => c.contains(k));
    let what;
    if (c.contains('o')) what = 'session planned';
    else if (c.contains('f')) return '';
    else if (c.contains('g')) what = now === 'w' ? `${grades[i]}, ticked as a topic that cost marks, now Weak` : `${grades[i]}, now Solid`;
    else if (c.contains('x')) what = `session done, now ${state[now]}`;
    else if (c.contains('k')) what = `two weeks without a session, back to ${state[now]}`;
    else what = state[now];
    return `<b>${topic}</b>, ${when}: ${what}`;
  };

  graph.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const cell = e.target.closest('.gr__cells > i');
    const text = cell && say(cell);
    if (!text) { tip.hidden = true; return; }
    tip.innerHTML = text;
    const r = cell.getBoundingClientRect(), b = board.getBoundingClientRect();
    tip.style.left = `${r.left + r.width / 2 - b.left}px`;
    tip.style.top = `${r.top - b.top}px`;
    tip.hidden = false;
    // keep the note inside the board
    const t = tip.getBoundingClientRect();
    const shift = Math.min(0, b.right - t.right - 8) || Math.max(0, b.left - t.left + 8);
    if (shift) tip.style.left = `${parseFloat(tip.style.left) + shift}px`;
  });
  graph.addEventListener('pointerleave', () => { tip.hidden = true; });

  // the line on today, and where the graph scrolls sideways, today in view
  const scroll = board.querySelector('.gr__scroll');
  const line = document.createElement('i');
  line.className = 'gr__now';
  line.setAttribute('aria-hidden', 'true');
  line.style.setProperty('--c', today);
  graph.append(line);
  if (scroll.scrollWidth > scroll.clientWidth) scroll.scrollLeft = scroll.scrollWidth;

  // each square knows its day, so a rule's highlight can run across the term
  const cells = [...graph.querySelectorAll('.gr__rows .gr__cells')].map((r) => [...r.children]);
  cells.forEach((row) => row.forEach((cell, i) => cell.style.setProperty('--col', i)));

  // the words wait for the pixel seam to settle, then the heading rises a line at a time
  const sec = board.closest('.gr');
  const title = sec.querySelector('.gr__title');
  let wordsAt = 0;                 // when the heading began to rise (0: not yet)
  let graphWaiting = false;        // the graph is in view, waiting its turn
  const resolve = () => {
    graph.classList.replace('is-waiting', 'is-in');
    // once the last square has landed, the squares go back to fading for the rules and the rows
    setTimeout(() => graph.classList.remove('is-in'), 760 + 70 * 5 + 300);
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    sec.classList.add('is-veiled');
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      sec.classList.replace('is-veiled', 'is-shown');
      wordsAt = performance.now();
      if (graphWaiting) setTimeout(resolve, 650);
    }, { rootMargin: '0px 0px -28% 0px' });
    seen.observe(title);
  } else wordsAt = -1;

  // the graph resolves once, after the words: every square lands at its own moment,
  // flashing ink or a bright blue first (grades.css)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const flashes = ['var(--hx-ink)', 'var(--hx-blue)', 'var(--hx-g5)', 'var(--hx-g2)'];
  cells.forEach((row) => row.forEach((cell, i) => {
    cell.style.setProperty('--d', `${Math.round(Math.random() * 760 + i * 5)}ms`);
    cell.style.setProperty('--flash', cell.className ? flashes[Math.floor(Math.random() * flashes.length)] : 'transparent');
  }));
  graph.classList.add('is-waiting');
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    // after the heading has had its moment
    if (!wordsAt) { graphWaiting = true; return; }
    setTimeout(resolve, Math.max(0, 650 - (performance.now() - wordsAt)));
  }, { rootMargin: '0px 0px -30% 0px' });
  io.observe(scroll);
})();
