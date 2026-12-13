/* Course guidance shared by Dot's browser fallback and server prompt.
   Official sources and version boundaries are recorded in the curriculum report. */
globalThis.SevenDotCurriculum = (() => {
  const { paths, courses, scaleAt, subjectAt } = globalThis.SevenCatalog;
  const plain = (value) => String(value ?? '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ').trim();
  const guides = globalThis.SevenDotCurricula;
  const entries = Object.entries(guides);
  const named = entries.filter(([, guide]) => guide.match)
    .map(([key, guide]) => ({ key, ...guide, pattern: new RegExp(guide.match, 'u') }))
    .sort((a, b) => a.priority - b.priority);
  const pathNames = new Map(paths.map(({ id, name }) => [plain(name), id]));
  const groupKeys = new Map(entries.filter(([, guide]) => guide.group).map(([key, guide]) => [guide.group, key]));
  const levelKeys = new Map(entries.flatMap(([key, guide]) => (guide.levels ?? []).map((level) => [`${guide.track}/${level}`, key])));
  const recognize = (text, track) => named.find(({ pattern, track: family }) => (!track || family === track) && pattern.test(plain(text)))?.key;
  const catalogItems = new Map(paths.map(({ id, groups }) => [id, new Map(groups.flatMap(({ items }) => items.map((item) => [item.title, item])))]));
  const catalogTitles = new Map();
  for (const items of catalogItems.values()) for (const item of items.values()) {
    const name = plain(item.title);
    if (!catalogTitles.has(name)) catalogTitles.set(name, []);
    catalogTitles.get(name).push(item);
  }
  const templates = {
    'Language A (your strongest)': (item) => item.title.includes('Language and literature') ? '{language} A: Language and literature' : '{language} A: Literature',
    'Language B (you’re learning it)': () => '{language} B',
    'Language ab initio (starting new)': () => '{language} ab initio',
    'A new language': () => 'Learn {language}',
  };
  const guideKey = (item, level) => levelKeys.get(`${item.path.id}/${level}`) ?? recognize(item.title, item.path.id) ?? groupKeys.get(item.group) ?? item.path.id;
  const courseFor = (item, level) => ({ track: item.path.id, title: item.title, group: item.group, level, key: guideKey(item, level) });
  const qualifiers = [
    [/^(?:ib diploma|ib) /u, 'ib', ''], [/^myp /u, 'myp', ''],
    [/^igcse /u, 'gcse', 'IGCSE'], [/^gcse /u, 'gcse', 'GCSE'],
    [/^as(?: level)? /u, 'alevel', 'AS'], [/^a[ -]level /u, 'alevel', 'A level'],
  ];
  const words = (value) => ` ${plain(value).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;

  function subjectGuide(course, query = '', previous = '') {
    const item = catalogItems.get(course?.track)?.get(course.title);
    const guide = guides[course?.key];
    if (!guide) return null;
    const sections = Object.entries(guide.sections ?? {}).sort(([a], [b]) => b.length - a.length);
    const findSection = (text) => sections.find(([name]) => words(text).includes(words(name)));
    const section = findSection(query) ?? findSection(previous);
    if (section) return { title: `${guide.title} · ${section[0]}`, ...section[1], topics: [] };
    if (!item || guide.track !== item.path.id) return null;
    const level = item.levels.includes(course.level) ? course.level : '';
    const key = item.language ? templates[item.group](item) : item.title;
    const profile = guides[guideKey(item, level)]?.subjects?.[key] ?? guides[item.path.id]?.subjects?.[key];
    if (!profile) return null;
    const withLanguage = (text) => item.language ? text.replaceAll('{language}', item.language) : text;
    return {
      title: [item.title, level === 'Regular' ? '' : level].filter(Boolean).join(' '),
      focus: withLanguage(profile.focus),
      practice: withLanguage(profile.practice),
      check: withLanguage(profile.check),
      topics: subjectAt(item, level).topics.map(([label]) => label),
    };
  }

  function courseOf(subject, profile = {}) {
    let list = courses(subject.name);
    if (subject.track) list = list.filter(({ item }) => item.path.id === subject.track);
    if (list.length > 1 && subject.scale) {
      const match = list.filter(({ item }) => scaleAt(item, profile.country) === subject.scale);
      if (match.length) list = match;
    }
    if (list.length > 1 && profile.level) {
      const chosen = new Set(String(profile.level).split(',').map(plain));
      const match = list.filter(({ item }) => chosen.has(plain(item.path.name)));
      if (match.length) list = match;
    }
    if (list.length !== 1) return null;
    const { item, level } = list[0];
    return courseFor(item, level);
  }

  const breakdownTarget = (text) => plain(text).match(/^(?:study breakdown for|subject guide for|οδηγοσ μελετησ για)\s+(.+)$/u)?.[1];
  const studyTarget = (text) => breakdownTarget(text) ?? plain(text).match(/^(?:(?:please )?(?:help me (?:study|prepare|revise)(?: for)?|how (?:do|can|should) i (?:study|prepare|revise) for|(?:quiz|test) me (?:on|for)|practi[cs]e)|πωσ να (?:διαβασω|προετοιμαστω) για|κανε μου μια ερωτηση για|βοηθησε με (?:στο|στη|για))\s+(.+)$/u)?.[1];
  function selection(text, subjects = []) {
    const request = studyTarget(text);
    const target = request ?? plain(text);
    const trimmed = target.replace(/[?!.;·]+$/u, '');
    const clause = request ? trimmed.split(/ (?:on|about|with|για) /u)[0] : trimmed;
    const variants = new Set([target, target.replace(/[?!.;·]$/u, ''), trimmed]);
    for (const name of variants) {
      const saved = subjects.find((subject) => plain(subject.name) === name);
      if (saved) return saved.curriculum ?? { title: saved.name, key: 'school' };
      if (catalogTitles.get(name)?.length > 1) continue;
      const exact = courseOf({ name });
      if (exact) return exact;
    }
    if (request) {
      const qualified = clause.match(/^(.+) \((.+)\)$/u);
      const track = qualified && pathNames.get(qualified[2]);
      if (track) {
        const exact = courseOf({ name: qualified[1], track });
        if (exact) return exact;
        const matches = catalogTitles.get(qualified[1])?.filter((item) => item.path.id === track) ?? [];
        if (matches.length === 1) return courseFor(matches[0], '');
      }
      const saved = subjects.filter(({ name, curriculum }) => curriculum && trimmed.startsWith(`${plain(name)} `))
        .sort((a, b) => b.name.length - a.name.length)[0];
      if (saved) return saved.curriculum;
      if (clause !== trimmed && !(catalogTitles.get(clause)?.length > 1)) {
        const exact = courseOf({ name: clause });
        if (exact) return exact;
      }
    }
    const titled = catalogTitles.get(clause);
    if (titled?.length === 1) return courseFor(titled[0], '');
    for (const [prefix, track, level] of qualifiers) {
      if (!prefix.test(clause)) continue;
      const name = clause.replace(prefix, '');
      const exact = courseOf({ name: level ? `${name} ${level}` : name, track });
      if (exact) return exact;
      const matches = catalogTitles.get(name)?.filter((item) => item.path.id === track && (!level || item.levels.includes(level))) ?? [];
      if (matches.length === 1) return courseFor(matches[0], level);
    }
    const key = pathNames.get(trimmed) ?? recognize(trimmed);
    return key ? { key } : null;
  }

  function instructions(plan, question, history) {
    const subjects = Array.isArray(plan?.subjects) ? plan.subjects.slice(0, 24).filter((subject) => typeof subject?.name === 'string') : [];
    const recent = history.filter(({ who }) => who === 'Student').reverse();
    const keyOf = (course) => typeof course?.key === 'string' && Object.hasOwn(guides, course.key) ? course.key : null;
    const saved = new Set(subjects.map(({ curriculum }) => keyOf(curriculum)).filter(Boolean));
    const currentCourse = selection(question, subjects);
    const direct = keyOf(currentCourse);
    const previous = recent.map(({ text }) => ({ text, course: selection(text, subjects) })).find(({ course }) => keyOf(course));
    const earlier = keyOf(previous?.course);
    const active = direct ?? earlier ?? (saved.size === 1 ? [...saved][0] : null);
    const selected = new Set([active, earlier, ...saved].filter(Boolean));
    const query = plain(direct ? question : `${previous?.text ?? ''} ${question}`);
    const onlyCourse = subjects.length === 1 ? subjects[0].curriculum : null;
    const profile = subjectGuide(direct ? currentCourse : previous?.course ?? onlyCourse, question, direct ? '' : previous?.text);
    const subject = profile ? [
      `Subject: ${profile.title}`,
      `Skills to build: ${profile.focus}`,
      `Practice: ${profile.practice}`,
      `Self-check and error analysis: ${profile.check}`,
      ...(profile.topics.length ? [`Planner topic starters (confirm assessed scope): ${profile.topics.join('; ')}`] : []),
    ].join('\n') : '';
    const system = [...selected].slice(0, 14).map((key) => {
      const guide = guides[key];
      const summary = `${guide.title}: ${guide.summary}`;
      if (key !== active || !guide.coaching) return summary;
      const topic = guide.topicRules?.filter(({ match }) => new RegExp(match, 'u').test(query)).map(({ guidance }) => guidance) ?? [];
      return [summary, ...guide.coaching, ...topic, `Example student request: ${guide.example}`].join('\n');
    }).join('\n\n');
    return [subject, system].filter(Boolean).join('\n\n');
  }

  function breakdown(question, subjects) {
    if (!breakdownTarget(question)) return null;
    return subjectGuide(selection(question, subjects), breakdownTarget(question));
  }

  function breakdownChoices(question) {
    const target = breakdownTarget(question)?.replace(/[?!.;·]+$/u, '');
    const items = catalogTitles.get(target);
    if (!items || items.length < 2) return [];
    return items.map(({ title, path }) => ({ text: path.name, ask: `Study breakdown for ${title} (${path.name})` }));
  }

  function fallback(question, subjects) {
    if (!studyTarget(question)) return null;
    const course = selection(question, subjects);
    if (!course) return null;
    const profile = subjectGuide(course, studyTarget(question));
    if (profile) return { say: profile.practice, profile };
    const { title, summary, summaryEl } = guides[course.key] ?? guides.school;
    const localized = /^[\p{Script=Greek}]/u.test(plain(question)) ? summaryEl : null;
    return { say: localized ?? `${title}: ${summary}` };
  }

  return { courseOf, guideKey, subjectGuide, instructions, breakdown, breakdownChoices, fallback };
})();
