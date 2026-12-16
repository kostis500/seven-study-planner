/* Dream university: where you'd love to go, and what that asks of your goals and your pace.
   universities.json lists about ten thousand places (scripts/universities.mjs writes it); this file says how hard the
   best-known ones are to get into, and the short names people search them by. Everywhere else starts as standard entry,
   and you can change it, since it often depends on the course more than the place.

   One line is one place: Name | country | other names people search for. Names match universities.json; a place that
   isn't there is added. Setup, Settings and the subject pages use this; the server reads TIERS to check what's saved. */
globalThis.SevenUniversities = (() => {
  /* aim: how far up the seven squares a goal goes, so a 7 in IB, 90% or A* for the most selective places.
     pace: the study program it asks for at least. Nothing here ever lowers what you set yourself. */
  const TIERS = {
    top: { name: 'Very selective', aim: 6.2, pace: 'strict' },
    high: { name: 'Selective', aim: 5.2, pace: 'normal' },
    standard: { name: 'Standard entry', aim: 4.2, pace: null },
  };
  const KNOWN = {
    top: `
      Harvard University | US
      Stanford University | US
      Massachusetts Institute of Technology | US | mit
      California Institute of Technology | US | caltech
      Princeton University | US
      Yale University | US
      Columbia University | US
      University of Chicago | US | uchicago
      University of Pennsylvania | US | upenn penn wharton
      Brown University | US
      Dartmouth College | US
      Duke University | US
      Cornell University | US
      Johns Hopkins University | US | jhu
      Northwestern University | US
      Rice University | US
      Vanderbilt University | US
      Washington University in St. Louis | US | washu
      Georgetown University | US
      University of California, Berkeley | US | uc berkeley cal
      University of California, Los Angeles | US | ucla
      Carnegie Mellon University | US | cmu
      University of Notre Dame | US
      University of Oxford | GB | oxford oxbridge
      University of Cambridge | GB | cambridge oxbridge
      Imperial College London | GB | imperial
      London School of Economics and Political Science | GB | lse
      University College London | GB | ucl
      ETH Zurich | CH | eth eidgenössische technische hochschule
      EPFL, École Polytechnique Fédérale de Lausanne | CH | epfl
      University of Tokyo | JP | todai
      Peking University | CN | pku beida
      Tsinghua University | CN
      National University of Singapore | SG | nus
      Seoul National University | KR | snu
      KAIST, Korea Advanced Institute of Science and Technology | KR | kaist
      Indian Institute of Technology, Bombay | IN | iit bombay iitb
      Indian Institute of Technology, Delhi | IN | iit delhi iitd
      École Polytechnique | FR | x polytechnique
      École Normale Supérieure (ENS Paris) | FR | ens ulm normale sup
      The University of Hong Kong | HK | hku
    `,
    high: `
      Emory University | US
      Georgia Institute of Technology | US | georgia tech
      University of Michigan - Ann Arbor | US | umich
      University of Virginia, Charlottesville | US | uva
      University of North Carolina at Chapel Hill | US | unc
      New York University | US | nyu
      Tufts University | US
      University of Southern California | US | usc
      Boston College | US
      Boston University | US
      The University of Texas at Austin | US | ut austin
      University of Wisconsin-Madison | US | uw madison
      University of Illinois Urbana-Champaign | US | uiuc
      University of Washington | US | uw
      University of California, San Diego | US | ucsd
      King's College London | GB | kcl
      University of Edinburgh | GB
      University of Warwick | GB
      University of St Andrews | GB
      Durham University | GB
      University of Bristol | GB
      University of Manchester | GB
      University of Glasgow | GB
      University of Bath | GB
      University of Nottingham | GB
      University of Birmingham | GB
      University of Leeds | GB
      University of Southampton | GB
      University of Exeter | GB
      University of York | GB
      Queen Mary University of London | GB | qmul
      London School of Hygiene & Tropical Medicine | GB | lshtm
      Trinity College Dublin | IE | tcd
      University of Toronto | CA | uoft
      McGill University | CA
      University of British Columbia | CA | ubc
      University of Waterloo | CA
      Australian National University | AU | anu
      University of Melbourne | AU
      University of Sydney | AU
      University of New South Wales | AU | unsw
      Monash University | AU
      University of Queensland | AU | uq
      Technische Universität München | DE | tum technical university of munich
      Ludwig-Maximilians-Universität München | DE | lmu munich
      Heidelberg University | DE
      RWTH Aachen University | DE | rwth
      Humboldt-Universität zu Berlin | DE
      KU Leuven | BE | leuven
      Delft University of Technology | NL | tu delft
      University of Amsterdam | NL | uva
      Leiden University | NL
      Utrecht University | NL
      Erasmus University Rotterdam | NL
      Karolinska Institutet | SE | karolinska
      KTH Royal Institute of Technology | SE | kth
      Lund University | SE
      Uppsala University | SE
      University of Copenhagen | DK
      University of Helsinki | FI
      University of Zurich | CH | uzh
      Universität St. Gallen (HSG) | CH | hsg st gallen
      Bocconi University | IT | bocconi
      Politecnico di Milano | IT | polimi
      Sciences Po | FR | sciences po paris
      École des Hautes Études Commerciales (HEC Business School) | FR | hec paris
      Kyoto University | JP
      Fudan University | CN
      Shanghai Jiao Tong University | CN | sjtu
      Zhejiang University | CN
      Nanyang Technological University | SG | ntu
      The Chinese University of Hong Kong | HK | cuhk
      The Hong Kong University of Science and Technology | HK | hkust
      Yonsei University | KR
      Korea University | KR
      Pohang University of Science and Technology | KR | postech
      National Taiwan University | TW | ntu
      Indian Institute of Science | IN | iisc
      Technion - Israel Institute of Technology | IL | technion
      Hebrew University of Jerusalem | IL
      Tel Aviv University | IL
      University of Cape Town | ZA | uct
      Universidade de São Paulo | BR | usp
      Pontificia Universidad Catolica de Chile | CL | puc
      National Technical University of Athens | GR | ntua εμπ μετσόβιο πολυτεχνείο αθηνών
      National and Kapodistrian University of Athens | GR | ekpa εκπα καποδιστριακό πανεπιστήμιο αθηνών
      Aristotle University of Thessaloniki | GR | auth απθ αριστοτέλειο πανεπιστήμιο θεσσαλονίκης
      Athens University of Economics and Business | GR | aueb οπα οικονομικό πανεπιστήμιο αθηνών
    `,
    // not selective by default, but searched for by other names
    standard: `
      University of Patras | GR | upatras πανεπιστήμιο πατρών
      University of Crete | GR | uoc πανεπιστήμιο κρήτης
      University of Ioannina | GR | πανεπιστήμιο ιωαννίνων
      University of Piraeus | GR | unipi πανεπιστήμιο πειραιώς
      University of Macedonia | GR | uom πανεπιστήμιο μακεδονίας
      University of Thessaly | GR | πανεπιστήμιο θεσσαλίας
      Panteios University of Economics and Political Sciences Athens | GR | πάντειο panteion
      University of West Attica | GR | uniwa πανεπιστήμιο δυτικής αττικής
      Technical University of Crete | GR | πολυτεχνείο κρήτης
      Democritus University of Thrace | GR | duth δημοκρίτειο
      University of the Aegean | GR | πανεπιστήμιο αιγαίου
      Ionian University | GR | ιόνιο πανεπιστήμιο
      Harokopio University | GR | χαροκόπειο
      International Hellenic University | GR | ihu διεθνές πανεπιστήμιο
      University of Cyprus | CY | ucy πανεπιστήμιο κύπρου
      Cyprus University of Technology | CY | cut τεπακ
      Sapienza University of Rome | IT | la sapienza
    `,
  };

  // "Ελληνικά" and "ellinika" alike: lower case, no accents, letters and numbers only
  const plain = (text) => String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const known = new Map();
  for (const [tier, lines] of Object.entries(KNOWN)) {
    for (const line of lines.trim().split('\n')) {
      const [name, country, aka = ''] = line.split('|').map((part) => part.trim());
      known.set(name, { name, country, tier, aka: plain(aka), order: known.size });
    }
  }
  const tierOf = (name) => known.get(name)?.tier ?? 'standard';
  const regions = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
  const countryName = (code) => { try { return regions?.of(code) ?? code; } catch { return code; } };

  /* the whole list, fetched the first time someone looks; each place with what it's searched by */
  let loading = null;
  function load() {
    loading ??= fetch('/universities.json').then((response) => {
      if (!response.ok) throw new Error(`universities.json: ${response.status}`);
      return response.json();
    }).then(({ list }) => {
      const places = new Map();
      for (const [name, country] of list) places.set(`${name}|${country}`, { name, country });
      for (const { name, country } of known.values()) places.set(`${name}|${country}`, { name, country });
      return [...places.values()].map((place) => {
        const about = known.get(place.name);
        const mine = about?.country === place.country;
        return { ...place, tier: mine ? about.tier : 'standard', words: plain(place.name), aka: mine ? about.aka : '', order: mine ? about.order : Infinity };
      });
    }).catch((error) => { loading = null; throw error; });
    return loading;
  }

  /* the best few matches: a short name or the start of the name first, then a word, then anywhere in it.
     With nothing typed yet: the best-known places in your country, then the world's. */
  const RANK = { top: 0, high: 1, standard: 2 };
  function search(places, text, country, limit = 8) {
    const query = plain(text), parts = query.split(' ').filter(Boolean);
    const near = (place) => (country && place.country === country ? 0 : 1);
    if (!query) {
      return places.filter((place) => place.tier !== 'standard' || (country && place.country === country && place.aka))
        .sort((a, b) => near(a) - near(b) || a.order - b.order).slice(0, limit);
    }
    const scored = [];
    for (const place of places) {
      const aka = ` ${place.aka} `, words = ` ${place.words} `;
      const score = aka.includes(` ${query} `) ? 0 : place.words.startsWith(query) ? 1 : words.includes(` ${query}`) ? 2
        : place.words.includes(query) ? 3 : parts.every((part) => words.includes(` ${part}`) || aka.includes(` ${part}`)) ? 4 : -1;
      if (score >= 0) scored.push([score, place]);
    }
    return scored.sort(([a, x], [b, y]) => a - b || near(x) - near(y) || RANK[x.tier] - RANK[y.tier] || x.name.length - y.name.length)
      .slice(0, limit).map(([, place]) => place);
  }

  /* the goal Seven suggests for a subject: the first of its goals at least that far up the squares */
  function aimFor(subject, tier) {
    const scale = globalThis.SevenScales.of(subject), bar = TIERS[tier]?.aim ?? TIERS.standard.aim;
    return scale.aims.find((value) => scale.sevenths(value) >= bar - 1e-9) ?? scale.max;
  }

  /* what a dream changes in a saved dashboard, each with a line to show and a way to do it; only ever upwards */
  const PACE_NAMES = { easy: 'Easy', normal: 'Normal', strict: 'Strict' };
  function changes(state, dream) {
    if (!dream) return [];
    const out = [], planner = globalThis.SevenPlanner, want = TIERS[dream.tier]?.pace;
    if (want && planner) {
      const perDay = planner.sessionsPerDay(state), need = planner.programPaces[want], program = state.studyProgram;
      if (perDay < need) {
        const custom = program?.mode === 'custom';
        out.push({ kind: 'pace', text: custom ? `Study pace: ${perDay} → ${need} sessions a day` : `Study pace: ${PACE_NAMES[program?.mode ?? 'normal']} → ${PACE_NAMES[want]}, up to ${need} sessions a day`,
          run: (next) => { next.studyProgram = custom ? { ...program, custom: { ...program.custom, sessionsPerDay: need } } : { ...program, mode: want }; } });
      }
    }
    for (const subject of state.subjects) {
      const scale = globalThis.SevenScales.of(subject), aim = aimFor(subject, dream.tier);
      if (subject.target != null && subject.target >= aim) continue;
      out.push({ kind: 'goal', subject: subject.id, aim, text: subject.target == null ? `${subject.name}: new goal of ${scale.show(aim)}` : `${subject.name}: goal ${scale.show(subject.target)} → ${scale.show(aim)}`,
        run: (next) => { const own = next.subjects.find(({ id }) => id === subject.id); if (own) own.target = aim; } });
    }
    return out;
  }

  /* a search box that finds a university: type, move with the arrow keys, Enter or click to pick.
     input is a role=combobox field and list an empty role=listbox; country puts yours first. pick gets
     { name, country, tier }, and anything typed that isn't on the list can be used as it is. */
  function picker({ input, list, country = () => '', pick }) {
    let places = null, shown = [], active = -1, failed = false;
    const option = (place, i) => {
      const item = document.createElement('li');
      item.id = `${list.id}-${i}`;
      item.setAttribute('role', 'option');
      item.className = 'uni__option';
      const name = document.createElement('span'), where = document.createElement('small');
      name.textContent = place.typed ? `Use “${place.name}”` : place.name;
      where.textContent = place.typed ? 'Not on the list' : [countryName(place.country), place.tier !== 'standard' ? TIERS[place.tier].name : ''].filter(Boolean).join(' · ');
      item.append(name, where);
      item.addEventListener('mousedown', (e) => e.preventDefault());
      item.addEventListener('click', () => choose(i));
      return item;
    };
    function paint() {
      [...list.children].forEach((item, i) => item.setAttribute('aria-selected', String(i === active)));
      if (active >= 0) { input.setAttribute('aria-activedescendant', `${list.id}-${active}`); list.children[active]?.scrollIntoView({ block: 'nearest' }); }
      else input.removeAttribute('aria-activedescendant');
    }
    function close() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; paint(); }
    function show() {
      if (!places) return;
      const typed = input.value.trim().replace(/\s+/g, ' ').slice(0, 160);
      shown = search(places, typed, country());
      if (typed && !shown.some(({ name }) => plain(name) === plain(typed))) shown.push({ name: typed, country: country() || undefined, tier: 'standard', typed: true });
      list.replaceChildren(...shown.map(option));
      list.hidden = !shown.length;
      input.setAttribute('aria-expanded', String(!list.hidden));
      active = -1; paint();
    }
    function choose(i) {
      const place = shown[i];
      if (!place) return;
      close();
      input.value = place.name;
      pick({ name: place.name, ...(place.country ? { country: place.country } : {}), tier: place.tier });
    }
    async function ready() {
      if (places || failed) return;
      try { places = await load(); }
      catch { failed = true; places = []; }
      if (document.activeElement === input) show();
    }
    input.addEventListener('focus', () => { ready(); show(); });
    input.addEventListener('input', () => { ready(); show(); });
    input.addEventListener('blur', close);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (list.hidden) show();
        if (!shown.length) return;
        active = e.key === 'ArrowDown' ? (active + 1) % shown.length : (active <= 0 ? shown.length : active) - 1;
        paint();
      } else if (e.key === 'Enter' && !list.hidden) {
        e.preventDefault();
        choose(active >= 0 ? active : 0);
      } else if (e.key === 'Escape' && !list.hidden) {
        e.preventDefault();
        close();
      }
    });
    return { close };
  }

  return { TIERS, tierOf, load, search, aimFor, changes, picker, countryName };
})();
