/* Seven's rules: one set of squares regroups on the board into a picture of each rule as you
   scroll the pinned section (or follow a rule's link). The board is 28 units across and 18 down;
   every picture is a list of squares (x, y, kind) and the words that go with it. */
(() => {
  const sec = document.querySelector('.rl');
  if (!sec) return;
  const track = sec.querySelector('.rl__track');
  const stage = sec.querySelector('.rl__stage');
  const pxBox = stage.querySelector('.rl__px');
  const lbBox = stage.querySelector('.rl__labels');
  const links = [...sec.querySelectorAll('.rl__rule')];
  const capT = sec.querySelector('.rl__cap-t');
  const capN = sec.querySelector('.rl__cap-n');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 84;

  const block = (out, x, y, w, h, k, px = 1) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push({ x: x + i * px, y: y + j * px, k });
  };
  const L = (x, y, html, cls = '', w) => ({ x, y, html, cls, w });
  const two = (long, short) => `<span class="lg">${long}</span><span class="sh">${short}</span>`;

  /* 1. Tests come first: the days up to Monday's Physics test */
  const tests = () => {
    const s = [], l = [];
    const base = 12.8;
    const days = [
      ['Wed 9', two('A.2 Forces', 'A.2'), '1 of 2', 3, 'k-g4'],
      ['Thu 10', two('A.1 Kinematics', 'A.1'), '1 of 2', 3, 'k-g4'],
      ['Fri 11', two('A.2 Forces', 'A.2'), '2 of 2', 3, 'k-g4'],
      ['Sat 12', two('A.1 Kinematics', 'A.1'), '2 of 2', 3, 'k-g4'],
      ['Sun 13', two('Paper 2', 'P2'), 'Timed', 4, 'k-ink'],
      ['Mon 14', two('Physics test', 'Test'), '08:10', 5, 'k-ring'],
    ];
    days.forEach(([d, t, n, h, k], i) => {
      const x = .3 + i * 4.6;
      block(s, x, base - h, 4, h, k);
      l.push(L(x, base - h - .45, `<b>${t}</b><span>${n}</span>`, 'up', 4.4));
      l.push(L(x, base + .55, i === 5 ? `<b>${d}</b>` : d, '', 4.4));
    });
    l.push(L(0, base + .07, '', 'hl', 28));
    return { s, l, cap: ['Physics test, Monday 14 December', 'Rule 1 of 4'] };
  };

  /* 2. Time by the gap to 7: each subject's average, then the sessions it gets */
  const gap = () => {
    const s = [], l = [];
    const subj = [
      [two('Modern Greek', 'Greek'), 3, 0, 'k-g3', 6, 0, '3.0', '3h 30m'],
      [two('Math HL', 'Math'), 3, .8, 'k-g4', 6, 0, '3.8', '3h 30m'],
      [two('Computer Science HL', 'CS'), 3, .8, 'k-g4', 4, 0, '3.8', '2h 20m'],
      [two('Physics', 'Physics'), 4, 0, 'k-g4', 2, 5, '4.0', '4h 05m'],
      [two('Business', 'Business'), 5, 0, 'k-g5', 2, 0, '5.0', '1h 10m'],
      [two('English B HL', 'English'), 5, 0, 'k-g5', 2, 0, '5.0', '1h 10m'],
    ];
    l.push(L(7.4, .55, 'Average', 'hd', 8));
    l.push(L(17, .55, 'Sessions this week', 'hd', 10));
    subj.forEach(([name, full, part, k, n, t, avg, hrs], i) => {
      const y = 2.4 + i * 2.6;
      for (let c = 0; c < 7; c++) s.push({ x: 7.4 + c, y, k: c < full ? k : c === full && part ? 'k-part' : 'k-hol' });
      for (let c = 0; c < n + t; c++) s.push({ x: 17 + c, y, k: c < n ? k : 'k-ink' });
      l.push(L(.3, y + .43, `<b>${name}</b>`, 'mid', 6.8));
      l.push(L(14.6, y + .43, avg, 'mid num', 2.2));
      l.push(L(27.7, y + .43, hrs, 'end num', 4));
    });
    l.push(L(17, 2.4 + 6 * 2.6 - .2, '<span>Ink: sessions for Monday&rsquo;s test</span>', 'hd', 11));
    return { s, l, cap: ['Sessions this week, by subject', 'Rule 2 of 4'] };
  };

  /* 3. Weak topics before the rest: Math HL's topics, first in syllabus order, then sorted */
  const topics = [
    // name, state, state word, sessions this week, place in the plan
    ['Sequences &amp; series', 'k-g5', 'Lost marks', 3, 1],
    ['Exponents &amp; logs', 'k-g3', 'Weak', 2, 0],
    ['Binomial theorem', 'k-g5', 'Quiet two weeks', 0, 3],
    ['Proofs', 'k-g5', 'Lost marks', 1, 2],
    ['Functions', 'k-blue', 'Solid', 0, 5],
    ['Trigonometry', 'k-g5', 'Quiet two weeks', 0, 4],
    ['Vectors', 'k-blue', 'Solid', 0, 6],
    ['Statistics', 'k-blue', 'Solid', 0, 7],
    ['Probability', 'k-blue', 'Solid', 0, 8],
    ['Differentiation', 'k-blue', 'Solid', 0, 9],
    ['Integration', 'k-blue', 'Solid', 0, 10],
    ['Financial math', 'k-blue', 'Solid', 0, 11],
  ];
  const weak = () => {
    const row = (i) => 1.55 + i * 1.36;
    const place = (sorted) => {
      const s = [];
      topics.forEach(([, k, , n, rank], i) => {
        const y = row(sorted ? rank : i);
        for (let c = 0; c < 3; c++) s.push({ x: .3 + c, y, k });
        // the sessions only show once the topics are in planning order
        for (let c = 0; c < 3; c++) s.push(c < n && sorted ? { x: 23.6 + c * 1.1, y, k: 'k-plan' } : null);
      });
      return s;
    };
    const l = [L(23.6, .15, 'This week', 'hd', 4.4)];
    topics.forEach(([name, , word, n, rank]) => {
      const y = row(rank) + .43;
      l.push(L(4.3, y, rank < 5 ? `<b>${name}</b>` : name, 'mid', 10.5));
      l.push(L(15.2, y, word, 'mid', 8));
    });
    return { a: place(false), s: place(true), l, lag: 2.1, cap: ['Math HL topics, in the order Seven plans them', 'Rule 3 of 4'] };
  };

  /* 4. A plan you can keep: Friday 11 December, 16:00 to 23:00, five minutes a square */
  const limits = () => {
    const at = (t) => { const [h, m] = t.split(':').map(Number); return (h - 16) * 12 + m / 5; };
    const pos = (slot) => ({ x: 7.2 + (slot % 6) * 1.1, y: 1.15 + Math.floor(slot / 6) * 1.1 });
    const kind = Array(84).fill('k-free');
    const fill = (from, n, k) => { for (let i = 0; i < n; i++) kind[at(from) + i] = k; };
    fill('16:30', 7, 'k-g4');      // Computer Science, 35 minutes
    fill('17:05', 7, 'k-g3');      // Modern Greek
    fill('18:00', 24, 'k-ring');   // the school concert
    fill('22:30', 6, 'k-off');     // after the last session may end
    const ph = at('20:15'), clash = at('18:15');
    const order = [...Array(84).keys()].filter((i) => i < ph || i >= ph + 7);
    // the free squares, then the seven Physics squares last, so they can be moved on their own
    const b = order.map((i) => ({ ...pos(i), k: kind[i] }));
    const a = b.slice();
    for (let i = 0; i < 7; i++) { b.push({ ...pos(ph + i), k: 'k-g4' }); a.push({ ...pos(clash + i), k: 'k-g4' }); }
    const l = [];
    for (let h = 16; h <= 22; h++) l.push(L(6.4, pos((h - 16) * 12).y + .43, `${h}:00`, 'end num', 4));
    const say = (t, html) => l.push(L(14.6, pos(at(t)).y + .43, html, 'mid', 13));
    say('16:30', `<span><b>16:30</b> Computer Science</span>`);
    say('17:05', `<span><b>17:05</b> Modern Greek</span>`);
    say('18:00', `<span><b>18:00</b> School concert</span><span>From your calendar</span>`);
    say('20:15', `<span><b>20:15</b> Physics</span><span>Moved off the concert</span>`);
    l.push(L(7.05, pos(at('22:30')).y - .12, `<span>Nothing after 22:30</span>`, 'cut', 6.7));
    return { a, s: b, l, lag: 2.1, cap: ['Friday 11 December, five minutes a square', 'Rule 4 of 4'] };
  };

  const pictures = [tests(), gap(), weak(), limits()];

  /* the squares, scattered and hidden until the board first comes into view */
  const sq = Array.from({ length: N }, () => {
    const i = document.createElement('i');
    i.className = 'gone';
    i.style.setProperty('--x', (Math.random() * 27).toFixed(2));
    i.style.setProperty('--y', (Math.random() * 17).toFixed(2));
    pxBox.append(i);
    return i;
  });
  const sets = pictures.map((p) => {
    const set = document.createElement('div');
    set.className = 'rl__set';
    if (p.lag && !still) set.style.setProperty('--lag', `${p.lag}s`);
    p.l.forEach(({ x, y, html, cls, w }) => {
      const e = document.createElement('div');
      e.className = `rl__l ${cls}`.trim();
      e.style.cssText = `--x: ${x}; --y: ${y}${w ? `; --w: ${w}` : ''}`;
      e.innerHTML = html;
      set.append(e);
    });
    lbBox.append(set);
    return set;
  });

  const flicks = ['var(--hx-ink)', 'var(--hx-blue)', 'var(--hx-g5)', 'var(--hx-g2)'];
  const lay = (list, spread) => {
    const movers = [];
    sq.forEach((e, i) => {
      const p = list[i];
      if (!p) { e.classList.add('gone'); e.classList.remove('is-fly'); return; }
      const moved = e.style.getPropertyValue('--x') !== String(p.x) || e.style.getPropertyValue('--y') !== String(p.y);
      e.style.setProperty('--x', p.x);
      e.style.setProperty('--y', p.y);
      e.style.setProperty('--d', still ? '0ms' : `${Math.round(Math.random() * spread)}ms`);
      e.style.setProperty('--fl', flicks[(i * 7) % flicks.length]);
      e.className = p.k;
      if (moved && !still) movers.push(e);
    });
    if (movers.length) { void pxBox.offsetWidth; movers.forEach((e) => e.classList.add('is-fly')); }
  };

  let cur = -1, later;
  const go = (n) => {
    if (n === cur) return;
    cur = n;
    clearTimeout(later);
    const p = pictures[n];
    sets.forEach((s, i) => s.classList.toggle('on', i === n));
    links.forEach((a, i) => {
      if (i === n) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
      a.classList.toggle('is-past', i < n);
    });
    capT.textContent = p.cap[0];
    capN.textContent = p.cap[1];
    if (p.a && !still) {
      lay(p.a, 260);
      later = setTimeout(() => lay(p.s, 140), 1150);
    } else lay(p.s, 260);
  };

  const stepNow = () => {
    const r = track.getBoundingClientRect();
    const run = r.height - innerHeight;
    const prog = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
    return Math.min(3, Math.floor(prog * 4));
  };

  // the rule list shows rule 1 from the start; the board waits until it is in view
  let shown = false, queued = false;
  const tick = () => { queued = false; if (shown) go(stepNow()); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  document.addEventListener('scroll', ask, { passive: true, capture: true });
  addEventListener('resize', ask);
  if ('IntersectionObserver' in window && !still) {
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      shown = true;
      go(stepNow());
    }, { rootMargin: '0px 0px -25% 0px' });
    io.observe(stage);
  } else { shown = true; go(stepNow()); }
})();
