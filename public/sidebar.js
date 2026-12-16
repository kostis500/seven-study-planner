/* Seven's sidebar: the icons, the day down its edge, Dot, folding, and which page is open.
   topbar.js runs after this one and draws with the same pieces (window.Seven, at the foot). */

const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const PLAN = {
  subjects: SevenData.state.subjects,
  study: SevenData.state.availability,
  week: { sessions: [], events: [] },
  grades: { all: SevenData.state.grades },
  tests: 0,
  upcoming: [],
};

// what a grade was for; grades saved before there was a choice were tests
const GRADE_KINDS = { test: 'Test', exam: 'Exam', term: 'Term' };
const gradeKind = (g) => GRADE_KINDS[g.kind] ?? GRADE_KINDS.test;

// each older grade counts 30% less than the one after it; grades are oldest first
const KEEP = .7;
const averageOf = (grades) => {
  let sum = 0, all = 0;
  grades.forEach((g, i) => { const w = KEEP ** (grades.length - 1 - i); sum += g * w; all += w; });
  return all ? sum / all : null;
};
function calculateGrades() {
  PLAN.grades.all.sort((a, b) => a.date.localeCompare(b.date));
  PLAN.grades.count = PLAN.grades.all.length;
  PLAN.subjects.forEach((s) => {
    const scale = SevenScales.of(s), mean = averageOf(PLAN.grades.all.filter((g) => g.subject === s.id).map((g) => g.grade));
    s.mean = mean;                                                // on its own scale: 5.4, 1340, 82
    s.average = mean == null ? null : scale.sevenths(mean);       // the same out of seven, for the squares
    s.shown = mean == null ? '–' : scale.mean(mean);              // and as it's written
    s.gap = mean == null ? null : scale.sevenths(s.target ?? scale.max) - s.average;      // how far it is from your goal
  });
}
// the subjects that need you most come first; the ones without grades go last
const byNeed = (a, b) => (b.gap ?? -9) - (a.gap ?? -9);
const farFrom = (s) => (s.target != null ? 'your goal' : SevenScales.of(s).id === 'ib' ? 'a 7' : 'full marks');
// the line over your grades: points for the subjects out of 7, the way the IB adds them up, or how many are where you want them
const pointOf = (s) => (s.average == null ? 0 : Math.max(1, Math.min(7, Math.round(s.average))));
function tally() {
  const counted = PLAN.subjects.filter((s) => s.scale !== 'core'), graded = PLAN.subjects.filter((s) => s.mean != null), aimed = graded.filter((s) => s.target != null);
  const ib = counted.filter((s) => SevenScales.of(s).id === 'ib'), all = ib.length === counted.length;
  if (ib.length && (all || ib.length > 2)) { const points = ib.reduce((n, s) => n + pointOf(s), 0); return { points, all, text: `${points} of ${ib.length * 7} ${all ? '' : 'IB '}points` }; }
  if (aimed.length) return { text: `${aimed.filter((s) => s.mean >= s.target).length} of ${aimed.length} at your goal` };
  return { text: graded.length ? `${graded.length} of ${PLAN.subjects.length} graded` : 'No grades yet' };
}
calculateGrades();

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sb = $('.sb'), root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 899px)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TONES = [];
  let grid;
  function readTheme() {
    const [outline, ...tones] = window.SevenTheme.colors('grid', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'blue');
    grid = outline;
    TONES.splice(0, TONES.length, null, ...tones);
  }
  readTheme();;
  const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };

  const minutes = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m; };
  const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const subjectOf = (id) => PLAN.subjects.find((s) => s.id === id);
  const weekday = () => (new Date().getDay() + 6) % 7;
  const sessions = [];                                            // today's, in order; the same objects as PLAN.week.sessions
  function slice() {
    const week = PLAN.week, all = week.sessions;
    all.forEach((s) => { s.from = minutes(s.start); s.to = s.from + s.minutes; s.name = subjectOf(s.subject)?.name ?? ''; });
    all.sort((a, b) => a.day - b.day || a.from - b.from);
    sessions.splice(0, sessions.length, ...all.filter((s) => s.day === weekday()));
    week.planned = all.length; week.done = all.filter((s) => s.done).length;
    week.days = Array.from({ length: 7 }, (_, d) => all.filter((s) => s.day === d).length);
  }
  slice();
  const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

  /* ================================================================ the icons, 7 by 7
     Each is a list of [column, row, opacity or colour]. currentColor, so a chosen row turns them white. */
  const bitmap = (rows) => rows.flatMap((line, r) => [...line].flatMap((ch, c) => (ch === '#' ? [[c, r]] : ch === '-' ? [[c, r, .3]] : [])));
  const GLYPHS = {
    find: () => bitmap(['.###...', '#...#..', '#...#..', '#...#..', '.###...', '.....#.', '......#']),
    play: () => bitmap(['.#.....', '.###...', '.####..', '.######', '.####..', '.###...', '.#.....']),
    pause: () => bitmap(['.......', '.##.##.', '.##.##.', '.##.##.', '.##.##.', '.##.##.', '.......']),
    check: () => bitmap(['.......', '......#', '.....##', '#...##.', '##.##..', '.###...', '..#....']),
    plus: () => bitmap(['.......', '...#...', '...#...', '.#####.', '...#...', '...#...', '.......']),
    friends: () => bitmap(['.##..#.', '.##..#.', '.......', '.##..#.', '####.##', '####.##', '.......']),
    tests: () => bitmap(['.#.....', '.#####.', '.######', '.#####.', '.#.....', '.#.....', '.#.....']),
    dot: () => '<path d="M0 0h27v27H0zM8 8v10h4V8zM15 8v10h4V8z" fill-rule="evenodd"/>',     // solid, as Dot is
    fold: () => bitmap(['#######', '#-#...#', '#-#...#', '#-#...#', '#-#...#', '#-#...#', '#######']),
    settings: () => bitmap(['..###..', '.##.##.', '##...##', '#.....#', '##...##', '.##.##.', '..###..']),
    admin: () => bitmap(['#######', '#.....#', '#...#.#', '#..##.#', '##.#.##', '.##.##.', '...#...']),
    // one line for each session, up to four; the ones behind you are pale
    today: () => {
      const list = sessions.slice(0, 4);
      while (list.length < 4) list.push(null);
      return list.flatMap((s, i) => [0, 2, 3, 4, 5, 6].map((c) => [c, i * 2, s && !s.done && s.to > nowMinutes() ? 1 : .3]));
    },
    week: () => bitmap(['.#...#.', '#######', '#.....#', '#.#.#.#', '#.....#', '#.#.#.#', '#######']),
    // a tray with a message dropping into it
    inbox: () => bitmap(['..###..', '..#.#..', '..###..', '.......', '#.....#', '###.###', '#######']),
    grades: () => bitmap(['...#...', '.#####.', '#######', '.#####.', '..###.#', '.#####.', '..###..']),
    // two Dots side by side, studying together
    community: () => bitmap(['.......', '###.###', '#.#.#.#', '###.###', '###.###', '.......', '#######']),
  };
  const draw = (el, squares) => {
    const rects = typeof squares === 'string' ? [squares] : squares.map(([x, y, o]) => `<rect x="${x * 4}" y="${y * 4}" width="3" height="3"${typeof o === 'string' ? ` fill="${o}"` : o && o < 1 ? ` opacity="${o}"` : ''}/>`);
    el.innerHTML = `<svg viewBox="0 0 27 27" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${rects.join('')}</svg>`;
  };
  const glyphs = () => $$('[data-glyph]').forEach((el) => { if (GLYPHS[el.dataset.glyph]) draw(el, GLYPHS[el.dataset.glyph]()); });

  function avatar(key, ...elements) {
    let h = 2166136261;
    for (const ch of String(key)) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    const squares = [];
    for (let y = 0; y < 7; y++) for (let x = 0; x < 4; x++) {
      h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0;
      const tone = `var(--hx-g${[2, 2, 4, 7, 7][(h >>> 5) % 5]})`;
      squares.push([x, y, tone]);
      if (x < 3) squares.push([6 - x, y, tone]);
    }
    elements.forEach((element) => draw(element, squares));
  }

  // an average as 49 squares filled from the foot, in the blue of its grade; the rest is the gap to a 7
  const level = (average, chosen) => {
    const filled = Math.round((average ?? 0) * 7), tone = `var(--hx-g${clamp(Math.round(average ?? 1), 1, 7)})`;
    return Array.from({ length: 49 }, (_, k) => [k % 7, 6 - Math.floor(k / 7), k < filled ? (chosen ? 'var(--hx-on-blue)' : tone) : (chosen ? .28 : 'var(--hx-empty-grade)')]);
  };

  /* ================================================================ the rows */
  // Each highlight breaks into a slightly different five-column pixel edge.
  const EDGES = {
    today:  ['####.', '##...', '###.#', '##...', '####.'],
    week:   ['##...', '###..', '####.', '#####', '###..'],
    inbox:  ['###..', '##.#.', '####.', '##...', '###.#'],
    grades: ['##.#.', '###..', '##.##', '####.', '###..'],
    tests:  ['####.', '#####', '####.', '##...', '#....'],
    dot:    ['###..', '#.#.#', '#.#.#', '###..', '####.'],
    community: ['##.#.', '####.', '##...', '###.#', '####.'],
    gr:     ['###..', '##.##', '####.', '##.#.', '##...'],
    ma:     ['##...', '###..', '##.#.', '###..', '####.'],
    cs:     ['###.#', '##...', '####.', '#.##.', '###..'],
    ph:     ['##...', '###..', '####.', '##.##', '##.#.'],
    bm:     ['####.', '##...', '##.##', '##...', '###..'],
    en:     ['###..', '####.', '##...', '##.##', '###..'],
    fold:   ['###..', '##...', '#....', '##...', '###..'],
    settings: ['###..', '####.', '##...', '####.', '###..'],
    admin: ['####.', '###..', '#####', '###..', '####.'],
  };

  function drawEdges() {
    $$('.sb__row', sb).forEach((row) => {
      const pattern = EDGES[row.dataset.subject ?? $('.sb__glyph', row)?.dataset.glyph];
      if (!pattern) return;
      const path = bitmap(pattern).map(([x, y]) => `M${x * 8 + 1} ${y * 8}h7v7h-7z`).join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" shape-rendering="crispEdges"><path d="${path}"/></svg>`;
      row.style.setProperty('--sb-edge', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    });
  }

  const count = (key, text, spoken) => {
    $(`[data-count="${key}"]`).replaceChildren(make('span', { ariaHidden: 'true', textContent: text }), make('span', { className: 'sb__sr', textContent: spoken }));
    $(`[data-count="${key}"]`).closest('a').dataset.more = spoken;
  };
  const cap = (n) => (n > 999 ? '999+' : String(n));
  function counts() {
    const left = sessions.filter((s) => !s.done && s.to > nowMinutes()).length;
    count('today', cap(left), left ? `${left} ${left === 1 ? 'session' : 'sessions'} left` : 'No sessions left');
    count('week', `${cap(PLAN.week.done)}/${cap(PLAN.week.planned)}`, `${PLAN.week.done} of ${PLAN.week.planned} sessions done`);
    count('grades', cap(PLAN.grades.count), `${PLAN.grades.count} ${PLAN.grades.count === 1 ? 'grade' : 'grades'}`);
    count('tests', cap(PLAN.tests), `${PLAN.tests} coming up`);
  }

  function drawSubjects() {
    $('.sb__subjects').replaceChildren(...PLAN.subjects.map((s) => {
      const avg = s.shown;
      const more = s.average == null ? 'No grades yet' : `Average ${avg}`;
      const a = make('a', { className: 'sb__row', href: `#subject/${s.id}` },
        make('span', { className: 'sb__glyph' }),
        make('span', { className: 'sb__label', textContent: s.name }),
        make('span', { className: 'sb__count' }, make('span', { ariaHidden: 'true', textContent: avg }), make('span', { className: 'sb__sr', textContent: more })));
      a.dataset.more = more;
      a.dataset.subject = s.id;
      return make('li', {}, a);
    }));
  }

  /* ================================================================ which page is open */
  const PAGES = { today: 'Today', inbox: 'Homework', week: 'This week', grades: 'Grades', tests: 'Tests', community: 'Community', dot: 'Dot', 'new-grade': 'New grade', settings: 'Settings' };
  const title = $('.db__title');
  function open() {
    let at = location.hash.slice(1) || 'today';
    if (at === 'main') return;                                    // the skip link
    const subject = at.startsWith('subject/') && subjectOf(at.slice(8));
    if (!subject && !Object.hasOwn(PAGES, at)) at = 'today';
    const name = subject ? subject.name : PAGES[at];
    title.textContent = name;
    document.title = `${name} | Seven`;
    $$('[data-page]').forEach((el) => { el.hidden = el.dataset.page !== (subject ? 'subject' : at); });
    $$('.sb__panel a[href^="#"]').forEach((a) => {
      if (a.hash === `#${at}`) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $$('[data-subject]', sb).forEach((a) => draw($('.sb__glyph', a), level(subjectOf(a.dataset.subject).average, a.hasAttribute('aria-current'))));
  }
  addEventListener('hashchange', () => {
    sb.classList.add('is-live');                                  // squares run out of a row only when it's chosen, not on load
    open(); hush(); scrollTo(0, 0);
    if (sb.classList.contains('is-open')) { menu(false); $('#main').focus({ preventScroll: true }); }
  });

  /* ================================================================ the day */
  const day = $('.sb__day'), cv = $('canvas', day), ctx = cv.getContext('2d'), dot = $('.sb__dot');
  const FROM = 7 * 60 + 30, ROWS = 62, SPAN = ROWS * 15;          // 15 minutes a row, three squares across; 7:30 to 23:00
  const FRAY = { 0: [1], 1: [0, 2], 60: [0, 1], 61: [2] };        // before 8:00 and after 22:30 nothing is planned, so the ends come apart
  let flat, pitch, off, now = nowMinutes(), lit = null, reveal = 1, across = 0;

  const along = (m) => off + ((m - FROM) / 15) * pitch;           // minutes to pixels down (or across) the strip

  function size() {
    const dpr = devicePixelRatio || 1;
    flat = narrow.matches;
    const length = flat ? day.clientWidth : day.clientHeight;
    if (!length) return;
    pitch = clamp(Math.floor((length * dpr) / ROWS) / dpr, 4, 18);
    off = Math.floor(((length - pitch * ROWS) / 2) * dpr) / dpr;
    across = pitch * 3;
    const w = flat ? length : across, h = flat ? across : length;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = `${w}px`; cv.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    day.style.setProperty('--day', `${across}px`);
    day.style.setProperty('--dot', `${flat ? 20 : clamp(Math.round(pitch) * 2, 24, 32)}px`);
    $$('.sb__sessions a').forEach((a, i) => {
      a.style.top = `${along(sessions[i].from)}px`;
      a.style.height = `${(sessions[i].minutes / 15) * pitch}px`;
    });
    paint();
  }

  function paint() {
    if (!pitch) return;
    const line = pitch < 8 ? 1 : 1.5, side = pitch - line;
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (let r = 0; r < Math.ceil(ROWS * reveal); r++) for (let c = 0; c < 3; c++) {
      if (FRAY[r] && !FRAY[r].includes(c)) continue;
      const m = FROM + r * 15 + c * 5;
      const i = sessions.findIndex((s) => m >= s.from && m < s.to);
      const s = sessions[i];
      let colour = m + 5 <= now ? TONES[2] : null;                // gone, or still ahead (an outline)
      if (s) {
        const second = i > 0 && sessions[i - 1].to === s.from && i % 2;    // back to back: two blues, so you can tell them apart
        colour = s.done || m + 5 <= now ? TONES[4] : second ? TONES[5] : TONES[7];
        if (lit) colour = lit(s) ? TONES[7] : TONES[3];
      } else if (m <= now && now < m + 5) colour = TONES[7];
      const x = flat ? off + r * pitch : c * pitch, y = flat ? c * pitch : off + r * pitch;
      if (colour) { ctx.fillStyle = colour; ctx.fillRect(x, y, side, side); }
      else { ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, side - 1, side - 1); }
    }
    // Dot stands beside the time it is
    const d = parseFloat(day.style.getPropertyValue('--dot')), length = flat ? day.clientWidth : day.clientHeight;
    const at = clamp(along(Math.min(now, FROM + SPAN * reveal)) - d / 2, 0, length - d);
    dot.style.transform = flat ? `translateX(${Math.round(at)}px)` : `translateY(${Math.round(at)}px)`;
    dot.classList.toggle('is-asleep', now < 8 * 60 || now >= 22 * 60 + 30);
    $$('.sb__hours li').forEach((li) => {
      const p = along(+li.dataset.m);
      li.style[flat ? 'left' : 'top'] = `${p}px`; li.style[flat ? 'top' : 'left'] = '';
      li.hidden = Math.abs(p - at - d / 2) < d / 2 + (flat ? 18 : 8);
    });
  }

  $('.sb__hours').append(...[8, 12, 16, 20].map((h) => { const li = make('li', { textContent: `${h}:00` }); li.dataset.m = h * 60; return li; }));
  let listed = '';
  function listDay() {                                            // again whenever a session moves in or out of today
    const key = sessions.map((s) => `${s.id} ${s.from} ${s.title} ${s.subject} ${s.minutes}`).join();
    if (key === listed) return;
    listed = key;
    $('.sb__sessions').replaceChildren(...sessions.map((s) => {
      const a = make('a', { href: '#today' });
      a.setAttribute('aria-label', `${s.title}, ${s.name}, ${clock(s.from)} to ${clock(s.to)}`);
      wire(a, () => { look(a); pick((x) => x === s); say(a, s.title, `${s.name}, ${clock(s.from)} to ${clock(s.to)}`); }, () => { hush(); pick(null); look(null); });
      return make('li', {}, a);
    }));
    size();
  }

  function tick() {
    now = nowMinutes();
    slice(); listDay();
    const next = sessions.find((s) => !s.done && s.to > now);
    const what = !next ? 'Nothing left today' : next.from <= now ? `Now: ${next.title}, until ${clock(next.to)}` : `Next: ${next.title} at ${clock(next.from)}`;
    dot.dataset.tip = clock(now); dot.dataset.more = what;
    dot.setAttribute('aria-label', `Ask Dot. It's ${clock(now)}. ${what}.`);
    counts(); glyphs(); paint();
    document.dispatchEvent(new Event('seven:tick'));              // the top bar keeps the same time
  }

  /* pointing at something picks it out of the day: a subject's sessions, or one session */
  const pick = (test) => { lit = test; paint(); document.dispatchEvent(new CustomEvent('seven:pick', { detail: test })); };   // the week listens too
  const wire = (el, on, done) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') done(); });
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) on(); });
    el.addEventListener('blur', done);
  };

  const tip = $('.sb__tip');
  function say(el, head, more, under) {
    $('b', tip).textContent = head; $('span', tip).textContent = more ?? '';
    tip.hidden = false;
    const b = el.getBoundingClientRect();
    const x = under ? clamp(b.left, 8, innerWidth - tip.offsetWidth - 8) : b.right + 8;
    const y = under ? b.bottom + 8 : clamp(b.top + b.height / 2 - tip.offsetHeight / 2, 8, innerHeight - tip.offsetHeight - 8);
    tip.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  const hush = () => { tip.hidden = true; };
  addEventListener('keydown', (e) => { if (e.key === 'Escape') hush(); });

  $$('.sb__panel :is(.sb__row, .sb__new)').forEach((el) => wire(el, () => {
    look(el);
    const id = el.dataset.subject;
    if (id) pick((s) => s.subject === id);
    const label = $('.sb__label', el);                            // folded, or a name too long for its row
    if (!narrow.matches && (root.dataset.sidebar === 'folded' || label.scrollWidth > label.clientWidth)) say(el, label.textContent, el.dataset.more);
  }, () => { hush(); pick(null); look(null); }));
  wire(dot, () => say(dot, dot.dataset.tip, dot.dataset.more), hush);

  /* Dot looks at what you point at, in whole pixels, and blinks now and then */
  function look(el) {
    let x = 0, y = 0;
    if (el) {
      const a = dot.getBoundingClientRect(), b = el.getBoundingClientRect();
      const far = b.top + b.height / 2 - (a.top + a.height / 2);
      x = -Math.round(a.width * .16); y = Math.round(clamp(far / 120, -1, 1) * a.height * .18);
    }
    dot.style.setProperty('--ex', `${x}px`); dot.style.setProperty('--ey', `${y}px`);
  }
  const blink = () => setTimeout(() => {
    if (!still.matches && !document.hidden) { dot.classList.add('is-blink'); setTimeout(() => dot.classList.remove('is-blink'), 130); }
    blink();
  }, 2800 + Math.random() * 3600);

  /* ================================================================ folding, and the menu on a phone */
  const fold = $('.sb__fold');
  const sidebarChoice = $('#settings-sidebar');
  const sidebarKey = 'seven:sidebar';
  const compact = matchMedia('(width < 1100px)');
  function readSidebar() {
    try { return localStorage.getItem(sidebarKey) || ''; } catch { return ''; }
  }
  let sidebarPreference = readSidebar();
  function applySidebar() {
    const on = sidebarPreference === 'folded' || (!sidebarPreference && compact.matches);
    if (on) root.dataset.sidebar = 'folded'; else delete root.dataset.sidebar;
    fold.setAttribute('aria-expanded', String(!on));
    $('.sb__label', fold).textContent = on ? 'Open sidebar' : 'Fold sidebar';
    sidebarChoice.value = sidebarPreference;
  }
  function chooseSidebar(value) {
    sidebarPreference = value;
    try {
      if (value) localStorage.setItem(sidebarKey, value);
      else localStorage.removeItem(sidebarKey);
    } catch {}
    applySidebar();
  }
  sidebarChoice.addEventListener('change', () => chooseSidebar(sidebarChoice.value));
  compact.addEventListener('change', applySidebar);
  addEventListener('storage', (event) => {
    if (event.key !== sidebarKey && event.key !== null) return;
    sidebarPreference = readSidebar();
    applySidebar();
  });
  fold.addEventListener('click', () => {
    hush();
    chooseSidebar(root.dataset.sidebar === 'folded' ? 'open' : 'folded');
  });

  const button = $('.sb__menu');
  function menu(on) {
    sb.classList.toggle('is-open', on);
    button.setAttribute('aria-expanded', String(on));
    button.firstElementChild.textContent = on ? 'Close' : 'Menu';
    for (const el of [$('#main'), $('.tb__row'), $('.tb__days'), day]) el.inert = on;
    document.body.style.overflow = on ? 'hidden' : '';
    edges();
  }
  button.addEventListener('click', () => menu(!sb.classList.contains('is-open')));
  narrow.addEventListener('change', () => { menu(false); size(); });
  // choosing the page you're already on changes nothing, so close the menu here too
  $('.sb__panel').addEventListener('click', (e) => { const a = e.target.closest('a'); if (a && a.hash === location.hash) menu(false); });

  const nav = $('.sb__nav');
  function edges() {
    nav.classList.toggle('more-above', nav.scrollTop > 2);
    nav.classList.toggle('more-below', nav.scrollTop + nav.clientHeight < nav.scrollHeight - 2);
  }
  nav.addEventListener('scroll', edges, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && sb.classList.contains('is-open')) { menu(false); button.focus(); } });

  /* ================================================================ start */
  window.Seven = { $, $$, make, clamp, draw, avatar, bitmap, level, glyph: (el, name) => draw(el, GLYPHS[name]()), TONES, sessions, minutes, weekday, subjectOf, clock, nowMinutes, wire, say, hush, look, pick, menu, refresh: tick, PAGES, narrow, tally };
  applySidebar();
  drawSubjects();
  drawEdges();
  document.addEventListener('seven:grades', () => {
    calculateGrades(); drawSubjects(); drawEdges(); open(); tick();
  });
  tick(); open(); size(); edges(); blink();
  new ResizeObserver(() => { size(); edges(); }).observe(day);
  let minute = now;
  setInterval(() => { if (nowMinutes() !== minute) { minute = nowMinutes(); tick(); } }, 5000);
  document.addEventListener('seven:theme', () => { readTheme(); paint(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  // once, as the page opens, the day runs down to now
  if (!still.matches) {
    const began = performance.now();
    const step = (t) => { reveal = clamp((t - began) / 420, .02, 1); paint(); if (reveal < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    setTimeout(() => { reveal = 1; paint(); }, 700);
  }
})();
