export interface CurriculumLessonTemplate {
  id: string;
  titleEn: string;
  titleAr: string;
  type: 'VIDEO' | 'TEXT' | 'CODING' | 'PROJECT';
  durationMin: number;
  durationSeconds: number;
  isFreePreview?: boolean;
}

export interface CurriculumSectionTemplate {
  id: string;
  term: 1 | 2;
  branchEn: string;
  branchAr: string;
  titleEn: string;
  titleAr: string;
  lessons: CurriculumLessonTemplate[];
}

interface BranchBlueprint {
  term: 1 | 2;
  branchEn: string;
  branchAr: string;
  lessons: Array<{
    en: string;
    ar: string;
    type?: 'VIDEO' | 'TEXT' | 'CODING' | 'PROJECT';
    durationMin?: number;
  }>;
}

const SUBJECT_BLUEPRINTS: Record<string, BranchBlueprint[]> = {
  arabic: [
    {
      term: 1,
      branchEn: 'Reading (القراءة)',
      branchAr: 'القراءة',
      lessons: [
        { en: 'Lesson 1: Reading Comprehension & Vocabulary', ar: 'الدرس الأول: نص القراءة والمفردات', type: 'VIDEO', durationMin: 18 },
        { en: 'Lesson 2: Main Ideas & Extracted Values', ar: 'الدرس الثاني: الأفكار الرئيسية والقيم المستفادة', type: 'VIDEO', durationMin: 16 },
        { en: 'Lesson 3: Reading Practice & Questions', ar: 'الدرس الثالث: تدريبات الفهم والاستيعاب', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: 'Texts & Literature (النصوص)',
      branchAr: 'النصوص والأدب',
      lessons: [
        { en: 'Text 1: Poetic Text & Aesthetic Imagery', ar: 'النص الأول: شرح الأبيات والصور الجمالية', type: 'VIDEO', durationMin: 22 },
        { en: 'Text 2: Prose Text & Literary Analysis', ar: 'النص الثاني: النثر الأدبي والأفكار والعاطفة', type: 'VIDEO', durationMin: 20 },
        { en: 'Text 3: Literary Texts Applications', ar: 'النص الثالث: تطبيقات وأسئلة النصوص', type: 'TEXT', durationMin: 18 },
      ],
    },
    {
      term: 1,
      branchEn: 'Grammar (النحو)',
      branchAr: 'النحو',
      lessons: [
        { en: 'Lesson 1: Nominal & Verbal Sentences', ar: 'الدرس الأول: الجملة الاسمية والفعلية', type: 'VIDEO', durationMin: 24 },
        { en: 'Lesson 2: Parsing & Grammatical Cases', ar: 'الدرس الثاني: الإعراب وعلاماته الأساسية', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 3: Grammar Exercises & Parsing Lab', ar: 'الدرس الثالث: تطبيقات وإعراب شامل', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: 'Story & Writing (القصة والتعبير)',
      branchAr: 'القصة والتعبير والإملاء',
      lessons: [
        { en: 'Chapter 1: Story Characters & Events', ar: 'الفصل الأول: أحداث القصة والشخصيات', type: 'VIDEO', durationMin: 18 },
        { en: 'Chapter 2: Creative & Functional Writing', ar: 'الفصل الثاني: التعبير الوظيفي والإبداعي', type: 'VIDEO', durationMin: 16 },
        { en: 'Lesson 3: Spelling & Punctuation Rules', ar: 'الدرس الثالث: قواعد الإملاء والهمزات', type: 'TEXT', durationMin: 15 },
      ],
    },
    {
      term: 2,
      branchEn: 'Reading & Listening (القراءة والاستماع)',
      branchAr: 'القراءة والاستماع',
      lessons: [
        { en: 'Lesson 1: Term 2 Reading Passage', ar: 'الدرس الأول: نص القراءة المتحررة', type: 'VIDEO', durationMin: 18 },
        { en: 'Lesson 2: Listening & Speaking Skills', ar: 'الدرس الثاني: مهارات الاستماع والتحدث', type: 'VIDEO', durationMin: 16 },
      ],
    },
    {
      term: 2,
      branchEn: 'Texts & Literature (النصوص)',
      branchAr: 'النصوص والأدب - الترم الثاني',
      lessons: [
        { en: 'Text 1: Term 2 Poetry & Imagery', ar: 'النص الأول: شرح النص الشعري ومواطن الجمال', type: 'VIDEO', durationMin: 20 },
        { en: 'Text 2: Term 2 Literary Prose', ar: 'النص الثاني: النص النثري والتحليل الأدبي', type: 'VIDEO', durationMin: 19 },
        { en: 'Text 3: Term 2 Texts Revision', ar: 'النص الثالث: مراجعة وتدريبات النصوص', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 2,
      branchEn: 'Grammar & Morphology (النحو والصرف)',
      branchAr: 'النحو والصرف',
      lessons: [
        { en: 'Lesson 1: Word Structure & Derivatives', ar: 'الدرس الأول: بنية الكلمة والمشتقات', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 2: Morphological Scale & Verbs', ar: 'الدرس الثاني: الميزان الصرفي والأفعال', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 3: Comprehensive Grammar Revision', ar: 'الدرس الثالث: مراجعة النحو والصرف الشاملة', type: 'TEXT', durationMin: 24 },
      ],
    },
    {
      term: 2,
      branchEn: 'Story & Final Exam Revision',
      branchAr: 'القصة والمراجعة النهائية',
      lessons: [
        { en: 'Chapter 3: Story Continuation & Analysis', ar: 'الفصل الثالث: تحليل أحداث القصة', type: 'VIDEO', durationMin: 18 },
        { en: 'Final Revision: Full Arabic Exam Models', ar: 'المراجعة النهائية: نماذج امتحانات شاملة', type: 'TEXT', durationMin: 25 },
      ],
    },
  ],
  english: [
    {
      term: 1,
      branchEn: 'Vocabulary & Reading',
      branchAr: 'المفردات والقراءة',
      lessons: [
        { en: 'Unit 1: Key Vocabulary & Reading Passage', ar: 'الوحدة الأولى: المفردات الأساسية ونص القراءة', type: 'VIDEO', durationMin: 18 },
        { en: 'Unit 2: Word Families & Context Clues', ar: 'الوحدة الثانية: اشتقاق الكلمات والفهم من السياق', type: 'VIDEO', durationMin: 18 },
        { en: 'Unit 3: Reading Comprehension Practice', ar: 'الوحدة الثالثة: تدريبات القراءة والاستيعاب', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: 'Grammar & Structure',
      branchAr: 'القواعد والتراكيب',
      lessons: [
        { en: 'Lesson 1: Core Tenses & Sentence Structure', ar: 'الدرس الأول: الأزمنة الأساسية وبناء الجملة', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 2: Modals, Clauses & Connectors', ar: 'الدرس الثاني: الأفعال الناقصة والروابط', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 3: Grammar Drills & Error Correction', ar: 'الدرس الثالث: تدريبات القواعد وتصحيح الأخطاء', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: 'Writing, Listening & Speaking',
      branchAr: 'الكتابة والاستماع والتحدث',
      lessons: [
        { en: 'Lesson 1: Paragraph & Essay Writing', ar: 'الدرس الأول: كتابة الفقرة والمقال', type: 'VIDEO', durationMin: 16 },
        { en: 'Lesson 2: Dialogue & Listening Practice', ar: 'الدرس الثاني: مهارات المحادثة والاستماع', type: 'TEXT', durationMin: 18 },
      ],
    },
    {
      term: 2,
      branchEn: 'Vocabulary & Reading (Term 2)',
      branchAr: 'المفردات والقراءة - الترم الثاني',
      lessons: [
        { en: 'Unit 4: Term 2 Core Vocabulary', ar: 'الوحدة الرابعة: مفردات الترم الثاني الأساسية', type: 'VIDEO', durationMin: 18 },
        { en: 'Unit 5: Academic Reading & Inference', ar: 'الوحدة الخامسة: القراءة والاستنتاج', type: 'VIDEO', durationMin: 18 },
      ],
    },
    {
      term: 2,
      branchEn: 'Grammar & Final Revision',
      branchAr: 'القواعد والمراجعة النهائية',
      lessons: [
        { en: 'Lesson 1: Advanced Grammar Structures', ar: 'الدرس الأول: التراكيب اللغوية المتقدمة', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 2: Translation & Writing Practice', ar: 'الدرس الثاني: تدريبات الترجمة والكتابة', type: 'TEXT', durationMin: 20 },
        { en: 'Final Revision: Term 2 Exam Models', ar: 'المراجعة النهائية: نماذج امتحانات الترم الثاني', type: 'TEXT', durationMin: 25 },
      ],
    },
  ],
  mathematics: [
    {
      term: 1,
      branchEn: 'Algebra (الجبر)',
      branchAr: 'الجبر',
      lessons: [
        { en: 'Lesson 1: Algebraic Expressions & Equations', ar: 'الدرس الأول: المقادير الجبرية والمعادلات', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 2: Functions, Ratios & Proportions', ar: 'الدرس الثاني: الدوال والنسبة والتناسب', type: 'VIDEO', durationMin: 24 },
        { en: 'Lesson 3: Algebra Problem Solving', ar: 'الدرس الثالث: مسائل وتدريبات الجبر', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: 'Geometry (الهندسة)',
      branchAr: 'الهندسة',
      lessons: [
        { en: 'Lesson 1: Angles, Triangles & Proofs', ar: 'الدرس الأول: الزوايا والمثلثات والبرهان', type: 'VIDEO', durationMin: 24 },
        { en: 'Lesson 2: Congruence & Similarity Theorems', ar: 'الدرس الثاني: نظريات التطابق والتشابه', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 3: Geometry Proofs Workshop', ar: 'الدرس الثالث: ورشة حل مسائل البرهان الهندسي', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: 'Statistics & Trigonometry',
      branchAr: 'الإحصاء وحساب المثلثات',
      lessons: [
        { en: 'Lesson 1: Data Representation & Dispersion', ar: 'الدرس الأول: تمثيل البيانات ومقاييس التشتت', type: 'VIDEO', durationMin: 18 },
        { en: 'Lesson 2: Trigonometric Ratios & Applications', ar: 'الدرس الثاني: النسب المثلثية وتطبيقاتها', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 2,
      branchEn: 'Algebra & Calculus (Term 2)',
      branchAr: 'الجبر والتفاضل - الترم الثاني',
      lessons: [
        { en: 'Lesson 1: Term 2 Equations & Inequalities', ar: 'الدرس الأول: المعادلات والمتباينات', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 2: Rates of Change & Differentiation', ar: 'الدرس الثاني: معدلات التغير والتفاضل', type: 'VIDEO', durationMin: 24 },
      ],
    },
    {
      term: 2,
      branchEn: 'Geometry & Final Revision',
      branchAr: 'الهندسة والمراجعة النهائية',
      lessons: [
        { en: 'Lesson 1: Circles, Areas & Volumes', ar: 'الدرس الأول: الدوائر والمساحات والحجوم', type: 'VIDEO', durationMin: 22 },
        { en: 'Final Revision: Mathematics Exam Models', ar: 'المراجعة النهائية: نماذج امتحانات الرياضيات', type: 'TEXT', durationMin: 26 },
      ],
    },
  ],
  science: [
    {
      term: 1,
      branchEn: 'Unit 1: Matter & Energy (Physics & Chemistry)',
      branchAr: 'الوحدة الأولى: المادة والطاقة',
      lessons: [
        { en: 'Lesson 1: Atomic Structure & Chemical Properties', ar: 'الدرس الأول: تركيب الذرة والخواص الكيميائية', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 2: Motion, Force & Energy Forms', ar: 'الدرس الثاني: الحركة والقوة وصور الطاقة', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 3: Unit 1 Experiments & Practice', ar: 'الدرس الثالث: تجارب وتدريبات الوحدة الأولى', type: 'TEXT', durationMin: 18 },
      ],
    },
    {
      term: 1,
      branchEn: 'Unit 2: Earth & Space Science',
      branchAr: 'الوحدة الثانية: الأرض والكون',
      lessons: [
        { en: 'Lesson 1: Mirrors, Lenses & Light', ar: 'الدرس الأول: المرايا والعدسات والضوء', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 2: Solar System & Universe', ar: 'الدرس الثاني: المجموعة الشمسية والكون', type: 'TEXT', durationMin: 18 },
      ],
    },
    {
      term: 2,
      branchEn: 'Unit 3: Chemical Reactions (Term 2)',
      branchAr: 'الوحدة الثالثة: التفاعلات الكيميائية',
      lessons: [
        { en: 'Lesson 1: Types of Chemical Reactions', ar: 'الدرس الأول: أنواع التفاعلات الكيميائية', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 2: Reaction Rates & Electricity', ar: 'الدرس الثاني: سرعة التفاعل والتيار الكهربي', type: 'VIDEO', durationMin: 22 },
      ],
    },
    {
      term: 2,
      branchEn: 'Unit 4: Biology, Genetics & Revision',
      branchAr: 'الوحدة الرابعة: الأحياء والوراثة والمراجعة',
      lessons: [
        { en: 'Lesson 1: Cell Division & Genetics', ar: 'الدرس الأول: الانقسام الخلوي والوراثة', type: 'VIDEO', durationMin: 22 },
        { en: 'Final Revision: Science Exam Practice', ar: 'المراجعة النهائية: نماذج امتحانات العلوم', type: 'TEXT', durationMin: 24 },
      ],
    },
  ],
  chemistry: [
    {
      term: 1,
      branchEn: 'Chapter 1: Atomic Structure & Periodic Table',
      branchAr: 'الباب الأول: البنية الذرية والجدول الدوري',
      lessons: [
        { en: 'Lesson 1: Quantum Numbers & Electron Configuration', ar: 'الدرس الأول: أعداد الكم والتوزيع الإلكتروني', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 2: Periodic Trends & Elements Classification', ar: 'الدرس الثاني: تدرج الخواص وتصنيف العناصر', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 3: Chapter 1 Problems & Drills', ar: 'الدرس الثالث: مسائل وتدريبات الباب الأول', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: 'Chapter 2: Chemical Bonding & Reactions',
      branchAr: 'الباب الثاني: الروابط والتفاعلات الكيميائية',
      lessons: [
        { en: 'Lesson 1: Ionic, Covalent & Metallic Bonds', ar: 'الدرس الأول: الروابط الأيونية والتساهمية والفلزية', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 2: Stoichiometry & Chemical Equations', ar: 'الدرس الثاني: الحساب الكيميائي والمعادلات', type: 'VIDEO', durationMin: 24 },
        { en: 'Lesson 3: Chapter 2 Exam Questions', ar: 'الدرس الثالث: أسئلة امتحانات على الباب الثاني', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 2,
      branchEn: 'Chapter 3: Analytical & Electrochemistry',
      branchAr: 'الباب الثالث: الكيمياء التحليلية والكهربية',
      lessons: [
        { en: 'Lesson 1: Chemical Equilibrium & Acids/Bases', ar: 'الدرس الأول: الاتزان الكيميائي والأحماض والقواعد', type: 'VIDEO', durationMin: 24 },
        { en: 'Lesson 2: Galvanic & Electrolytic Cells', ar: 'الدرس الثاني: الخلايا الجلفانية والتحليلية', type: 'VIDEO', durationMin: 22 },
      ],
    },
    {
      term: 2,
      branchEn: 'Chapter 4: Organic Chemistry (الكيمياء العضوية)',
      branchAr: 'الباب الرابع: الكيمياء العضوية',
      lessons: [
        { en: 'Part 1: Hydrocarbons (Alkanes, Alkenes, Alkynes)', ar: 'الدرس الأول: الهيدروكربونات (الألكانات والألكينات)', type: 'VIDEO', durationMin: 26 },
        { en: 'Part 2: Hydrocarbon Derivatives (Alcohols & Acids)', ar: 'الدرس الثاني: مشتقات الهيدروكربونات (الكحولات والأحماض)', type: 'VIDEO', durationMin: 25 },
        { en: 'Part 3: Organic Chemistry Reactions & Revision', ar: 'الدرس الثالث: تحويلات ومراجعة الكيمياء العضوية', type: 'TEXT', durationMin: 26 },
      ],
    },
  ],
  physics: [
    {
      term: 1,
      branchEn: 'Chapter 1: Mechanics & Motion',
      branchAr: 'الباب الأول: الميكانيكا والحركة',
      lessons: [
        { en: 'Lesson 1: Physical Measurements & Vectors', ar: 'الدرس الأول: القياس الفيزيائي والمتجهات', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 2: Kinematics, Laws of Motion & Work', ar: 'الدرس الثاني: قوانين الحركة والشغل والطاقة', type: 'VIDEO', durationMin: 24 },
        { en: 'Lesson 3: Mechanics Solved Examples', ar: 'الدرس الثالث: مسائل محلولة على الميكانيكا', type: 'TEXT', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: 'Chapter 2: Waves & Optics',
      branchAr: 'الباب الثاني: الموجات والضوء',
      lessons: [
        { en: 'Lesson 1: Wave Motion & Sound Properties', ar: 'الدرس الأول: الحركة الموجية وخصائص الصوت', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 2: Reflection, Refraction & Interference', ar: 'الدرس الثاني: انعكاس وانكسار وتداخل الضوء', type: 'VIDEO', durationMin: 22 },
      ],
    },
    {
      term: 2,
      branchEn: 'Chapter 3: Electricity & Magnetism',
      branchAr: 'الباب الثالث: الكهربية والمغناطيسية',
      lessons: [
        { en: 'Lesson 1: Electric Current, Ohm & Kirchhoff', ar: 'الدرس الأول: التيار الكهربي وقانون أوم وكيرشوف', type: 'VIDEO', durationMin: 25 },
        { en: 'Lesson 2: Magnetic Effects & Electromagnetic Induction', ar: 'الدرس الثاني: التأثير المغناطيسي والحث الكهرومغناطيسي', type: 'VIDEO', durationMin: 24 },
        { en: 'Lesson 3: AC Circuits & Problems', ar: 'الدرس الثالث: دوائر التيار المتردد ومسائل شاملة', type: 'TEXT', durationMin: 22 },
      ],
    },
    {
      term: 2,
      branchEn: 'Chapter 4: Modern Physics & Revision',
      branchAr: 'الباب الرابع: الفيزياء الحديثة والمراجعة',
      lessons: [
        { en: 'Lesson 1: Quantum Physics & Atomic Spectra', ar: 'الدرس الأول: ازدواجية الموجة والجسيم والأطياف', type: 'VIDEO', durationMin: 22 },
        { en: 'Final Revision: Full Physics Exam Models', ar: 'المراجعة النهائية: نماذج امتحانات الفيزياء', type: 'TEXT', durationMin: 26 },
      ],
    },
  ],
  biology: [
    {
      term: 1,
      branchEn: 'Chapter 1: Cell Biology & Physiology',
      branchAr: 'الباب الأول: بيولوجيا الخلية والوظائف الحيوية',
      lessons: [
        { en: 'Lesson 1: Cell Structure & Organelles', ar: 'الدرس الأول: تركيب الخلية والعضيات', type: 'VIDEO', durationMin: 20 },
        { en: 'Lesson 2: Nutrition, Transport & Respiration', ar: 'الدرس الثاني: التغذية والنقل والتنفس', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 3: Diagrams & Practical Questions', ar: 'الدرس الثالث: الرسومات التوضيحية والتدريبات', type: 'TEXT', durationMin: 18 },
      ],
    },
    {
      term: 1,
      branchEn: 'Chapter 2: Coordination & Immunity',
      branchAr: 'الباب الثاني: التنسيق الهرموني والمناعة',
      lessons: [
        { en: 'Lesson 1: Nervous & Hormonal Coordination', ar: 'الدرس الأول: الإحساس والتنسيق الهرموني', type: 'VIDEO', durationMin: 22 },
        { en: 'Lesson 2: Immune System & Defense Mechanisms', ar: 'الدرس الثاني: المناعة في الكائنات الحية', type: 'VIDEO', durationMin: 20 },
      ],
    },
    {
      term: 2,
      branchEn: 'Chapter 3: Genetics & Molecular Biology',
      branchAr: 'الباب الثالث: الوراثة والبيولوجيا الجزيئية',
      lessons: [
        { en: 'Lesson 1: DNA Structure & Replication', ar: 'الدرس الأول: تركيب DNA وتضاعفه', type: 'VIDEO', durationMin: 24 },
        { en: 'Lesson 2: RNA, Protein Synthesis & Inheritance', ar: 'الدرس الثاني: RNA وتخليق البروتين والوراثة', type: 'VIDEO', durationMin: 22 },
      ],
    },
    {
      term: 2,
      branchEn: 'Chapter 4: Ecology & Final Revision',
      branchAr: 'الباب الرابع: علم البيئة والمراجعة النهائية',
      lessons: [
        { en: 'Lesson 1: Ecosystems & Environmental Balance', ar: 'الدرس الأول: النظم البيئية والتوازن البيئي', type: 'VIDEO', durationMin: 18 },
        { en: 'Final Revision: Biology Exam Models', ar: 'المراجعة النهائية: نماذج امتحانات الأحياء', type: 'TEXT', durationMin: 24 },
      ],
    },
  ],
};

function buildGenericSubjectBlueprints(
  categoryNameEn: string,
  categoryNameAr: string,
  topicsEn: string[],
  topicsAr: string[]
): BranchBlueprint[] {
  const midpoint = Math.max(1, Math.ceil(topicsEn.length / 2));
  return topicsEn.map((topicEn, idx) => {
    const topicAr = topicsAr[idx] || topicEn;
    const term: 1 | 2 = idx < midpoint ? 1 : 2;
    return {
      term,
      branchEn: `Chapter ${idx + 1}: ${topicEn}`,
      branchAr: `الباب ${idx + 1}: ${topicAr}`,
      lessons: [
        {
          en: `Lesson 1: Core Concepts in ${topicEn}`,
          ar: `الدرس الأول: المفاهيم الأساسية في ${topicAr}`,
          type: 'VIDEO',
          durationMin: 20,
        },
        {
          en: `Lesson 2: Examples & Applications`,
          ar: `الدرس الثاني: أمثلة وتطبيقات عملية`,
          type: 'VIDEO',
          durationMin: 18,
        },
        {
          en: `Lesson 3: ${categoryNameEn} Practice & Exam Questions`,
          ar: `الدرس الثالث: تدريبات وأسئلة امتحان في ${categoryNameAr}`,
          type: 'TEXT',
          durationMin: 20,
        },
      ],
    };
  });
}

export function buildCurriculumSections(params: {
  courseId: string;
  subjectSlug: string;
  categoryNameEn: string;
  categoryNameAr: string;
  topicsEn: string[];
  topicsAr: string[];
}): CurriculumSectionTemplate[] {
  const blueprints =
    SUBJECT_BLUEPRINTS[params.subjectSlug] ||
    buildGenericSubjectBlueprints(
      params.categoryNameEn,
      params.categoryNameAr,
      params.topicsEn,
      params.topicsAr
    );

  return blueprints.map((bp, idx) => {
    const sectionId = `${params.courseId}-sec-${idx + 1}`;
    const termLabelEn = bp.term === 1 ? 'Term 1' : 'Term 2';
    const termLabelAr = bp.term === 1 ? 'الترم الأول' : 'الترم الثاني';
    return {
      id: sectionId,
      term: bp.term,
      branchEn: bp.branchEn,
      branchAr: bp.branchAr,
      titleEn: `${termLabelEn} · ${bp.branchEn}`,
      titleAr: `${termLabelAr} · ${bp.branchAr}`,
      lessons: bp.lessons.map((les, lIdx) => ({
        id: `${sectionId}-les-${lIdx + 1}`,
        titleEn: les.en,
        titleAr: les.ar,
        type: les.type || 'VIDEO',
        durationMin: les.durationMin || 18,
        durationSeconds: (les.durationMin || 18) * 60,
        isFreePreview: idx === 0 && lIdx === 0,
      })),
    };
  });
}

export function extractTermFromTitle(titleEn?: string, titleAr?: string): 1 | 2 | null {
  const en = String(titleEn || '').toLowerCase();
  const ar = String(titleAr || '');
  if (en.includes('term 1') || ar.includes('الترم الأول')) return 1;
  if (en.includes('term 2') || ar.includes('الترم الثاني')) return 2;
  return null;
}

export function stripTermPrefix(title: string): string {
  return title
    .replace(/^Term\s*[12]\s*[·•-]\s*/i, '')
    .replace(/^الترم\s*(الأول|الثاني)\s*[·•-]\s*/, '')
    .trim();
}

/**
 * Detects the active Egyptian school term from the current date:
 * - Term 1: September 1 – February 6 (Term 2 locked)
 * - Term 2: February 7 – August 31 (Term 1 locked)
 */
export function getActiveSchoolTerm(date: Date = new Date()): {
  activeTerm: 1 | 2;
  lockedTerm: 1 | 2;
  unlockDateLabelEn: string;
  unlockDateLabelAr: string;
} {
  const month = date.getMonth(); // 0 = Jan, 1 = Feb, ..., 8 = Sep, 11 = Dec
  const day = date.getDate();
  const isTerm1 = month >= 8 || month === 0 || (month === 1 && day < 7);

  if (isTerm1) {
    return {
      activeTerm: 1,
      lockedTerm: 2,
      unlockDateLabelEn: 'Term 2 opens Feb 7',
      unlockDateLabelAr: 'يفتح الترم الثاني 7 فبراير',
    };
  }

  return {
    activeTerm: 2,
    lockedTerm: 1,
    unlockDateLabelEn: 'Term 1 closed for Term 2',
    unlockDateLabelAr: 'الترم الأول مغلق لبداية الترم الثاني',
  };
}

export function ensureTermStructuredSections(course: Record<string, any>): any[] {
  const existing = Array.isArray(course?.sections) ? course.sections : [];
  const hasTermStructure = existing.some(
    (sec) => extractTermFromTitle(sec?.titleEn, sec?.titleAr) !== null
  );
  if (hasTermStructure) return existing;

  const subjectSlug =
    course?.category?.slug ||
    course?.coverTheme ||
    (String(course?.slug || '').match(
      /(arabic|english|mathematics|science|social-studies|physics|chemistry|biology|history|geography|programming-ai|philosophy-logic|psychology-sociology)$/
    )?.[1] ??
      'arabic');

  return buildCurriculumSections({
    courseId: String(course?.id || course?.slug || 'course'),
    subjectSlug,
    categoryNameEn: course?.category?.nameEn || course?.titleEn || 'Subject',
    categoryNameAr: course?.category?.nameAr || course?.titleAr || 'المادة',
    topicsEn: course?.category?.topicsEn || existing.map((s) => s.titleEn).filter(Boolean),
    topicsAr: course?.category?.topicsAr || existing.map((s) => s.titleAr).filter(Boolean),
  });
}
