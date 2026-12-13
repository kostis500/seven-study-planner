/* Seven's Dot: choose a question and Dot answers. A change comes as a card; OK changes the plan
   under the conversation (the new sessions land square by square), Cancel leaves it as it was.
   The first question plays by itself the first time the section comes into view. */
(() => {
  const app = document.querySelector('.dt__app');
  if (!app) return;
  const log = app.querySelector('.dt__log');
  const daysEl = app.querySelector('.dt__days');
  const asks = [...document.querySelectorAll('.dt__ask')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* the plan, Wednesday 9 to Monday 14 December (the same sessions as the week above) */
  const DAYS = [['Wed', 9], ['Thu', 10], ['Fri', 11], ['Sat', 12], ['Sun', 13], ['Mon', 14]];
  const BASE = [
    { id: 'w1', d: 0, t: '16:20', s: 'en', n: 'English B', done: true },
    { id: 'w2', d: 0, t: '17:00', s: 'ma', n: 'Math' },
    { id: 'w3', d: 0, t: '17:35', s: 'gr', n: 'Greek' },
    { id: 'w4', d: 0, t: '18:10', s: 'cs', n: 'Comp. Sci.' },
    { id: 'h1', d: 1, t: '17:35', s: 'bm', n: 'Business' },
    { id: 'h2', d: 1, t: '18:10', s: 'ma', n: 'Math' },
    { id: 'h3', d: 1, t: '19:30', s: 'gr', n: 'Greek' },
    { id: 'f1', d: 2, t: '16:30', s: 'cs', n: 'Comp. Sci.' },
    { id: 'f2', d: 2, t: '17:05', s: 'gr', n: 'Greek' },
    { id: 'f3', d: 2, t: '18:00', s: 'ev', n: 'Concert', k: 'is-ev' },
    { id: 's1', d: 3, t: '10:00', s: 'ma', n: 'Math' },
    { id: 's2', d: 3, t: '10:35', s: 'en', n: 'English B' },
    { id: 's3', d: 3, t: '11:10', s: 'gr', n: 'Greek' },
    { id: 'u1', d: 4, t: '10:35', s: 'cs', n: 'Comp. Sci.' },
    { id: 'u2', d: 4, t: '11:10', s: 'bm', n: 'Business' },
    { id: 'u3', d: 4, t: '11:45', s: 'ma', n: 'Math' },
  ];
  const TEST = [
    { id: 'p1', d: 0, t: '19:30', s: 'ph', n: 'Physics' },
    { id: 'p2', d: 1, t: '17:00', s: 'ph', n: 'Physics' },
    { id: 'p3', d: 2, t: '20:15', s: 'ph', n: 'Physics' },
    { id: 'p4', d: 3, t: '12:30', s: 'ph', n: 'Physics' },
    { id: 'p5', d: 4, t: '10:00', s: 'ph', n: 'Paper 2', k: 'is-pp' },
    { id: 'p6', d: 5, t: '08:10', s: 'ph', n: 'Test', k: 'is-test' },
  ];
  const state = { test: false, moved: false };
  const sessions = () => {
    const all = BASE.map((x) => (x.id === 'f2' && state.moved ? { ...x, d: 3, t: '15:00' } : x));
    return state.test ? all.concat(TEST) : all;
  };

  const strip = '<span class="dt__strip" aria-hidden="true">' + Array.from({ length: 7 }, (_, j) => `<i style="--j: ${j}"></i>`).join('') + '</span>';
  const render = (fresh = []) => {
    const list = sessions();
    daysEl.innerHTML = DAYS.map(([w, n], d) => {
      const items = list.filter((x) => x.d === d).sort((a, b) => a.t.localeCompare(b.t));
      return `<li class="dt__day${d === 0 ? ' is-today' : ''}"><h3>${w}<b>${n}</b></h3><ul>${items.map((x) => {
        const k = fresh.indexOf(x.id);
        const cls = ['dt__s', x.k, x.done && 'is-done', k > -1 && 'is-new'].filter(Boolean).join(' ');
        return `<li class="${cls}" data-s="${x.s}" data-id="${x.id}"${k > -1 ? ` style="--k: ${k * 180}ms"` : ''}>${strip}<span>${x.t} ${x.n}</span></li>`;
      }).join('')}</ul></li>`;
    }).join('');
  };
  const change = (out, fresh) => {
    const leaving = out.map((id) => daysEl.querySelector(`[data-id="${id}"]`)).filter(Boolean);
    leaving.forEach((e) => e.classList.add('is-out'));
    setTimeout(() => render(fresh), leaving.length && !still ? 480 : 0);
  };

  /* what Dot says */
  const Q = {
    test: {
      me: 'Physics test on Monday, kinematics and forces. Can you fit it in?',
      run: () => (state.test
        ? { bot: 'It’s already in: Physics test, Monday 14 December, with four sessions and a timed Paper 2 before it.' }
        : { bot: 'Yes. I’d add it for Monday 14 December with A.1 and A.2, plan two sessions on each before then, and a timed Paper 2 on Sunday.', card: 'test' }),
    },
    why: {
      me: 'Why so much Greek this week?',
      run: () => ({ bot: 'Modern Greek averages 3.0, the furthest of your six subjects from a 7, so it gets six sessions this week. Math HL gets as many: it averages 3.8, and Higher Level subjects get 20% more time.', meter: 3 }),
    },
    move: {
      me: 'Can Friday’s Greek move to the weekend?',
      run: () => (state.moved
        ? { bot: 'It already has: Paper 1 writing is on Saturday at 15:00.' }
        : { bot: 'Yes. Saturday at 15:00 is free. That gives Saturday two Greek sessions, the most Seven plans for one subject in a day.', card: 'move' }),
    },
  };
  const CARDS = {
    test: {
      h: 'New test', b: 'Physics test, Mon 14 Dec',
      chips: ['A.1 Kinematics', 'A.2 Forces &amp; momentum'], p: 'Four sessions and a timed Paper 2 before it',
      done: 'Added. Five sessions before Monday.',
      apply: () => { state.test = true; change([], TEST.map((x) => x.id)); },
    },
    move: {
      h: 'Move a session', b: 'Paper 1: writing, Modern Greek',
      p: 'Fri 11, 17:05 to Sat 12, 15:00',
      done: 'Moved to Saturday at 15:00.',
      apply: () => { state.moved = true; change(['f2'], ['f2']); },
    },
  };

  let token = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  const add = (tag, cls, html) => {
    const e = document.createElement(tag);
    e.className = cls;
    e.innerHTML = html;
    log.append(e);
    log.scrollTop = log.scrollHeight;
    return e;
  };

  const card = (key) => {
    const c = CARDS[key];
    const e = add('div', 'dt__card dt__in', `<p class="dt__card-h"><i></i>${c.h}</p><b>${c.b}</b>`
      + (c.chips ? `<p class="dt__chips">${c.chips.map((x) => `<span>${x}</span>`).join('')}</p>` : '')
      + `<p class="dt__card-p">${c.p}</p>`
      + '<p class="dt__card-f"><button class="dt__ok" type="button">OK</button><button class="dt__no" type="button">Cancel</button></p>');
    const foot = e.querySelector('.dt__card-f');
    const settle = (ok) => {
      foot.outerHTML = `<p class="dt__done${ok ? '' : ' is-no'}">${ok ? c.done : 'Cancelled. Nothing changed.'}</p>`;
      log.focus({ preventScroll: true });
      if (ok) c.apply();
    };
    e.querySelector('.dt__ok').addEventListener('click', () => settle(true));
    e.querySelector('.dt__no').addEventListener('click', () => settle(false));
  };

  const play = async (key) => {
    const my = ++token;
    asks.forEach((b) => b.classList.toggle('is-on', b.dataset.q === key));
    const q = Q[key], r = q.run();
    log.innerHTML = '';
    log.setAttribute('aria-busy', 'true');
    add('p', 'dt__me dt__in', q.me);
    await wait(420); if (my !== token) return;
    const dots = add('div', 'dt__dots dt__in', '<i></i><i></i><i></i>');
    dots.setAttribute('aria-hidden', 'true');
    await wait(850); if (my !== token) return;
    dots.remove();
    const bot = add('p', 'dt__bot dt__in', '');
    if (still) bot.textContent = r.bot;
    else {
      for (const w of r.bot.split(' ')) {
        const s = document.createElement('span');
        s.className = 'dt__w';
        s.textContent = `${w} `;
        bot.append(s);
        log.scrollTop = log.scrollHeight;
        await wait(24); if (my !== token) return;
      }
    }
    if (r.meter) {
      bot.insertAdjacentHTML('beforeend', `<span class="dt__m dt__in"><span class="dt__face dt__face--s" aria-hidden="true"></span>Modern Greek, 3.0<span class="dt__meter" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => `<i${i < r.meter ? ' class="on"' : ''}></i>`).join('')}</span></span>`);
    }
    log.setAttribute('aria-busy', 'false');
    log.scrollTop = log.scrollHeight;
    if (r.card) { await wait(280); if (my !== token) return; card(r.card); }
  };

  asks.forEach((b) => b.addEventListener('click', () => play(b.dataset.q)));
  log.innerHTML = '';
  render();

  // the first question plays itself once, when the conversation comes into view
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      if (!token) setTimeout(() => { if (!token) play('test'); }, still ? 0 : 450);
    }, { threshold: .45 });
    io.observe(log);
  } else play('test');
})();
