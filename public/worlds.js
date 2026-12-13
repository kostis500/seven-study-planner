/* The worlds the subject pages are built from, a drawing of squares for each subject (subject.js draws them and knows how
   far each topic has got). A world is a row of pieces, one for each topic, `wide` squares apart. A piece is a list of
   [column, row, shade], row 0 at its foot, shade 0 the lightest; `base` lifts it off the ground. `always` is there from
   the start, and `last` only arrives once every topic is solid. A subject without a world of its own gets the city. */
(() => {
  const box = (x, y, w, h, shade = 0) => Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w), shade]);
  const pick = (list, i) => list[i % list.length];

  /* Greek: a column each, steps under them, and a roof to finish with */
  const temple = {
    wide: 16, sky: 'clouds', how: 'Every topic is a column of your temple. Learn them all and the roof goes on.',
    piece: () => ({ base: 2, squares: [
      ...box(1, 0, 14, 1), ...box(2, 1, 12, 1, 1),
      ...box(3, 2, 10, 16).map(([c, r]) => [c, r, c === 12 ? 2 : c === 5 || c === 8 || c === 11 ? 1 : 0]),
      ...box(2, 18, 12, 1, 1), ...box(1, 19, 14, 2)] }),
    always: (n) => [...box(-2, 0, n * 16 + 4, 1, 1), ...box(0, 1, n * 16, 1)],
    last: (n) => {
      const w = n * 16, rise = 8, out = [...box(0, 23, w, 1, 1), ...box(0, 24, w, 1), ...box(-1, 25, w + 2, 1)];
      for (let r = 0; r < rise; r++) { const inset = Math.round(((r + 1) * w) / 2 / (rise + .6)); out.push(...box(inset, 26 + r, w - inset * 2, 1).map(([c, y]) => [c, y, c < inset + 6 || c >= w - inset - 6 || r === rise - 1 ? 0 : 1])); }
      return out;
    },
  };

  /* Math: the area under a curve, a strip for each */
  const curve = {
    wide: 14, sky: 'grid', how: 'Every topic is a strip under the curve. The better you know it, the more of it fills in.',
    height: (x, n) => { const t = x / (n * 14); return Math.round(14 + 8 * Math.sin(t * 7.2 - .9) + 5 * t); },
    piece: (i, n) => ({ base: 1, squares: Array.from({ length: 13 }, (_, c) => Array.from({ length: curve.height(i * 14 + c, n) }, (_, r) => [c, r, c === 12 ? 2 : c === 11 ? 1 : 0])).flat() }),
    always: (n) => {
      const out = box(-2, 0, n * 14 + 4, 1);
      for (let x = -2, was = null; x < n * 14 + 2; x++) {            // the line itself, joined where it's steep
        const y = curve.height(x, n) + 2, from = was == null ? y : Math.min(y, was + Math.sign(y - was)), to = was == null ? y : Math.max(y, was + Math.sign(y - was));
        for (let r = from; r <= to; r++) out.push([x, r, 0]);
        was = y;
      }
      return out;
    },
  };

  /* Computer Science: aliens, drawn as half a face and mirrored */
  const FACES = [
    ['......#', '.....##', '....###', '...####', '..#####', '.######', '.##..##', '.##..##', '.######', '.######', '...#..#', '..#.##.', '.#.#..#'],
    ['..#....', '..##...', '...#...', '..#####', '.######', '.#..###', '##..###', '#######', '#######', '#.#####', '#.#####', '#.#....', '...##..', '...##..'],
    ['....###', '..#####', '.######', '#######', '#...###', '#.#.###', '#...###', '#######', '#######', '..##..#', '.##.##.', '##.....'],
    ['......#', '.....##', '......#', '.######', '.######', '.#..###', '.#..###', '.######', '.##....', '.######', '...####', '#######', '#.#####', '#.##.##', '..##...', '.###...'],
    ['....###', '..#####', '.######', '.######', '##..###', '##..###', '#######', '#######', '#######', '#######', '#######', '##.##.#', '#...#..'],
    ['#......', '##.....', '.#..###', '.######', '.######', '##..##.', '##..##.', '#######', '.######', '..#####', '...#.#.', '..##...', '.##....'],
  ];
  const aliens = {
    wide: 16, sky: 'stars', how: 'Every topic is an alien. The better you know it, the more of it shows up.',
    piece: (i) => {
      const face = pick(FACES, i), h = face.length;
      return { base: pick([3, 10, 5, 8, 2, 9], i), squares: face.flatMap((line, k) => [...line, ...[...line].reverse().slice(1)].flatMap((ch, c) => (ch === '#' ? [[c + 1, h - 1 - k, c === 12 || (c > 9 && k % 2) ? 1 : 0]] : []))) };
    },
  };

  /* Physics: planets, the lit side to the left */
  const planets = {
    wide: 16, sky: 'stars', how: 'Every topic is a planet. The better you know it, the fuller it gets.',
    piece: (i) => {
      const d = pick([13, 9, 15, 10, 14, 12], i), m = d / 2, x0 = Math.floor((16 - d) / 2), squares = [];
      const spots = pick([[[4, 8, 2], [8, 4, 1.4]], [], [[5, 5, 2.2], [10, 10, 1.6], [4, 11, 1]], [], [], [[4, 4, 1.5], [7, 8, 2]]], i);
      for (let r = 0; r < d; r++) for (let c = 0; c < d; c++) {
        const x = c + .5 - m, y = r + .5 - m;
        if (Math.hypot(x, y) > m) continue;
        const dark = Math.hypot(x + m * .34, y - m * .3) > m * .98, spot = spots.some(([a, b, s]) => Math.hypot(c + .5 - a, r + .5 - b) < s), band = i % 6 === 4 && (r % 5 === 1 || r % 5 === 2);
        squares.push([c + x0, r, dark ? 2 : spot || band ? 1 : 0]);
      }
      if (i % 6 === 1 || i % 6 === 3) for (let c = 0; c < 16; c++) {                  // a ring: round the back, and a shadow across the front
        const x = (c - 7.5) / 8, lean = m - .5 + x * 1.6, open = Math.sqrt(1 - x * x) * 2.6;
        [Math.round(lean - open), Math.round(lean + open)].forEach((r, back) => {
          const at = squares.findIndex((s) => s[0] === c && s[1] === r);
          if (at < 0) squares.push([c, r, 0]); else if (!back) squares[at][2] = 2;
        });
      }
      return { base: pick([3, 11, 5, 13, 1, 9], i), squares };
    },
  };

  /* Business: a city, with the lights on in what's built */
  const city = {
    wide: 15, sky: 'clouds', how: 'Every topic is a building. The better you know it, the taller it gets.',
    piece: (i) => {
      const [w, h] = pick([[11, 18], [10, 25], [13, 14], [11, 22], [13, 17], [10, 27]], i), x = Math.floor((15 - w) / 2);
      let squares = box(x, 0, w, h).map(([c, r]) => [c, r, c === x + w - 1 ? 2 : c === x + w - 2 ? 1 : 0]);
      const lit = (c, r) => c > x && c < x + w - 2 && r > 3 && r < h - 2 && (c - x) % 3 !== 0 && r % 4 > 1;
      squares = squares.filter(([c, r]) => !(lit(c, r) || (r < 3 && Math.abs(c - x - Math.floor(w / 2)) < 1)));
      const mid = x + Math.floor(w / 2);
      if (i % 6 === 1) squares.push(...box(x + 2, h, w - 4, 2), ...box(mid, h + 2, 1, 4, 1));
      if (i % 6 === 3) squares.push(...box(x + 1, h, w - 5, 2, 0), ...box(x + 1, h + 2, 3, 1, 1));
      if (i % 6 === 2) squares.push(...box(x + 2, h, 3, 3, 1), ...box(x + 8, h, 3, 2));
      if (i % 6 === 5) squares.push(...box(x + 3, h, w - 6, 1), ...box(mid - 1, h + 1, 2, 1, 1));
      return { base: 1, squares };
    },
    always: (n) => box(-3, 0, n * 15 + 6, 1),
  };

  /* English: a shelf, with a book each */
  const books = {
    wide: 14, sky: 'dust', how: 'Every topic is a book. The better you know it, the more of it fills in.',
    piece: (i) => {
      const [w, h, style] = pick([[12, 21, 0], [13, 26, 1], [11, 18, 2], [13, 23, 1], [12, 27, 2], [13, 20, 0]], i), x = Math.floor((14 - w) / 2);
      return { base: 2, squares: box(x, 0, w, h).map(([c, r]) => {
        const a = c - x, edge = a === w - 1;
        const mark = style === 0 ? r === 3 || r === 4 || r === h - 4 || r === h - 5
          : style === 1 ? a > 3 && a < w - 4 && r > h - 14 && r < h - 4
            : (a > 2 && a < w - 3 && [h - 5, h - 7, h - 9].includes(r)) || r === 2;
        return [c, r, edge ? 2 : mark ? 2 : a === 0 ? 1 : 0];
      }) };
    },
    always: (n) => [...box(-3, 0, n * 14 + 6, 1, 1), ...box(-3, 1, n * 14 + 6, 1)],
  };

  window.Seven.WORLDS = { gr: temple, ma: curve, cs: aliens, ph: planets, bm: city, en: books, any: city };
})();
