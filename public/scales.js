/* How each kind of grade works: IB 1 to 7, SAT 400 to 1600, A levels A* to U and so on. The server checks grades with
   this file and the pages draw with it. A grade is stored as a number on its own scale (a letter as its place in the list);
   the squares everywhere are out of seven, so sevenths() turns any of them into that.

   from: what counts as nothing, when that isn't the lowest mark. aims: the goals offered, at most seven. */
globalThis.SevenScales = (() => {
  const letters = (...list) => ({ letters: list, min: 0, max: list.length - 1, step: 1 });
  const ALL = {
    ib: { name: 'IB, 1 to 7', min: 1, max: 7, step: 1, from: 0, aims: [1, 2, 3, 4, 5, 6, 7] },
    core: { name: 'IB core, A to E', ...letters('E', 'D', 'C', 'B', 'A'), from: -1 },
    percent: { name: 'Percent, 0 to 100', min: 0, max: 100, step: 1, unit: '%', aims: [40, 50, 60, 70, 80, 90, 100] },
    twenty: { name: 'Out of 20', min: 0, max: 20, step: .1, aims: [10, 12, 14, 16, 18, 19, 20] },
    ten: { name: 'Out of 10', min: 0, max: 10, step: .1, aims: [5, 6, 7, 8, 9, 9.5, 10] },
    fifteen: { name: 'Out of 15 points', min: 0, max: 15, step: 1, aims: [5, 7, 9, 11, 13, 14, 15] },
    letter: { name: 'Letters, A to F', ...letters('F', 'D−', 'D', 'D+', 'C−', 'C', 'C+', 'B−', 'B', 'B+', 'A−', 'A', 'A+'), aims: [2, 5, 7, 8, 9, 10, 11] },
    gcse: { name: 'GCSE, 9 to 1', min: 1, max: 9, step: 1, from: 0, aims: [3, 4, 5, 6, 7, 8, 9] },
    alevel: { name: 'A level, A* to U', ...letters('U', 'E', 'D', 'C', 'B', 'A', 'A*'), from: -1 },
    ap: { name: 'AP, 1 to 5', min: 1, max: 5, step: 1, from: 0, aims: [1, 2, 3, 4, 5] },
    sat: { name: 'SAT, 400 to 1600', min: 400, max: 1600, step: 10, aims: [1000, 1100, 1200, 1300, 1400, 1500, 1600] },
    psat: { name: 'PSAT, 320 to 1520', min: 320, max: 1520, step: 10, aims: [900, 1000, 1100, 1200, 1300, 1400, 1520] },
    psat89: { name: 'PSAT 8/9, 240 to 1440', min: 240, max: 1440, step: 10, aims: [800, 900, 1000, 1100, 1200, 1300, 1440] },
    act: { name: 'ACT, 1 to 36', min: 1, max: 36, step: 1, from: 0, aims: [18, 21, 24, 27, 30, 33, 36] },
    ged: { name: 'GED, 100 to 200', min: 100, max: 200, step: 1, aims: [145, 155, 165, 175, 185, 200] },
    ielts: { name: 'IELTS, 0 to 9', min: 0, max: 9, step: .5, aims: [5, 5.5, 6, 6.5, 7, 7.5, 8] },
    toefl: { name: 'TOEFL, 1 to 6', min: 1, max: 6, step: .5, from: 0, aims: [3, 3.5, 4, 4.5, 5, 5.5, 6] },
    duolingo: { name: 'Duolingo, 10 to 160', min: 10, max: 160, step: 5, aims: [90, 100, 110, 120, 130, 140, 150] },
    gre: { name: 'GRE, 260 to 340', min: 260, max: 340, step: 1, aims: [300, 305, 310, 315, 320, 330, 340] },
    gmat: { name: 'GMAT, 205 to 805', min: 205, max: 805, step: 10, aims: [555, 595, 615, 645, 675, 705, 755] },
    lsat: { name: 'LSAT, 120 to 180', min: 120, max: 180, step: 1, aims: [150, 155, 160, 165, 170, 175, 180] },
    mcat: { name: 'MCAT, 472 to 528', min: 472, max: 528, step: 1, aims: [500, 505, 508, 511, 515, 520, 528] },
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const tidy = (v) => String(Math.round(v * 100) / 100);
  for (const [id, scale] of Object.entries(ALL)) {
    Object.assign(scale, { id, aims: scale.aims ?? scale.letters.map((_, i) => i) });
    const steps = (v) => Math.abs((v - scale.min) / scale.step - Math.round((v - scale.min) / scale.step)) < 1e-6;
    const floor = scale.from ?? scale.min;
    scale.valid = (v) => typeof v === 'number' && Number.isFinite(v) && v >= scale.min && v <= scale.max && steps(v);
    // one mark, as it's written
    scale.show = (v) => (scale.letters ? scale.letters[clamp(Math.round(v), 0, scale.max)] : tidy(v) + (scale.unit ?? ''));
    // an average: a decimal where that means something, the nearest mark where it doesn't
    scale.mean = (v) => (scale.letters ? scale.show(v) : scale.step >= 5 ? tidy(Math.round(v / scale.step) * scale.step) : scale.max > 20 ? tidy(Math.round(v)) + (scale.unit ?? '') : v.toFixed(1));
    // an average as a mark you could be given
    scale.round = (v) => clamp(scale.letters || scale.step >= 1 ? scale.min + Math.round((v - scale.min) / scale.step) * scale.step : v, scale.min, scale.max);
    scale.sevenths = (v) => clamp(((v - floor) / (scale.max - floor)) * 7, 0, 7);
    // "a 7", "an 8", "an A", "1400"
    scale.a = (v) => { const text = scale.show(v); return scale.max > 36 || scale.step < 1 ? text : `${/^(8|11|18|A|E|F)/.test(text) ? 'an' : 'a'} ${text}`; };
    // "1 to 7", "A* to U"
    scale.range = scale.letters ? `${scale.show(scale.max)} to ${scale.letters[0]}` : `${scale.show(scale.min)} to ${scale.show(scale.max)}`;
    // what someone typed, as a number on this scale; null when it isn't one
    scale.read = (text) => {
      const typed = String(text).trim().replace('-', '−').replace(',', '.').replace(/%$/, '').toUpperCase();
      const v = scale.letters ? scale.letters.indexOf(typed) : typed === '' ? NaN : Number(typed);
      return scale.valid(v) ? Math.round(v * 100) / 100 : null;
    };
  }
  return { ALL, of: (subject) => (Object.hasOwn(ALL, subject?.scale ?? '') ? ALL[subject.scale] : ALL.ib) };
})();
