import { PrismaClient, LessonType } from '@prisma/client';

const prisma = new PrismaClient();

interface BranchBlueprint {
  term: 1 | 2;
  branchEn: string;
  branchAr: string;
  lessons: Array<{
    en: string;
    ar: string;
    type?: LessonType;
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

function buildGenericBlueprints(courseTitleEn: string, courseTitleAr: string): BranchBlueprint[] {
  return [
    {
      term: 1,
      branchEn: `Chapter 1: Core Foundations`,
      branchAr: `الباب الأول: الأساسيات والمفاهيم`,
      lessons: [
        { en: `Lesson 1: Introduction & Key Concepts`, ar: `الدرس الأول: مقدمة والمفاهيم الأساسية`, type: 'VIDEO', durationMin: 18 },
        { en: `Lesson 2: Guided Examples & Applications`, ar: `الدرس الثاني: أمثلة محلولة وتطبيقات`, type: 'VIDEO', durationMin: 20 },
      ],
    },
    {
      term: 1,
      branchEn: `Chapter 2: Practice & Term 1 Review`,
      branchAr: `الباب الثاني: التدريبات ومراجعة الترم الأول`,
      lessons: [
        { en: `Lesson 1: Applied Practice & Analysis`, ar: `الدرس الأول: تدريبات تطبيقية وتحليل`, type: 'VIDEO', durationMin: 20 },
        { en: `Lesson 2: Term 1 Exam Questions`, ar: `الدرس الثاني: أسئلة امتحانات الترم الأول`, type: 'TEXT', durationMin: 22 },
      ],
    },
    {
      term: 2,
      branchEn: `Chapter 3: Advanced Topics`,
      branchAr: `الباب الثالث: الموضوعات المتقدمة`,
      lessons: [
        { en: `Lesson 1: Deep Dive & Problem Solving`, ar: `الدرس الأول: شرح تفصيلي وحل مسائل`, type: 'VIDEO', durationMin: 22 },
        { en: `Lesson 2: Practical Applications`, ar: `الدرس الثاني: تطبيقات عملية`, type: 'VIDEO', durationMin: 18 },
      ],
    },
    {
      term: 2,
      branchEn: `Chapter 4: Final Revision (${courseTitleEn})`,
      branchAr: `الباب الرابع: المراجعة النهائية (${courseTitleAr})`,
      lessons: [
        { en: `Final Revision: Comprehensive Exam Models`, ar: `المراجعة النهائية: نماذج امتحانات شاملة`, type: 'TEXT', durationMin: 25 },
      ],
    },
  ];
}

async function main() {
  const courses = await prisma.course.findMany({
    where: { status: 'PUBLISHED' },
    include: {
      category: true,
      sections: { include: { lessons: true } },
    },
  });

  let updatedCount = 0;

  for (const course of courses) {
    const alreadyHasTerms = course.sections.some(
      (s) =>
        s.titleEn.toLowerCase().includes('term 1') ||
        s.titleEn.toLowerCase().includes('term 2') ||
        s.titleAr.includes('الترم الأول') ||
        s.titleAr.includes('الترم الثاني')
    );
    if (alreadyHasTerms) continue;

    const blueprints =
      SUBJECT_BLUEPRINTS[course.category?.slug || ''] ||
      buildGenericBlueprints(course.titleEn, course.titleAr);

    await prisma.courseSection.deleteMany({ where: { courseId: course.id } });

    for (let sIdx = 0; sIdx < blueprints.length; sIdx++) {
      const bp = blueprints[sIdx];
      const termEn = bp.term === 1 ? 'Term 1' : 'Term 2';
      const termAr = bp.term === 1 ? 'الترم الأول' : 'الترم الثاني';
      await prisma.courseSection.create({
        data: {
          courseId: course.id,
          titleEn: `${termEn} · ${bp.branchEn}`,
          titleAr: `${termAr} · ${bp.branchAr}`,
          position: sIdx + 1,
          lessons: {
            create: bp.lessons.map((les, lIdx) => ({
              titleEn: les.en,
              titleAr: les.ar,
              type: les.type || 'VIDEO',
              position: lIdx + 1,
              durationSeconds: (les.durationMin || 18) * 60,
              isFreePreview: sIdx === 0 && lIdx === 0,
              contentMarkdown: `## ${les.ar}\n\n${les.en} — ${course.titleAr} (${course.titleEn})`,
            })),
          },
        },
      });
    }
    updatedCount++;
  }

  console.log(`Synced Term 1 & Term 2 curriculum sections for ${updatedCount} courses.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
