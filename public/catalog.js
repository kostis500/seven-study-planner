/* Everything you can study in Seven: subjects, levels and exams, grouped by what you're working towards.
   setup.js and the subject form in Settings read it. To add something, add a line.

   One line is one thing to pick:
     Title ~Short name ^other words people search for @level,level |Name in English %scale !date,date $GR,CY = topic; topic
   Everything after the name is optional. A topic ending in [HL] is only added at that level. A path's levels and scale
   apply to every line that doesn't set its own; "@-" means no levels. A group can set its own too, after its lines.
   Scales are the ones in scales.js. Dates are official sittings. $ is the countries an exam belongs to.
   A line with "{}" is there once for each language. A group's packs add several subjects with one tap. */
(() => {
  // a language, and how people write it themselves; the ones most people look for come first
  const NATIVE = { English: 'english αγγλικά inglés anglais englisch', Spanish: 'español castellano ισπανικά', French: 'français γαλλικά', German: 'deutsch γερμανικά', Greek: 'ελληνικά ellinika modern greek νέα',
    Italian: 'italiano ιταλικά', Mandarin: 'chinese 中文 普通话 汉语 putonghua', Portuguese: 'português', Arabic: 'العربية', Japanese: '日本語 nihongo', Russian: 'русский ρωσικά', Korean: '한국어 hangugeo', Turkish: 'türkçe τουρκικά',
    Dutch: 'nederlands', Albanian: 'shqip αλβανικά', Bengali: 'বাংলা bangla', Bulgarian: 'български', Cantonese: 'chinese 廣東話 粵語', Catalan: 'català', Croatian: 'hrvatski', Czech: 'čeština', Danish: 'dansk', Estonian: 'eesti', Finnish: 'suomi',
    Hebrew: 'עברית', Hindi: 'हिन्दी', Hungarian: 'magyar', Icelandic: 'íslenska', Indonesian: 'bahasa indonesia', Irish: 'gaeilge', Latvian: 'latviešu', Lithuanian: 'lietuvių', Macedonian: 'македонски', Malay: 'bahasa melayu', Norwegian: 'norsk',
    Persian: 'فارسی farsi', Polish: 'polski', Romanian: 'română', Serbian: 'српски srpski', Slovak: 'slovenčina', Slovene: 'slovenščina slovenian', Swahili: 'kiswahili', Swedish: 'svenska', Tamil: 'தமிழ்', Thai: 'ไทย', Ukrainian: 'українська', Urdu: 'اردو', Vietnamese: 'tiếng việt' };
  const LANGUAGES = Object.keys(NATIVE);

  const SAT = 'Information and ideas; Craft and structure; Expression of ideas; Standard English conventions; Algebra; Advanced math; Problem-solving and data analysis; Geometry and trigonometry';
  const IB_MATH = 'Number and algebra; Functions; Geometry and trigonometry; Statistics and probability; Calculus';
  const FOUR_SKILLS = 'Reading; Listening; Writing; Speaking';
  const CALCULUS = 'Limits and continuity; Basic differentiation; Composite, implicit and inverse functions; Differentiation in context; Analyzing functions; Integration; Differential equations; Applications of integration';
  const MECHANICS = 'Kinematics; Force and translational dynamics; Work, energy and power; Linear momentum; Torque and rotational dynamics; Energy and momentum of rotating systems; Oscillations';

  const PATHS = [
    { id: 'ib', name: 'IB Diploma', hint: 'HL, SL, TOK and the EE', scale: 'ib', levels: ['SL', 'HL'],
      icon: ['..###..', '.#.#.#.', '#######', '#..#..#', '#######', '.#.#.#.', '..###..'],
      groups: [
        ['Language A (your strongest)', `
          {} A: Literature ~{} Lit = Paper 1: guided analysis; Paper 2: comparative essay; Individual oral; HL essay [HL]
          {} A: Language and literature ~{} Lang Lit ^lang lit langlit = Paper 1: guided analysis; Paper 2: comparative essay; Individual oral; HL essay [HL]
          Literature and performance ~Lit & perf @SL`],
        ['Language B (you’re learning it)', `
          {} B ~{} = Paper 1: writing; Paper 2: listening; Paper 2: reading; Individual oral; Literary works [HL]`],
        ['Language ab initio (starting new)', `
          {} ab initio ~{} ^beginner @SL = Paper 1: writing; Paper 2: listening; Paper 2: reading; Individual oral`],
        ['Classical languages', `
          Latin = Reading Latin; Grammar; Set texts; Translation; Research dossier
          Classical Greek ^ancient greek αρχαία = Reading Greek; Grammar; Set texts; Translation; Research dossier`],
        ['Individuals and societies', `
          Business management ~Business = Introduction to business; Human resources; Finance and accounts; Marketing; Operations
          Digital society = Concepts; Content; Contexts; Inquiry project
          Economics ~Econ = Introduction to economics; Microeconomics; Macroeconomics; The global economy
          Geography = Changing population; Global climate; Resource consumption and security; Optional themes; Population and power [HL]
          Global politics ~Politics = Power and global politics; Rights and justice; Development and sustainability; Peace and conflict
          History = Paper 1: sources; Paper 2: world history essays; Paper 3: regional depth [HL]; Historical investigation
          Philosophy = Being human; Optional themes; Prescribed text
          Psychology ~Psych = Biological approach; Cognitive approach; Sociocultural approach; Research methods
          Social and cultural anthropology ~Anthropology = Doing anthropology; Engaging with ethnography; Areas of inquiry; Fieldwork
          World religions @SL = Introduction to world religions; In-depth studies; Investigative study`],
        ['Sciences', `
          Biology = Unity and diversity; Form and function; Interaction and interdependence; Continuity and change
          Chemistry = Structure 1: particles; Structure 2: bonding; Structure 3: classifying matter; Reactivity 1: what drives reactions; Reactivity 2: how much, how fast, how far; Reactivity 3: mechanisms
          Physics = Space, time and motion; The particulate nature of matter; Wave behaviour; Fields; Nuclear and quantum physics
          Computer science ~CS ^comp sci programming = Computer fundamentals; Networks; Databases; Machine learning; Computational thinking; Programming
          Design technology ~Design tech ^dt = Design in theory; Design in practice; Design in context
          Environmental systems and societies ~ESS ^ess = Foundations; Ecology; Biodiversity and conservation; Water; Land; Atmosphere and climate change; Natural resources; Populations and urban systems
          Sports, exercise and health science ~Sports science ^sehs = Exercise physiology and nutrition; Biomechanics; Sports psychology and motor learning`],
        ['Mathematics', `
          Math AA ^maths mathematics analysis and approaches = ${IB_MATH}
          Math AI ^maths mathematics applications and interpretation = ${IB_MATH}`],
        ['The arts', `
          Dance = Composition and analysis; Performance; Dance investigation
          Film = Textual analysis; Comparative study; Film portfolio; Collaborative film project [HL]
          Music = Exploring music; Experimenting with music; Presenting music; Contemporary music-maker [HL]
          Theatre ^drama = Production proposal; Research presentation; Collaborative project; Solo theatre piece [HL]
          Visual arts ~Art = Comparative study; Process portfolio; Exhibition`],
        ['The core', `
          Theory of knowledge ~TOK ^tok @- %core = TOK exhibition; TOK essay
          Extended essay ~EE ^ee @- %core = Research question; Sources and notes; First draft; Final draft
          CAS ^creativity activity service @- %core = Creativity; Activity; Service; CAS project; Reflections`],
      ] },

    { id: 'myp', name: 'IB Middle Years', hint: 'MYP, years 1 to 5', scale: 'ib',
      icon: ['.....##', '.....##', '...####', '...####', '.######', '.######', '#######'],
      groups: [
        ['MYP subjects', `
          Language and literature ~Lang & lit = Analysing; Organizing; Producing text; Using language
          Language acquisition ~Language = Listening; Reading; Speaking; Writing
          Individuals and societies ~I&S ^humanities history geography = Knowing and understanding; Investigating; Communicating; Thinking critically
          Sciences ~Science ^biology chemistry physics = Knowing and understanding; Inquiring and designing; Processing and evaluating; Impacts of science
          Mathematics ~Math ^maths @Standard,Extended = Number; Algebra; Geometry and trigonometry; Statistics and probability
          Arts
          Physical and health education ~PHE ^pe sport
          Design
          Interdisciplinary learning ~IDU
          Personal project ~Project = Planning; Applying skills; Reflecting; Report
          Community project ~Community`],
      ] },

    { id: 'ap', name: 'AP', hint: 'Every AP course', prefix: 'AP ', scale: 'ap',
      icon: ['...#...', '..###..', '.#####.', '#######', '...#...', '...#...', '...#...'],
      groups: [
        ['Math and computer science', `
          Calculus AB ~Calc AB !2027-05-10 = ${CALCULUS}
          Calculus BC ~Calc BC !2027-05-10 = ${CALCULUS}; Parametric, polar and vector functions; Infinite sequences and series
          Precalculus ~Precalc !2027-05-11 = Polynomial and rational functions; Exponential and logarithmic functions; Trigonometric and polar functions; Parameters, vectors and matrices
          Statistics ~Stats !2027-05-11 = Exploring data; Collecting data; Probability; Inference for proportions; Inference for means
          Computer Science A ~CS A ^csa java !2027-05-12 = Objects and methods; Selection and iteration; Class creation; Data collections
          Computer Science Principles ~CSP ^csp !2027-05-14 = Creative development; Data; Algorithms and programming; Computer systems and networks; Impact of computing`],
        ['Sciences', `
          Biology ~Bio !2027-05-03 = Chemistry of life; Cells; Cellular energetics; Cell communication and cell cycle; Heredity; Gene expression and regulation; Natural selection; Ecology
          Chemistry ~Chem !2027-05-06 = Atomic structure; Compound structure; Substances and mixtures; Chemical reactions; Kinetics; Thermochemistry; Equilibrium; Acids and bases; Thermodynamics and electrochemistry
          Environmental Science ~Env Sci ^apes !2027-05-13 = Ecosystems; Biodiversity; Populations; Earth systems; Land and water use; Energy; Atmospheric pollution; Aquatic and terrestrial pollution; Global change
          Physics 1 !2027-05-05 = ${MECHANICS}; Fluids
          Physics 2 !2027-05-06 = Thermodynamics; Electric force, field and potential; Electric circuits; Magnetism and electromagnetism; Geometric optics; Waves, sound and physical optics; Modern physics
          Physics C: Mechanics ~Physics C Mech !2027-05-03 = ${MECHANICS}
          Physics C: Electricity and Magnetism ~Physics C E&M ^e&m !2027-05-05 = Electric charges and fields; Electric potential; Conductors and capacitors; Electric circuits; Magnetic fields; Electromagnetic induction`],
        ['History and social sciences', `
          African American Studies !2027-05-06 = Origins of the African diaspora; Freedom, enslavement and resistance; The practice of freedom; Movements and debates; Project
          Comparative Government and Politics ~Comp Gov !2027-05-14 = Political systems; Institutions; Culture and participation; Parties and elections; Change and development
          European History ~Euro ^apeuro !2027-05-04 = Renaissance and exploration; Reformation; Absolutism and constitutionalism; Enlightenment; Revolution and reaction; Industrialization; 19th-century politics; 20th-century conflicts; Cold War and contemporary Europe
          Human Geography ^aphug !2027-05-03 = Thinking geographically; Population and migration; Cultural patterns; Political patterns; Agriculture and rural land use; Cities; Industry and development
          Macroeconomics ~Macro !2027-05-07 = Basic concepts; Economic indicators; National income and prices; The financial sector; Stabilization policies; The open economy
          Microeconomics ~Micro !2027-05-04 = Basic concepts; Supply and demand; Production and perfect competition; Imperfect competition; Factor markets; Market failure
          Psychology ~Psych !2027-05-14 = Biological bases of behavior; Cognition; Development and learning; Social psychology and personality; Mental and physical health
          US Government and Politics ~US Gov ^united states !2027-05-04 = Foundations of democracy; The branches of government; Civil liberties and rights; Ideologies and beliefs; Political participation
          US History ~APUSH ^apush united states !2027-05-07 = 1491 to 1607; 1607 to 1754; 1754 to 1800; 1800 to 1848; 1844 to 1877; 1865 to 1898; 1890 to 1945; 1945 to 1980; 1980 to today
          World History: Modern ~World ^apwh !2027-05-06 = The global tapestry; Networks of exchange; Land-based empires; Transoceanic connections; Revolutions; Industrialization; Global conflict; Cold War and decolonization; Globalization`],
        ['English', `
          English Language and Composition ~Lang !2027-05-12 = Rhetorical analysis; Argument essay; Synthesis essay; Reading; Revising
          English Literature and Composition ~Lit !2027-05-05 = Short fiction; Poetry; Longer fiction and drama; Poetry essay; Prose essay; Literary argument`],
        ['Languages', `
          Chinese Language and Culture ~Chinese !2027-05-13 = Families and communities; Language and culture; Beauty and art; Science and technology; Quality of life; Challenges
          French Language and Culture ~French !2027-05-06 = Families and communities; Language and culture; Beauty and art; Science and technology; Quality of life; Challenges
          German Language and Culture ~German !2027-05-07 = Families and communities; Language and culture; Beauty and art; Science and technology; Quality of life; Challenges
          Italian Language and Culture ~Italian !2027-05-03 = Families and communities; Language and culture; Beauty and art; Science and technology; Quality of life; Challenges
          Japanese Language and Culture ~Japanese !2027-05-11 = Families and communities; Language and culture; Beauty and art; Science and technology; Quality of life; Challenges
          Latin !2027-05-14 = Vergil; Pliny; Sight reading; Grammar; Course project
          Spanish Language and Culture ~Spanish !2027-05-13 = Families and communities; Language and culture; Beauty and art; Science and technology; Quality of life; Challenges
          Spanish Literature and Culture ~Spanish Lit !2027-05-14`],
        ['Arts', `
          2-D Art and Design ~2-D Art
          3-D Art and Design ~3-D Art
          Art History !2027-05-12 = Prehistory; Ancient Mediterranean; Early Europe; Later Europe and Americas; Indigenous Americas; Africa; Asia; The Pacific; Global contemporary
          Drawing
          Music Theory !2027-05-10 = Fundamentals; Chords; Voice leading; Melody and phrase; Sight singing; Dictation`],
        ['Capstone and career', `
          Seminar !2027-05-10 = Team project; Individual essay; End-of-course exam
          Research = Question; Method; Academic paper; Presentation and defence
          Business with Personal Finance ~Business !2027-05-04
          Cybersecurity ~Cyber !2027-05-05
          Networking !2027-05-07`],
      ] },

    { id: 'school', name: 'School', hint: 'Middle and high school', scale: 'school', levels: ['Regular', 'Honors'],
      icon: ['...#...', '..###..', '.#####.', '#######', '##.#.##', '####.##', '####.##'],
      groups: [
        ['The basics', `
          Mathematics ~Math ^maths = Number; Algebra; Geometry; Statistics; Problem solving
          English ^ela language arts = Reading; Essay writing; Grammar; Vocabulary; Literature
          Science = Living things; Matter; Forces and energy; Earth and space
          History = Key events; People; Causes and effects; Working with sources
          Geography = Maps; Physical geography; People and places; Climate
          Social studies = History; Geography; Government; Economics`],
        ['Math', `
          Pre-algebra = Integers; Fractions and decimals; Ratios and percent; Simple equations; Graphs
          Algebra 1 = Linear equations; Inequalities; Functions; Systems of equations; Exponents; Polynomials; Quadratics
          Geometry = Proof; Triangles; Similarity; Right triangles; Circles; Area and volume
          Algebra 2 = Quadratics; Polynomials; Rational functions; Exponentials and logarithms; Sequences; Trigonometry
          Trigonometry = Right triangles; The unit circle; Graphs; Identities; Equations
          Precalculus ~Precalc = Functions; Polynomials; Exponentials and logarithms; Trigonometry; Vectors; Sequences
          Calculus = Limits; Derivatives; Uses of derivatives; Integrals; Uses of integrals
          Statistics ~Stats = Describing data; Probability; Distributions; Sampling; Testing an idea`],
        ['Sciences', `
          Biology = Cells; Genetics; Evolution; Ecology; The human body
          Chemistry = Atomic structure; The periodic table; Bonding; Chemical reactions; Moles and stoichiometry; Acids and bases
          Physics = Motion; Forces; Energy; Waves; Electricity and magnetism
          Earth science = Rocks and minerals; Plate tectonics; Weather; Oceans; Space
          Environmental science = Ecosystems; Populations; Pollution; Energy; Climate change
          Anatomy and physiology ~Anatomy = Bones; Muscles; Heart and blood; Nervous system; Digestion
          Computer Science ~CS ^programming coding = Variables; Loops and conditions; Functions; Data; How computers work`],
        ['Society', `
          World history = Ancient civilizations; The Middle Ages; Renaissance and Reformation; Revolutions; World wars; The modern world
          US history = Colonies and independence; The Constitution; Civil War and Reconstruction; Industrial America; World wars; Civil rights
          Civics ^government = The Constitution; Branches of government; Rights; Elections
          Economics = Supply and demand; Markets; Money and banking; Government and the economy
          Business = Starting a business; Marketing; Finance; People
          Psychology = The brain; Memory; Development; Behaviour; Mental health
          Sociology = Family; Culture; Education; Inequality
          Philosophy = Knowledge; Ethics; Mind; Arguments
          Religious studies ~RS = Beliefs; Practices; Ethics; Sources`],
        ['Languages', `
          Spanish = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          French = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          German = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Italian = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Greek ^modern greek = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Ancient Greek = Vocabulary; Grammar; Translation; Set texts
          Latin = Vocabulary; Grammar; Translation; Set texts
          Chinese ^mandarin = Characters; Grammar; Reading; Listening; Writing; Speaking
          Japanese = Kana and kanji; Grammar; Reading; Listening; Writing; Speaking
          Arabic = Vocabulary; Grammar; Reading; Listening; Writing; Speaking`],
        ['Arts and more', `
          Art
          Music
          Drama ^theatre
          Design and technology ~Design
          Physical education ~PE
          Health`],
      ],
      packs: [
        ['Middle school', 'Mathematics, English, Science, Social studies, Spanish, Physical education'],
        ['9th grade', 'English, Algebra 1, Biology, World history, Spanish, Physical education'],
        ['10th grade', 'English, Geometry, Chemistry, World history, Spanish, Health'],
        ['11th grade', 'English, Algebra 2, Physics, US history, Spanish'],
      ] },

    { id: 'gr', name: 'Greek school', hint: 'Γυμνάσιο and Λύκειο', words: 'lyceum lykeio gymnasio', scale: 'twenty', places: ['GR', 'CY'],
      icon: ['...#...', '..###..', '#######', '.#.#.#.', '.#.#.#.', '.#.#.#.', '#######'],
      groups: [
        ['Γλώσσα και ανθρωπιστικά', `
          Νεοελληνική Γλώσσα ~Γλώσσα ^ελληνικά ellinika ekthesi έκθεση glossa |Modern Greek language = Κατανόηση κειμένου; Περίληψη; Λεξιλόγιο; Γραμματική και σύνταξη; Έκθεση
          Λογοτεχνία ^logotexnia keimena κείμενα |Literature = Ποίηση; Πεζογραφία; Ερμηνευτικό σχόλιο
          Αρχαία Ελληνικά ~Αρχαία ^arxaia archaia |Ancient Greek = Κείμενο και μετάφραση; Ερμηνευτικές ερωτήσεις; Γραμματική; Συντακτικό; Ετυμολογία; Αδίδακτο κείμενο
          Ιστορία ^istoria |History = Αρχαία ιστορία; Μεσαιωνική ιστορία; Νεότερη ιστορία; Σύγχρονη ιστορία; Πηγές
          Λατινικά ^latinika |Latin = Κείμενο και μετάφραση; Γραμματική; Συντακτικό
          Φιλοσοφία ^filosofia |Philosophy = Ξεκινώντας από την απορία; Κατανοώντας τον κόσμο; Η φύση του πραγματικού; Ηθική
          Θρησκευτικά ^thriskeftika |Religious studies = Εξάσκηση; Επανάληψη; Ασκήσεις σχολικού βιβλίου`],
        ['Μαθηματικά', `
          Μαθηματικά ^mathimatika |Maths = Άλγεβρα; Γεωμετρία; Στατιστική; Πιθανότητες
          Άλγεβρα ^algebra |Algebra = Εξισώσεις; Ανισώσεις; Πρόοδοι; Συναρτήσεις; Πολυώνυμα; Εκθετική και λογαριθμική; Τριγωνομετρία
          Γεωμετρία ^geometria |Geometry = Τρίγωνα; Παράλληλες ευθείες; Παραλληλόγραμμα; Εγγεγραμμένα σχήματα; Ομοιότητα; Μετρικές σχέσεις; Εμβαδά
          Μαθηματικά Προσανατολισμού ~Μαθημ. Προσ. ^mathimatika prosanatolismou |Maths, orientation = Διανύσματα; Ευθεία; Κύκλος; Παραβολή; Έλλειψη; Υπερβολή`],
        ['Φυσικές επιστήμες', `
          Φυσική ^fysiki physiki |Physics = Κινηματική; Δυνάμεις; Ενέργεια; Ηλεκτρισμός; Θερμότητα; Κύματα
          Χημεία ^ximeia chimeia |Chemistry = Δομή του ατόμου; Περιοδικός πίνακας; Χημικοί δεσμοί; Αντιδράσεις; Στοιχειομετρία; Οργανική χημεία
          Βιολογία ^viologia |Biology = Κύτταρο; Γενετική; Οικοσυστήματα; Εξέλιξη; Ανθρώπινος οργανισμός
          Φυσική Προσανατολισμού ~Φυσική Προσ. ^fysiki prosanatolismou |Physics, orientation = Καμπυλόγραμμες κινήσεις; Ορμή; Ηλεκτρικό πεδίο; Θερμοδυναμική
          Γεωλογία-Γεωγραφία ~Γεωγραφία ^geografia |Geography = Χάρτες; Φυσικό περιβάλλον; Ανθρωπογενές περιβάλλον`],
        ['Κοινωνία και οικονομία', `
          Πολιτική Παιδεία ~Πολιτική Π. ^politiki paideia |Civics = Κοινωνία; Οικονομία; Πολίτευμα; Θεσμοί
          Κοινωνική και Πολιτική Αγωγή ~ΚΠΑ ^koinoniki |Social and political education = Κοινωνία; Σύνταγμα; Δικαιώματα; Ευρωπαϊκή Ένωση
          Οικονομία ^oikonomia aoth αοθ |Economics = Βασικές έννοιες; Ζήτηση; Προσφορά; Τιμές
          Κοινωνιολογία ^koinoniologia |Sociology = Κοινωνικοποίηση; Ομάδες; Θεσμοί; Ανισότητες`],
        ['Ξένες γλώσσες', `
          Αγγλικά ^agglika |English = Reading; Writing; Listening; Speaking; Γραμματική
          Γαλλικά ^gallika |French = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Γερμανικά ^germanika |German = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Ισπανικά ^ispanika |Spanish = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Ιταλικά ^italika |Italian = Vocabulary; Grammar; Reading; Listening; Writing; Speaking`],
        ['Τεχνολογία και τέχνες', `
          Πληροφορική ^pliroforiki aepp αεππ |Computer science = Αλγόριθμοι; Προγραμματισμός; Δίκτυα; Βάσεις δεδομένων
          Τεχνολογία ^texnologia |Technology
          Οικιακή Οικονομία ^oikiaki |Home economics
          Καλλιτεχνικά ^kallitexnika |Art
          Μουσική ^mousiki |Music
          Φυσική Αγωγή ~Γυμναστική ^gymnastiki |PE`],
      ],
      packs: [
        ['Γυμνάσιο', 'Νεοελληνική Γλώσσα, Λογοτεχνία, Αρχαία Ελληνικά, Ιστορία, Θρησκευτικά, Μαθηματικά, Φυσική, Χημεία, Βιολογία, Γεωλογία-Γεωγραφία, Αγγλικά, Πληροφορική'],
        ['Α’ Λυκείου', 'Νεοελληνική Γλώσσα, Λογοτεχνία, Αρχαία Ελληνικά, Ιστορία, Άλγεβρα, Γεωμετρία, Φυσική, Χημεία, Βιολογία, Πολιτική Παιδεία, Θρησκευτικά, Αγγλικά'],
        ['Β’ Λυκείου', 'Νεοελληνική Γλώσσα, Λογοτεχνία, Αρχαία Ελληνικά, Ιστορία, Άλγεβρα, Γεωμετρία, Φυσική, Χημεία, Βιολογία, Φιλοσοφία, Θρησκευτικά, Αγγλικά'],
      ] },

    { id: 'gcse', name: 'GCSE and IGCSE', hint: 'Grades 9 to 1', scale: 'gcse', levels: ['GCSE', 'IGCSE'],
      icon: ['#######', '#.....#', '#.###.#', '#.....#', '#.##..#', '#.....#', '#######'],
      groups: [
        ['Core', `
          Maths ^math mathematics = Number; Algebra; Ratio and proportion; Geometry and measures; Probability; Statistics
          Further maths ^additional = Algebra; Coordinate geometry; Calculus; Matrices; Trigonometry
          English language = Reading fiction; Reading non-fiction; Creative writing; Persuasive writing
          English literature = Shakespeare; 19th-century novel; Modern text; Poetry
          English as a second language ~ESL ^esl @IGCSE
          Biology = Cell biology; Organisation; Infection and response; Bioenergetics; Homeostasis; Inheritance and evolution; Ecology
          Chemistry = Atomic structure; Bonding; Quantitative chemistry; Chemical changes; Energy changes; Rates; Organic chemistry; Chemical analysis; The atmosphere; Using resources
          Physics = Energy; Electricity; Particles; Atomic structure; Forces; Waves; Magnetism; Space
          Combined science = Biology paper 1; Biology paper 2; Chemistry paper 1; Chemistry paper 2; Physics paper 1; Physics paper 2`],
        ['Humanities', `
          History = Key topics; Source questions; Essay questions
          Geography = Physical geography; Human geography; Fieldwork; Map skills
          Religious studies ~RS
          Business = Starting a business; Marketing; Operations; Finance; People
          Economics = How markets work; How the economy works
          Sociology
          Psychology
          Citizenship
          Global perspectives @IGCSE`],
        ['Languages', `
          French = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Spanish = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          German = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Italian = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Greek = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Mandarin ^chinese = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Arabic = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Latin
          Classical Greek`],
        ['Creative and technical', `
          Computer science ~CS = Algorithms; Programming; Data representation; Systems; Networks; Security; Databases
          ICT @IGCSE
          Design and technology ~DT
          Art and design ~Art
          Music
          Drama
          Media studies ~Media
          Food preparation and nutrition ~Food
          Physical education ~PE`],
      ],
      packs: [
        ['The usual core', 'Maths, English language, English literature, Biology, Chemistry, Physics'],
        ['Core with combined science', 'Maths, English language, English literature, Combined science'],
      ] },

    { id: 'alevel', name: 'A levels', hint: 'AS and A level', scale: 'alevel', levels: ['AS', 'A level'],
      icon: ['...#...', '..###..', '..#.#..', '.##.##.', '.#####.', '##...##', '##...##'],
      groups: [
        ['Maths and sciences', `
          Maths ^math mathematics = Pure; Statistics; Mechanics
          Further maths = Core pure; Further statistics; Further mechanics; Decision maths
          Biology = Biological molecules; Cells; Exchange and transport; Genetics; Energy transfers; Responses; Populations and ecosystems; Gene expression
          Chemistry = Physical chemistry; Inorganic chemistry; Organic chemistry; Practical skills
          Physics = Particles and quantum; Waves; Mechanics; Materials; Electricity; Fields; Thermal physics; Nuclear physics; Practical skills
          Computer science ~CS = Programming; Data structures; Algorithms; Theory of computation; Data representation; Networks; Databases; Project
          Environmental science
          Geology
          Psychology = Social influence; Memory; Attachment; Psychopathology; Approaches; Biopsychology; Research methods`],
        ['Humanities', `
          Economics = Microeconomics; Macroeconomics
          Business = Marketing; Operations; Finance; People; Strategy
          Accounting
          History = Breadth study; Depth study; Sources; Coursework
          Geography = Physical geography; Human geography; Fieldwork
          Politics = Government; Political participation; Ideologies; Comparative politics
          Law = Criminal law; Tort; Contract; The legal system
          Sociology = Education; Families; Beliefs; Crime and deviance; Research methods
          Philosophy
          Religious studies ~RS
          Classical civilisation ~Class Civ`],
        ['English and languages', `
          English literature = Shakespeare; Poetry; Prose; Drama; Unseen texts; Coursework
          English language = Textual variation; Child language; Language change; Original writing
          French = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Spanish = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          German = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Italian = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Chinese = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Arabic = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Greek = Vocabulary; Grammar; Reading; Listening; Writing; Speaking
          Latin`],
        ['Creative and technical', `
          Art and design ~Art
          Design and technology ~DT
          Drama and theatre ~Drama
          Film studies ~Film
          Media studies ~Media
          Music
          Physical education ~PE`],
        ['Alongside', `
          Extended project (EPQ) ~EPQ ^epq @-
          General paper ^cambridge @-`],
      ] },

    { id: 'uni', name: 'University', hint: 'Any degree or course', scale: 'school',
      icon: ['...#...', '.#####.', '#######', '.#####.', '.#.#.##', '.###..#', '......#'],
      groups: [
        ['Math and computing', `
          Calculus I
          Calculus II
          Multivariable calculus
          Linear algebra
          Differential equations
          Discrete mathematics ~Discrete math
          Probability and statistics ~Statistics
          Introduction to programming ~Programming
          Data structures and algorithms ~Algorithms
          Databases
          Operating systems
          Machine learning`],
        ['Science and health', `
          General biology ~Biology
          General chemistry ~Chemistry
          Organic chemistry ~Orgo ^orgo
          Biochemistry
          Physics I
          Physics II
          Anatomy
          Physiology
          Pharmacology
          Pathology
          Microbiology
          Nursing`],
        ['Engineering and design', `
          Statics
          Dynamics
          Thermodynamics
          Fluid mechanics
          Circuits
          Materials science
          Architecture studio ~Studio
          Graphic design`],
        ['Business and economics', `
          Microeconomics
          Macroeconomics
          Econometrics
          Financial accounting ~Accounting
          Corporate finance ~Finance
          Marketing
          Management`],
        ['Law and humanities', `
          Constitutional law
          Contract law
          Criminal law
          Political science
          International relations ~IR
          Psychology
          Sociology
          Philosophy
          History
          Literature
          Academic writing
          Dissertation ^thesis`],
      ] },

    { id: 'us', name: 'US tests', hint: 'SAT, ACT, PSAT, GED', exam: true, scale: 'percent',
      icon: ['#.#####', '.#.....', '#.#####', '.......', '#######', '.......', '#######'],
      groups: [
        ['Getting into college', `
          SAT ^college board %sat !2027-03-06,2027-05-01,2027-06-05 = ${SAT}
          ACT %act !2027-02-27,2027-04-10,2027-06-12,2027-07-10 = English; Math; Reading; Science (optional); Writing (optional)
          PSAT/NMSQT ~PSAT ^national merit %psat = ${SAT}
          PSAT 10 %psat = ${SAT}
          PSAT 8/9 %psat89 = ${SAT}
          PreACT %act = English; Math; Reading; Science
          CLT ^classic learning test = Verbal reasoning; Grammar and writing; Quantitative reasoning`],
        ['Finishing high school', `
          GED %ged = Reasoning through language arts; Mathematical reasoning; Science; Social studies
          HiSET = Reading; Writing; Math; Science; Social studies
          NY Regents ~Regents ^new york
          Texas STAAR ~STAAR ^eoc
          State test ^keystone smarter balanced sbac fsa`],
        ['Private and selective schools', `
          SSAT = Quantitative; Reading; Verbal; Writing sample
          ISEE = Verbal reasoning; Quantitative reasoning; Reading comprehension; Mathematics achievement; Essay
          SHSAT = English language arts; Math
          HSPT = Verbal; Quantitative; Reading; Mathematics; Language
          CogAT = Verbal; Quantitative; Nonverbal`],
        ['College placement and credit', `
          CLEP
          ACCUPLACER = Reading; Writing; Math
          TSIA2 ^texas success = Reading and writing; Essay; Math
          ASVAB ^military = General science; Arithmetic reasoning; Word knowledge; Paragraph comprehension; Mathematics knowledge; Electronics; Auto and shop; Mechanical comprehension; Assembling objects`],
        ['Competitions', `
          AMC 8
          AMC 10
          AMC 12
          AIME
          USACO ^computing olympiad = Bronze; Silver; Gold; Platinum
          Science Olympiad
          National Spelling Bee ~Spelling Bee`],
      ] },

    { id: 'lang', name: 'Language exams', hint: 'IELTS, TOEFL, DELF, JLPT', exam: true, scale: 'percent',
      icon: ['#####..', '#...#..', '#.#####', '#.#...#', '###.#.#', '..#...#', '..#####'],
      groups: [
        ['English', `
          IELTS @Academic,General %ielts = ${FOUR_SKILLS}
          TOEFL iBT ~TOEFL %toefl = ${FOUR_SKILLS}
          TOEIC = Listening; Reading; Speaking; Writing
          Duolingo English Test ~Duolingo ^det %duolingo
          PTE Academic ~PTE ^pearson = Speaking and writing; Reading; Listening
          Cambridge English ~Cambridge ^ket pet fce cae cpe first advanced proficiency @A2 Key,B1 Preliminary,B2 First,C1 Advanced,C2 Proficiency = Reading and use of English; Writing; Listening; Speaking
          Michigan ECCE ~ECCE ^lower b2
          Michigan ECPE ~ECPE ^proficiency c2`],
        ['French', `
          DELF @A1,A2,B1,B2 = ${FOUR_SKILLS}
          DALF @C1,C2 = ${FOUR_SKILLS}
          TCF
          TEF`],
        ['German', `
          Goethe-Zertifikat ~Goethe @A1,A2,B1,B2,C1,C2 = ${FOUR_SKILLS}
          TestDaF = ${FOUR_SKILLS}
          DSH
          telc Deutsch ~telc`],
        ['Spanish, Italian, Portuguese', `
          DELE @A1,A2,B1,B2,C1,C2 = ${FOUR_SKILLS}
          SIELE
          CILS ^italian
          CELI ^italian
          CELPE-Bras ^portuguese brazil
          CAPLE ^portuguese`],
        ['Asian languages', `
          JLPT ^japanese @N5,N4,N3,N2,N1 = Vocabulary and kanji; Grammar; Reading; Listening
          HSK ^chinese mandarin @1,2,3,4,5,6 = Listening; Reading; Writing
          TOCFL ^chinese taiwan
          TOPIK ^korean @I,II = Listening; Reading; Writing [II]`],
        ['Other languages', `
          Greek language certificate ~Ellinomatheia ^ellinomatheia greek modern @A1,A2,B1,B2,C1,C2 = ${FOUR_SKILLS}
          TORFL ^russian
          TÖMER ^turkish tomer
          NT2 ^dutch staatsexamen
          Swedex ^swedish`],
      ] },

    { id: 'national', name: 'National exams', hint: 'Panhellenic, Abitur, JEE', exam: true, scale: 'percent',
      icon: ['#......', '#####..', '#######', '#######', '#..####', '#......', '#......'],
      groups: [
        ['Πανελλαδικές, ΓΕΛ', `
          Νεοελληνική Γλώσσα και Λογοτεχνία ~Γλώσσα ^ελληνικά ellinika ekthesi έκθεση glossa |Modern Greek !2027-05-28 = Κατανόηση κειμένου; Περίληψη; Γλωσσικές ασκήσεις; Ερμηνευτικό σχόλιο; Παραγωγή λόγου
          Αρχαία Ελληνικά ~Αρχαία ^arxaia archaia |Ancient Greek !2027-05-31 = Πρωταγόρας; Πολιτεία; Ηθικά Νικομάχεια; Πολιτικά; Ετυμολογία; Αδίδακτο: μετάφραση; Αδίδακτο: γραμματική; Αδίδακτο: συντακτικό
          Ιστορία ^istoria |History !2027-06-04 = Από την αγροτική οικονομία στην αστικοποίηση; Πολιτικά κόμματα; Προσφυγικό ζήτημα; Κρητικό ζήτημα; Παρευξείνιος Ελληνισμός; Πηγές
          Λατινικά ^latinika |Latin !2027-06-02 = Εισαγωγή; Μαθήματα XVI–XX; Μαθήματα XXI–XXX; Μαθήματα XXXI–XL; Μαθήματα XLI–L; Γραμματική; Συντακτικό
          Μαθηματικά ^mathimatika |Maths !2027-05-31 = Συναρτήσεις; Όριο και συνέχεια; Παράγωγοι; Θεωρήματα Rolle και ΘΜΤ; Μονοτονία και ακρότατα; Κυρτότητα και ασύμπτωτες; Ολοκληρώματα; Εμβαδά
          Φυσική ^fysiki physiki |Physics !2027-06-04 = Κρούσεις; Μηχανική στερεού; Ταλαντώσεις; Κύματα; Μαγνητικό πεδίο; Ηλεκτρομαγνητική επαγωγή; Εναλλασσόμενο ρεύμα; Κβαντομηχανική
          Χημεία ^ximeia chimeia |Chemistry !2027-06-02 = Οξειδοαναγωγή; Διαμοριακές δυνάμεις; Θερμοχημεία; Χημική κινητική; Χημική ισορροπία; Οξέα και βάσεις; Ηλεκτρονιακή δομή; Οργανική χημεία
          Βιολογία ^viologia |Biology !2027-05-31 = Μακρομόρια; Κύτταρο; Ένζυμα; DNA και γονιδιακή έκφραση; Μενδελική κληρονομικότητα; Μεταλλάξεις; Βιοτεχνολογία; Γονιδιακή θεραπεία
          Πληροφορική (ΑΕΠΠ) ~ΑΕΠΠ ^pliroforiki aepp |Computer science !2027-06-02 = Ανάλυση προβλήματος; Αλγόριθμοι; Πίνακες; Στοίβα, ουρά και λίστες; Υποπρογράμματα; Αντικειμενοστραφής προγραμματισμός; Εκσφαλμάτωση
          Οικονομία (ΑΟΘ) ~ΑΟΘ ^oikonomia aoth |Economics !2027-06-04 = Βασικές έννοιες; Ζήτηση; Παραγωγή και κόστος; Προσφορά; Προσδιορισμός των τιμών; ΑΕΠ; Πληθωρισμός και ανεργία; Δημόσια οικονομικά`,
          { suffix: ' Γ’', scale: 'twenty', places: ['GR'], words: 'panhellenic panhellenics panelladikes panellinies πανελλαδικές πανελλήνιες greek γελ γ λυκείου',
            packs: [
              ['Ανθρωπιστικών Σπουδών', 'Νεοελληνική Γλώσσα και Λογοτεχνία, Αρχαία Ελληνικά, Ιστορία, Λατινικά'],
              ['Θετικών Σπουδών', 'Νεοελληνική Γλώσσα και Λογοτεχνία, Μαθηματικά, Φυσική, Χημεία'],
              ['Σπουδών Υγείας', 'Νεοελληνική Γλώσσα και Λογοτεχνία, Βιολογία, Φυσική, Χημεία'],
              ['Οικονομίας και Πληροφορικής', 'Νεοελληνική Γλώσσα και Λογοτεχνία, Μαθηματικά, Πληροφορική (ΑΕΠΠ), Οικονομία (ΑΟΘ)'],
            ] }],
        ['Πανελλαδικές, ειδικά μαθήματα', `
          Αγγλικά ^agglika |English !2027-06-14 = Reading; Use of English; Writing
          Γαλλικά ^gallika |French !2027-06-17
          Γερμανικά ^germanika |German !2027-06-18
          Ισπανικά ^ispanika |Spanish !2027-06-23
          Ιταλικά ^italika |Italian !2027-06-24
          Ελεύθερο Σχέδιο ^eleuthero sxedio |Freehand drawing !2027-06-15
          Γραμμικό Σχέδιο ^grammiko sxedio |Technical drawing !2027-06-16
          Μουσική Αντίληψη, Θεωρία και Αρμονία ~Αρμονία ^mousiki |Music theory !2027-06-19
          Μουσική Εκτέλεση και Ερμηνεία ~Μουσική ^mousiki |Music performance !2027-06-22
          Δοκιμασίες ΤΕΦΑΑ ~ΤΕΦΑΑ ^tefaa |Sports science trials !2027-06-14`,
          { suffix: ' (ειδικό)', scale: 'twenty', places: ['GR'], words: 'panhellenic panhellenics panelladikes πανελλαδικές greek special' }],
        ['Πανελλαδικές, ΕΠΑΛ', `
          Νέα Ελληνικά ^ellinika |Modern Greek !2027-05-29 = Κατανόηση κειμένου; Περίληψη; Ερμηνευτικό σχόλιο; Παραγωγή λόγου
          Μαθηματικά (Άλγεβρα) ~Μαθηματικά ^algebra |Maths !2027-06-01 = Στατιστική; Όρια; Παράγωγοι; Ακρότατα
          Ανατομία-Φυσιολογία ΙΙ ~Ανατομία ^anatomia |Anatomy and physiology !2027-06-03
          Αρχές Οικονομικής Θεωρίας ~ΑΟΘ ^aoth |Economic theory !2027-06-03
          Δίκτυα Υπολογιστών ~Δίκτυα ^diktya |Computer networks !2027-06-03
          Αρχές Βιολογικής Γεωργίας ~Βιολ. Γεωργία |Organic farming !2027-06-03
          Ηλεκτροτεχνία 2 ^ilektrotexnia |Electrical engineering !2027-06-05
          Αρχιτεκτονικό Σχέδιο |Architectural drawing !2027-06-05
          Προγραμματισμός Υπολογιστών ~Προγραμματ. ^programmatismos |Programming !2027-06-05
          Ιστορία Σύγχρονης Τέχνης ~Ιστ. Τέχνης |Modern art history !2027-06-05
          Υγιεινή ^ygieini |Hygiene !2027-06-07
          Ναυτικό Δίκαιο |Maritime law !2027-06-07
          Αρχές Οργάνωσης και Διοίκησης ~ΑΟΔ ^aod |Management !2027-06-07
          Στοιχεία Μηχανών |Machine elements !2027-06-07
          Ηλεκτρικές Μηχανές |Electric machines !2027-06-09
          Σύγχρονες Γεωργικές Επιχειρήσεις ~Γεωργ. Επιχ. |Farm businesses !2027-06-09
          Ναυσιπλοΐα ΙΙ ^nafsiploia |Navigation !2027-06-09
          Ναυτικές Μηχανές |Marine engines !2027-06-09
          Τεχνολογία Υλικών |Materials technology !2027-06-11
          Οικοδομική |Building construction !2027-06-11
          Μηχανές Εσωτερικής Καύσης ΙΙ ~ΜΕΚ ΙΙ ^mek |Combustion engines !2027-06-11
          Ψηφιακά Συστήματα ^psifiaka |Digital systems !2027-06-11
          Στοιχεία Ψύξης-Κλιματισμού ~Ψύξη |Cooling and air conditioning !2027-06-12
          Κινητήρες Αεροσκαφών |Aircraft engines !2027-06-12
          Στοιχεία Σχεδιασμού Κεντρικών Θερμάνσεων ~Κεντρ. Θερμ. |Central heating design !2027-06-12`,
          { suffix: ' (ΕΠΑΛ)', scale: 'twenty', places: ['GR'], words: 'panhellenic panhellenics panelladikes πανελλαδικές greek epal vocational' }],
        ['Παγκύπριες', `
          Νέα Ελληνικά |Modern Greek
          Μαθηματικά |Maths
          Φυσική |Physics
          Χημεία |Chemistry
          Βιολογία |Biology
          Ιστορία |History
          Αρχαία Ελληνικά ~Αρχαία |Ancient Greek
          Λατινικά |Latin
          Οικονομικά |Economics
          Πληροφορική |Computer science
          Λογιστική |Accounting
          Αγγλικά |English`,
          { suffix: ' (Παγκύπριες)', scale: 'twenty', places: ['CY'], words: 'pancyprian pagkypries παγκύπριες cyprus greek' }],
        ['UK and Ireland', `
          11+ ^eleven plus grammar school $GB = English; Maths; Verbal reasoning; Non-verbal reasoning
          Scottish National 5 ~National 5 ^nat 5 $GB
          Scottish Higher ~Higher $GB
          Scottish Advanced Higher ~Adv Higher $GB
          Leaving Cert ^irish ireland @Ordinary,Higher $IE
          Junior Cycle ^irish ireland junior cert $IE
          UCAT ^medicine $GB,IE,AU,NZ = Verbal reasoning; Decision making; Quantitative reasoning; Situational judgement
          LNAT ^law $GB = Multiple choice; Essay
          TMUA ^maths cambridge $GB
          ESAT ^engineering science cambridge imperial $GB
          STEP ^maths cambridge @2,3 $GB`],
        ['Europe', `
          French Baccalauréat ~Bac ^baccalaureat france $FR %twenty = Français; Philosophie; Spécialité 1; Spécialité 2; Grand oral
          Brevet ^france dnb $FR
          Abitur ^germany $DE
          Austrian Matura ~Matura ^austria $AT
          Swiss Matura ~Matura ^switzerland $CH
          Esame di Maturità ~Maturità ^italy maturita $IT = Prima prova; Seconda prova; Colloquio
          PAU (Selectividad) ~PAU ^spain selectividad ebau evau $ES %ten
          Exames Nacionais ^portugal $PT %twenty
          Dutch eindexamen ~Eindexamen ^netherlands @vmbo,havo,vwo $NL %ten
          Polish Matura ~Matura ^poland @Basic,Extended $PL
          Romanian Bacalaureat ~Bacalaureat ^romania $RO %ten
          Ukrainian NMT ~NMT ^ukraine $UA
          European Baccalaureate ~EB ^european school
          LGS ^turkey $TR
          YKS ^turkey @TYT,AYT $TR`],
        ['India and South Asia', `
          JEE Main ^iit engineering $IN = Physics; Chemistry; Mathematics
          JEE Advanced ^iit engineering $IN = Physics; Chemistry; Mathematics
          NEET UG ~NEET ^medical $IN = Physics; Chemistry; Biology
          CUET ^india $IN
          CBSE Board exams ~CBSE ^india @Class 10,Class 12 $IN
          ICSE ^india class 10 $IN
          ISC ^india class 12 $IN
          CAT ^mba india iim $IN
          GATE ^india engineering $IN
          UPSC Civil Services ~UPSC ^ias india $IN
          SSC ^bangladesh $BD
          HSC (Bangladesh) ~HSC $BD
          MDCAT ^pakistan medical $PK
          ECAT ^pakistan engineering $PK
          Matric and FSc ~Matric ^pakistan intermediate $PK`],
        ['East and Southeast Asia', `
          Gaokao ^china $CN
          Zhongkao ^china $CN
          HKDSE ~DSE ^hong kong $HK
          GSAT (Taiwan) ~GSAT $TW
          CSAT (Suneung) ~Suneung ^korea $KR
          Common Test (Japan) ~Common Test ^kyotsu $JP
          EJU ^japan $JP
          PSLE ^singapore $SG
          Singapore O-Level ~O-Level $SG
          Singapore A-Level ~A-Level $SG
          SPM ^malaysia $MY
          STPM ^malaysia $MY
          UTBK-SNBT ~UTBK ^indonesia $ID
          THPT exam ~THPT ^vietnam $VN %ten
          UPCAT ^philippines $PH
          TGAT/TPAT ~TGAT ^thailand $TH`],
        ['Latin America and Caribbean', `
          ENEM ^brazil $BR = Linguagens; Ciências humanas; Ciências da natureza; Matemática; Redação
          Vestibular ^brazil fuvest $BR
          PAES ^chile $CL
          Saber 11 ^colombia icfes $CO
          EXANI-II ^mexico ceneval $MX
          CSEC ^caribbean cxc $JM,TT,BB,GY
          CAPE ^caribbean cxc $JM,TT,BB,GY`],
        ['Africa and Middle East', `
          WASSCE ^waec nigeria ghana west africa $NG,GH
          JAMB UTME ~JAMB ^nigeria $NG
          NECO ^nigeria $NG
          KCSE ^kenya $KE
          NSC Matric ~Matric ^south africa $ZA
          Thanaweya Amma ^egypt $EG %percent
          Tawjihi ^jordan palestine $JO
          Bagrut ^israel $IL
          Israeli Psychometric ~Psychometric ^pet israel $IL
          Qudurat ^saudi gat $SA
          Tahsili ^saudi $SA`],
        ['Australia, New Zealand, Canada', `
          HSC (Australia) ~HSC ^nsw atar $AU
          VCE ^victoria atar $AU
          QCE ^queensland atar $AU
          WACE ^western australia atar $AU
          SACE ^south australia atar $AU
          NCEA ^new zealand @Level 1,Level 2,Level 3 $NZ
          NAPLAN ^australia $AU
          Alberta diploma exams ~Diploma exams ^canada $CA
          OSSLT ^ontario canada literacy $CA`],
        ['Leaving Cert subjects', `
          Maths ^math = Paper 1: algebra and calculus; Paper 2: geometry, trigonometry and statistics
          English = Paper 1: language; Single text; Comparative study; Poetry
          Irish ^gaeilge = Oral; Listening; Composition; Prose and poetry
          Biology
          Chemistry
          Physics
          Agricultural science ~Ag science
          Business
          Accounting
          Economics
          Geography
          History
          Home economics ~Home ec
          French
          German
          Spanish
          Art
          Music
          Physical education ~PE
          Computer science ~CS`,
          { prefix: 'Leaving Cert ', levels: ['Ordinary', 'Higher'], places: ['IE'], words: 'irish ireland' }],
        ['Scottish Highers', `
          English
          Mathematics ~Maths
          Applications of mathematics ~Apps of maths
          Biology
          Chemistry
          Physics
          Human biology
          Computing science ~Computing
          History
          Geography
          Modern studies
          Business management ~Business
          French
          Spanish
          German
          Gàidhlig ^gaelic
          Art and design ~Art
          Music
          Drama
          Physical education ~PE`,
          { prefix: '', levels: ['Nat 5', 'Higher', 'Adv Higher'], places: ['GB'], words: 'scottish scotland sqa' }],
        ['Bac, spécialités et épreuves', `
          Français
          Philosophie ^philo
          Grand oral
          Mathématiques ~Maths ^maths
          Physique-chimie
          SVT ^biologie
          NSI ^informatique numérique
          SES ^économie sociales
          Histoire-géographie, géopolitique et sciences politiques ~HGGSP ^hggsp
          Humanités, littérature et philosophie ~HLP ^hlp
          Langues, littératures et cultures étrangères ~LLCER ^llcer anglais
          Sciences de l’ingénieur ~SI
          Arts`,
          { prefix: 'Bac ', scale: 'twenty', places: ['FR'], words: 'baccalauréat france terminale' }],
        ['Abitur-Fächer', `
          Deutsch
          Mathematik ~Mathe
          Englisch
          Biologie ~Bio
          Chemie
          Physik
          Geschichte
          Geographie ^erdkunde
          Politik und Wirtschaft ~PoWi ^sozialkunde
          Wirtschaft
          Französisch
          Spanisch
          Latein
          Informatik
          Philosophie
          Religion ^ethik
          Kunst
          Musik
          Sport`,
          { prefix: 'Abitur ', levels: ['GK', 'LK'], scale: 'fifteen', places: ['DE'], words: 'germany leistungskurs grundkurs' }],
        ['PAU, asignaturas', `
          Lengua Castellana y Literatura ~Lengua
          Historia de España ~Historia
          Historia de la Filosofía ~Filosofía
          Inglés
          Matemáticas II ~Mates II
          Matemáticas aplicadas a las CCSS ~Mates CCSS
          Física
          Química
          Biología
          Geografía
          Economía ^empresa
          Latín
          Griego
          Dibujo Técnico ~Dibujo
          Historia del Arte ~Arte`,
          { prefix: '', suffix: ' (PAU)', scale: 'ten', places: ['ES'], words: 'spain selectividad ebau evau' }],
        ['CBSE and ISC, Class 12', `
          Physics = Electrostatics; Current electricity; Magnetism; Electromagnetic induction; Optics; Dual nature of matter; Atoms and nuclei; Semiconductors
          Chemistry = Solutions; Electrochemistry; Chemical kinetics; d- and f-block elements; Coordination compounds; Haloalkanes and haloarenes; Alcohols, phenols and ethers; Aldehydes and ketones; Amines; Biomolecules
          Mathematics ~Maths = Relations and functions; Matrices and determinants; Continuity and differentiability; Applications of derivatives; Integrals; Differential equations; Vectors and 3D geometry; Linear programming; Probability
          Biology = Reproduction; Genetics and evolution; Human welfare; Biotechnology; Ecology
          English
          Hindi
          Accountancy ~Accounts
          Business studies ~Business
          Economics
          Computer science ~CS
          History
          Geography
          Political science ~Pol Sci
          Psychology
          Physical education ~PE`,
          { prefix: 'Class 12 ', places: ['IN'], words: 'cbse isc india board' }],
        ['HKDSE subjects', `
          Chinese Language
          English Language
          Mathematics ~Maths
          Mathematics M1 ~Maths M1
          Mathematics M2 ~Maths M2
          Citizenship and Social Development ~CSD
          Biology
          Chemistry
          Physics
          Economics
          Geography
          History
          Chinese History
          BAFS ^business accounting
          ICT`,
          { prefix: 'DSE ', places: ['HK'], words: 'hkdse hong kong' }],
        ['WASSCE, NECO and UTME subjects', `
          English Language
          Mathematics ~Maths
          Further Mathematics ~Further Maths
          Biology
          Chemistry
          Physics
          Agricultural Science ~Agric
          Economics
          Government
          Literature in English ~Literature
          Geography
          Civic Education ~Civic
          Commerce
          Financial Accounting ~Accounting
          Christian Religious Studies ~CRS
          Islamic Studies`,
          { prefix: 'WASSCE ', places: ['NG', 'GH'], words: 'waec neco jamb utme nigeria ghana' }],
        ['CSEC subjects', `
          Mathematics ~Maths
          English A ^language
          English B ^literature
          Biology
          Chemistry
          Physics
          Human and Social Biology ~HSB
          Caribbean History
          Geography
          Social Studies
          Principles of Business ~POB
          Principles of Accounts ~POA
          Information Technology ~IT
          Spanish
          French`,
          { prefix: 'CSEC ', places: ['JM', 'TT', 'BB', 'GY'], words: 'cxc caribbean' }],
        ['HSC and VCE subjects', `
          English Advanced
          English Standard
          Mathematics Advanced ~Maths Adv
          Mathematics Extension 1 ~Maths Ext 1
          Mathematics Extension 2 ~Maths Ext 2
          Mathematical Methods ~Methods ^vce
          Specialist Mathematics ~Specialist ^vce
          General Mathematics ~General Maths ^standard
          Biology
          Chemistry
          Physics
          Psychology ^vce
          Modern History
          Ancient History
          Geography
          Economics
          Business Studies ~Business ^management
          Legal Studies ~Legal
          PDHPE ^pe physical education`,
          { prefix: 'Year 12 ', places: ['AU'], words: 'hsc vce atar australia' }],
      ] },

    { id: 'pro', name: 'Grad and pro exams', hint: 'GRE, MCAT, LSAT, CFA', exam: true, scale: 'percent',
      icon: ['..###..', '..#.#..', '#######', '#######', '###.###', '#######', '#######'],
      groups: [
        ['Graduate school', `
          GRE %gre = Verbal reasoning; Quantitative reasoning; Analytical writing
          GRE Subject Test ~GRE Subject
          GMAT %gmat = Quantitative reasoning; Verbal reasoning; Data insights
          Executive Assessment ~EA
          LSAT %lsat = Logical reasoning; Reading comprehension; Argumentative writing
          MCAT %mcat = Chemical and physical foundations; Critical analysis and reasoning (CARS); Biological and biochemical foundations; Psychological and social foundations
          DAT ^dental = Natural sciences; Perceptual ability; Reading comprehension; Quantitative reasoning
          OAT ^optometry = Natural sciences; Reading comprehension; Physics; Quantitative reasoning
          GAMSAT ^medicine australia`],
        ['Medicine and health', `
          USMLE @Step 1,Step 2 CK,Step 3
          COMLEX-USA ~COMLEX @Level 1,Level 2,Level 3
          PLAB ^uk doctor
          NCLEX-RN ~NCLEX ^nursing
          NCLEX-PN ~NCLEX ^nursing
          NAPLEX ^pharmacy
          PANCE ^physician assistant
          EMT exam (NREMT) ~NREMT ^paramedic`],
        ['Law', `
          Bar exam ~Bar ^ube nextgen = Multiple choice; Essays; Performance tests
          MPRE ^ethics
          SQE ^solicitor uk @1,2`],
        ['Finance and accounting', `
          CFA @Level I,Level II,Level III = Ethics; Quantitative methods; Economics; Financial statement analysis; Corporate issuers; Equity; Fixed income; Derivatives; Alternative investments; Portfolio management
          CPA = Auditing and attestation (AUD); Financial accounting and reporting (FAR); Taxation and regulation (REG); Your discipline section
          ACCA
          CMA ^management accountant
          FRM ^risk @Part I,Part II
          CFP ^financial planner
          SIE ^finra securities
          Series 7 ^finra
          Actuarial Exam P ~Exam P ^soa probability
          Actuarial Exam FM ~Exam FM ^soa`],
        ['Tech and project work', `
          AWS certification ~AWS ^amazon cloud
          Azure certification ~Azure ^microsoft cloud
          Google Cloud certification ~Google Cloud ^gcp
          CompTIA A+ ~A+
          CompTIA Network+ ~Network+
          CompTIA Security+ ~Security+
          CCNA ^cisco networking
          CISSP ^security
          PMP ^project management
          CAPM ^project management
          Scrum Master ^csm psm agile`],
        ['Engineering, teaching, licences', `
          FE exam ~FE ^fundamentals of engineering
          PE exam ~PE ^professional engineer
          ARE ^architect
          Praxis ^teacher
          Real estate licence ~Real estate ^license
          Driving theory test ~Driving theory ^permit licence license
          Private pilot written test ~Pilot ^faa
          US citizenship test ~Citizenship ^naturalization
          Life in the UK test ~Life in the UK ^citizenship`],
      ] },

    { id: 'me', name: 'Just for me', hint: 'Skills, hobbies, anything', scale: 'percent',
      icon: ['.......', '.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
      groups: [
        ['Everyday', `
          Reading
          Writing
          Homework
          Personal project ~Project
          Job applications ~Jobs
          Research
          Journaling
          Memory and revision ~Revision`],
        ['Tech', `
          Coding ^programming
          Python
          Web development ~Web dev ^javascript html
          App development ~App dev ^swift
          Data analysis ~Data ^excel sql
          AI and machine learning ~AI
          Game development ~Game dev`],
        ['Creative', `
          Drawing
          Design ^figma
          Photography
          Video editing
          Creative writing
          Music production
          Piano
          Guitar
          Violin
          Singing`],
        ['A new language', `
          Learn {} ~{}`],
        ['Life and work', `
          Public speaking
          Personal finance ^money investing
          Marketing
          Starting a business ~Business ^startup entrepreneurship
          Typing
          Chess
          Cooking
          Fitness ^gym running
          Meditation`],
      ] },
  ];

  /* ---------------------------------------------------------------- countries: the languages spoken there, and how school is graded */
  const COUNTRIES = 'AF AL DZ AD AO AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BO BA BW BR BN BG BF KH CM CA CL CN CO CR HR CU CY CZ DK DO EC EG SV EE ET FJ FI FR GA GE DE GH GR GT GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KR KW KG LA LV LB LY LI LT LU MO MG MW MY MV ML MT MU MX MD MC MN ME MA MZ MM NA NP NL NZ NI NG MK NO OM PK PS PA PG PY PE PH PL PT QA RO RU RW SA SN RS SG SK SI ZA ES LK SD SE CH SY TW TJ TZ TH TT TN TR TM UG UA AE GB US UY UZ VE VN YE ZM ZW'.split(' ');
  const SPOKEN = {
    English: 'US GB IE AU NZ CA JM TT BB GY BS BZ GH NG KE UG ZM ZW BW NA ZA MT SG', Greek: 'GR CY', Spanish: 'ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY', French: 'FR BE LU MC SN CM GA ML BF BJ HT MG RW CH CA',
    German: 'DE AT CH LI LU', Italian: 'IT CH', Portuguese: 'PT BR AO MZ', Dutch: 'NL BE', Arabic: 'EG SA AE QA KW BH OM JO LB SY IQ YE PS SD LY MA DZ TN', Mandarin: 'CN TW SG MY', Cantonese: 'HK MO', Japanese: 'JP', Korean: 'KR',
    Russian: 'RU BY KZ KG', Turkish: 'TR CY', Albanian: 'AL', Bengali: 'BD', Bulgarian: 'BG', Catalan: 'AD', Croatian: 'HR BA', Czech: 'CZ', Danish: 'DK', Estonian: 'EE', Finnish: 'FI', Hebrew: 'IL', Hindi: 'IN', Hungarian: 'HU', Icelandic: 'IS',
    Indonesian: 'ID', Irish: 'IE', Latvian: 'LV', Lithuanian: 'LT', Macedonian: 'MK', Malay: 'MY BN', Norwegian: 'NO', Persian: 'IR AF TJ', Polish: 'PL', Romanian: 'RO MD', Serbian: 'RS ME BA', Slovak: 'SK', Slovene: 'SI', Swahili: 'KE TZ',
    Swedish: 'SE FI', Tamil: 'LK SG', Thai: 'TH', Ukrainian: 'UA', Urdu: 'PK', Vietnamese: 'VN' };
  const SCHOOL = { letter: 'US CA PH', twenty: 'GR CY FR BE LU MC PT PE VE DZ MA TN SN CM ML BF BJ GA MG LB', ten: 'IT ES NL RO MD AL LV LT AR UY BR MX VN' };
  const spokenIn = (code) => Object.keys(SPOKEN).filter((language) => code && SPOKEN[language].includes(code));
  const schoolScale = (code) => Object.keys(SCHOOL).find((scale) => code && SCHOOL[scale].includes(code)) ?? 'percent';
  // what most people there are after comes first; the rest keep their order
  const FIRST = { GR: ['gr', 'national', 'ib', 'lang'], CY: ['gr', 'national', 'alevel', 'ib'], US: ['school', 'us', 'ap', 'ib'], CA: ['school', 'ib', 'ap', 'us'], GB: ['gcse', 'alevel', 'uni', 'ib'], IE: ['national', 'school', 'uni', 'ib'], IN: ['national', 'school', 'ib', 'us'] };
  const hasExams = (code) => PATHS.find(({ id }) => id === 'national').groups.some((group) => group.items.some((item) => item.places.includes(code)));
  function pathsFor(code) {
    const first = FIRST[code] ?? (code && hasExams(code) ? ['ib', 'national', 'school', 'lang'] : []);
    // Greek school stands in for the plain school tile at home; anywhere else you can still search for it
    const greek = ['GR', 'CY'].includes(code), rest = PATHS.filter(({ id }) => !first.includes(id) && id !== (greek ? 'school' : 'gr'));
    return [...first.map((id) => PATHS.find((path) => path.id === id)), ...rest];
  }

  /* ---------------------------------------------------------------- reading the lines */
  function parse(line, path, group) {
    const [head, topics] = line.split(/\s=\s(.*)/);
    const mark = (sign) => head.match(new RegExp(`\\s\\${sign}(.+?)(?=\\s[~^@|%!$]|$)`))?.[1].trim();
    const name = head.split(/\s[~^@|%!$]/)[0].trim(), levels = mark('@') ?? group.levels ?? path.levels;
    const short = mark('~'), prefix = group.prefix ?? path.prefix ?? '', suffix = group.suffix ?? '';
    // a long title is saved by its short name, so the level still shows in the dashboard's narrow lists
    return { path, name: prefix + (short && name.length > 18 ? short : name) + suffix, title: prefix + name + suffix, label: name, short: short ?? name, note: mark('|') ?? '', words: `${mark('^') ?? ''} ${group.words ?? ''}`, exam: Boolean(path.exam),
      scale: mark('%') ?? group.scale ?? path.scale, dates: mark('!')?.split(',') ?? [], places: mark('$')?.split(',') ?? group.places ?? path.places ?? [],
      levels: levels === '-' || !levels ? [] : typeof levels === 'string' ? levels.split(',').map((level) => level.trim()) : levels,
      topics: topics?.split(/;\s*/) ?? [] };
  }
  // your own strongest language is "Chinese" to the IB, and the one you learn is "Mandarin"
  const calls = (line, language) => (line.includes('{} A: ') ? (language === 'Cantonese' ? null : language === 'Mandarin' ? 'Chinese' : language) : language);
  for (const path of PATHS) {
    path.groups = path.groups.map(([name, lines, options = {}]) => {
      const all = lines.trim().split('\n').map((line) => line.trim()), every = all.filter((line) => line.includes('{}'));
      const items = [
        ...(every.length ? LANGUAGES.flatMap((language) => every.map((line) => [line, calls(line, language), language]).filter(([, called]) => called)
          .map(([line, called, language]) => { const item = parse(line.replaceAll('{}', called), path, options); return { ...item, language, words: `${item.words} ${language} ${NATIVE[language]}` }; })) : []),
        ...all.filter((line) => !line.includes('{}')).map((line) => parse(line, path, options)),
      ];
      for (const item of items) item.group = name;
      return { name, items, perLanguage: every.length, packs: packsOf(options.packs, items), places: options.places ?? [] };
    });
    path.packs = packsOf(path.packs, path.groups.flatMap((group) => group.items));
  }
  function packsOf(packs = [], items) {
    return packs.map(([name, list]) => ({ name, items: list.split(', ').map((label) => items.find((item) => item.label === label)) }));
  }

  // what gets saved for an item at a level: "Biology HL", or plain "Biology" at the regular one
  const nameAt = (item, level) => (!level || level === 'Regular' ? item.name : `${item.name} ${level}`);
  const scaleAt = (item, country) => (item.scale === 'school' ? schoolScale(country) : item.scale ?? 'percent');
  const subjectAt = (item, level, country) => ({
    name: nameAt(item, level), short: item.short, scale: scaleAt(item, country), track: item.path.id,
    topics: item.topics.flatMap((topic) => {
      const [, text, only] = topic.match(/^(.*?)(?:\s\[(.+)\])?$/);
      return only && only !== level ? [] : [[text]];
    }),
  });

  const plain = (text) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ');
  const all = PATHS.flatMap((path) => path.groups.flatMap((group) => group.items));
  const named = new Map();
  const courses = new Map();
  for (const item of all) for (const level of item.levels.length ? item.levels : ['']) {
    const key = nameAt(item, level).toLowerCase();
    const course = { item, level };
    if (!named.has(key)) named.set(key, course);
    for (const alias of new Set([plain(key), plain(nameAt({ name: item.title }, level))])) {
      if (!courses.has(alias)) courses.set(alias, []);
      courses.get(alias).push(course);
    }
  }
  // the full title finds it too
  for (const { item, level } of [...named.values()]) {
    const key = nameAt({ name: item.title }, level).toLowerCase();
    if (!named.has(key)) named.set(key, { item, level });
  }

  const split = (text) => plain(text).split(/[^\p{L}\p{N}+&]+/u).filter(Boolean);
  const region = new Intl.DisplayNames('en', { type: 'region' });
  const index = all.map((item) => ({ item, title: plain(item.title), label: plain(item.label), note: plain(item.note),
    words: split(`${item.title} ${item.short} ${item.note} ${item.words} ${item.path.name} ${item.path.hint} ${item.path.words ?? ''} ${item.levels.join(' ')} ${item.places.map((code) => region.of(code)).join(' ')}`) }));
  /* Every word typed has to start a word of the item. Names that begin with it come first, then the paths you chose
     and the country you're in. */
  function search(text, chosen = [], country = '', limit = 12) {
    const typed = split(text), start = plain(text).trim();
    if (!typed.length) return [];
    const rank = ({ item, title, label, note }) => ([title, label, note].includes(start) ? 0 : title.startsWith(start) || label.startsWith(start) || note.startsWith(start) ? 4 : split(item.title).some((word) => word.startsWith(typed[0])) ? 8 : 12)
      + (chosen.includes(item.path.id) ? 0 : 2) + (!item.places.length || item.places.includes(country) ? 0 : 1);
    const hits = index.filter(({ words }) => typed.every((t) => words.some((word) => word.startsWith(t)))).map((entry) => [rank(entry), entry.item]).sort((a, b) => a[0] - b[0]);
    return hits.slice(0, limit).map(([, item]) => item);
  }

  const countries = COUNTRIES.map((code) => ({ code, name: region.of(code) })).sort((a, b) => a.name.localeCompare(b.name));
  globalThis.SevenCatalog = { paths: PATHS, pathsFor, countries, spokenIn, nameAt, subjectAt, scaleAt, search, find: (name) => named.get(name.toLowerCase()),
    courses: (name) => courses.get(plain(name).trim()) ?? [],
    names: () => [...new Set([...named.values()].map(({ item, level }) => nameAt(item, level)))] };
})();
