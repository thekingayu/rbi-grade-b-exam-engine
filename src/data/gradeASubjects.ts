import { Subject } from '../types';

export interface SyllabusTopicItem {
  id: string;
  phase: 'Phase 1' | 'Phase 2';
  section: string;
  topic: string;
  whatToCover: string;
  highWeightage: boolean;
  subjectSlug: string;
}

export interface SyllabusSectionItem {
  code: string;
  title: string;
  phase: 'Phase 1' | 'Phase 2';
  questionsOrMarks: string;
  duration: string;
  nature: string;
  subjectSlug: string;
  keyReports?: string[];
  topics: SyllabusTopicItem[];
}

export const GRADE_A_INITIAL_SUBJECTS: Subject[] = [
  // Paper 1 — Objective CBT (170 Qs / 170 Marks / 135 mins / -0.33 negative marking)
  {
    id: 'sub_ga_reasoning',
    slug: 'grade-a-reasoning',
    name: 'Reasoning',
    phase: 'Phase 1',
    examTrack: 'grade-a',
    accentColor: '#06B6D4',
    icon: 'Compass',
    totalMarks: 50,
    durationMinutes: 45,
    negativeMarking: 0.33,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 20,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Core Logic & Analytical Reasoning',
      primaryMcqSubtext: 'Syllogisms, Input-Output, Coded Inequalities, Blood Relations, Direction & Ranking',
      secondaryMcqLabel: 'Puzzles, Seating & Critical Reasoning',
      secondaryMcqSubtext: 'Floor/Flat, Circular/Linear Seating, Scheduling & Statement-Assumption/Inference',
      fullMock: { mcqStatic: 23, mcqDynamic: 22, descStatic: 0, descDynamic: 0, pyqCount: 5, durationMinutes: 45 },
      sectional: { mcqStatic: 9, mcqDynamic: 9, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 20 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Puzzles & Seating', 'Syllogism', 'Coding-Decoding', 'Inequality', 'Logical Reasoning'],
    syllabusTopics: [
      'Puzzles & Seating Arrangement (Floor, Flat, Circular, Linear & Box)',
      'Syllogism & Reverse Syllogism (Only a few, Definite & Possibility)',
      'Coding-Decoding & Alphanumeric Series',
      'Inequalities (Direct & Coded Symbolic Chains)',
      'Blood Relations (Family Tree & Coded Lineage)',
      'Direction Sense, Distance & Angles',
      'Machine Input-Output (Stepwise Rearrangement)',
      'Order, Ranking & Data Sufficiency (2 & 3 Statements)',
      'Verbal & Critical Reasoning (Assumptions, Inferences, Course of Action)'
    ],
    description: 'Paper 1 (50 Qs · 50 Marks · 45 min): High-precision logical puzzles, seating arrangements, and analytical reasoning with -1/3 negative marking.'
  },
  {
    id: 'sub_ga_quant',
    slug: 'grade-a-quant',
    name: 'Quantitative Aptitude & DI',
    phase: 'Phase 1',
    examTrack: 'grade-a',
    accentColor: '#6366F1',
    icon: 'Calculator',
    totalMarks: 50,
    durationMinutes: 45,
    negativeMarking: 0.33,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 20,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Commercial Arithmetic, Algebra & Number Series',
      primaryMcqSubtext: 'Simplification, Quadratics, Missing/Wrong Series, Profit-Loss, SI/CI, Time-Work & Probability',
      secondaryMcqLabel: 'Data Interpretation Sets (5 Qs Per Set)',
      secondaryMcqSubtext: 'Pie/Double-Pie, Bar Graphs, Line Graphs, Caselet DI & Mixed Combination DI (5 linked Qs each)',
      fullMock: { mcqStatic: 22, mcqDynamic: 25, descStatic: 0, descDynamic: 0, pyqCount: 3, durationMinutes: 45 },
      sectional: { mcqStatic: 8, mcqDynamic: 10, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 20 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Data Interpretation', 'Commercial Arithmetic', 'Quadratic Equations', 'Number Series'],
    syllabusTopics: [
      'Data Interpretation & Caselets (Pie, Vertical/Horizontal Bar, Line, Caselet & Mixed DI)',
      'Number Series (Missing & Wrong Number Patterns)',
      'Quadratic Equations & Quantity Comparison (Q1 vs Q2)',
      'Approximation & Simplification Techniques',
      'Percentage, Ratio, Proportion & Partnership',
      'Average, Mixture & Allegation',
      'Profit, Loss, Discount & Dishonest Dealer',
      'Simple & Compound Interest (Annual & Half-Yearly)',
      'Time, Work, Pipes & Cisterns',
      'Time, Speed, Distance, Boats & Streams',
      'Mensuration, Permutation, Combination & Probability'
    ],
    description: 'Paper 1 (50 Qs · 50 Marks · 45 min): Multi-set Data Interpretation (5 Qs each), commercial arithmetic, and algebra with -1/3 negative marking.'
  },
  {
    id: 'sub_ga_english',
    slug: 'grade-a-english',
    name: 'English Language',
    phase: 'Phase 1',
    examTrack: 'grade-a',
    accentColor: '#EC4899',
    icon: 'BookOpen',
    totalMarks: 20,
    durationMinutes: 15,
    negativeMarking: 0.33,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 15,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Grammar, Vocabulary & Cloze Mechanics',
      primaryMcqSubtext: 'Error spotting, phrase replacement, word swap, connectors & single/double fillers',
      secondaryMcqLabel: 'Reading Comprehension & Para Jumbles',
      secondaryMcqSubtext: 'Formal passage inference, tone, vocabulary-in-context & sentence rearrangement',
      fullMock: { mcqStatic: 9, mcqDynamic: 9, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 15 },
      sectional: { mcqStatic: 7, mcqDynamic: 6, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 12 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 10 }
    },
    categories: ['Reading Comprehension', 'Cloze Test', 'Error Detection', 'Para Jumbles', 'Vocabulary'],
    syllabusTopics: [
      'Reading Comprehension (Editorial & Economic Passages)',
      'Cloze Test & Contextual Fillers (Single/Double Blank)',
      'Error Detection & Sentence Improvement',
      'Para Jumbles & Paragraph Completion',
      'Phrase Replacement, Word Swap & Connectors',
      'Vocabulary, Synonyms, Antonyms & Idioms'
    ],
    description: 'Paper 1 (20 Qs · 20 Marks · 15 min): Rapid verbal accuracy, comprehension inference, and syntactic precision with -1/3 negative marking.'
  },
  {
    id: 'sub_ga_ga',
    slug: 'grade-a-ga',
    name: 'General Awareness',
    phase: 'Phase 1',
    examTrack: 'grade-a',
    accentColor: '#0D9488',
    icon: 'Brain',
    totalMarks: 50,
    durationMinutes: 30,
    negativeMarking: 0.33,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 20,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Static Banking, Economy & Institutions',
      primaryMcqSubtext: 'RBI functions, banking terms, national/international bodies, acts & foundational static GK',
      secondaryMcqLabel: 'Current Affairs, Govt Schemes & Reports (2024–2026)',
      secondaryMcqSubtext: 'Last 6 months national/international events, RBI circulars, Budget highlights & major indices',
      fullMock: { mcqStatic: 18, mcqDynamic: 28, descStatic: 0, descDynamic: 0, pyqCount: 4, durationMinutes: 30 },
      sectional: { mcqStatic: 8, mcqDynamic: 10, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 15 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 10 }
    },
    categories: ['Current Affairs', 'Banking Awareness', 'Economy & Budget', 'Government Schemes', 'Static GK'],
    syllabusTopics: [
      'Current Affairs (Last 6 Months: National, International & Sports)',
      'Banking & Financial Awareness (RBI Functions, Monetary Policy, Digital Payments)',
      'Indian Economy, Union Budget & Key Macroeconomic Updates',
      'Government Schemes, Initiatives & Public Programmes',
      'Reports, Indices, Awards, Appointments & Summits',
      'Static GK (Institutions, Headquarters, Capitals, Currencies & National Parks)'
    ],
    description: 'Paper 1 (50 Qs · 50 Marks · 30 min): Banking fundamentals, recent current affairs, economy, and schemes with -1/3 negative marking.'
  },

  // Paper 2 — Descriptive CBT (30 Marks / 45 mins / 0 negative marking)
  {
    id: 'sub_ga_english_writing',
    slug: 'grade-a-english-writing',
    name: 'English Writing Skills',
    phase: 'Phase 2',
    examTrack: 'grade-a',
    accentColor: '#8B5CF6',
    icon: 'PenTool',
    totalMarks: 30,
    durationMinutes: 45,
    negativeMarking: 0,
    questionTypeMix: {
      mcq: false,
      descriptive: true,
      defaultMcqCount: 0,
      defaultDescCount: 3
    },
    questionCategories: {
      primaryMcqLabel: 'Structure & Tone MCQs',
      primaryMcqSubtext: 'Coherence and formal expression mechanics',
      secondaryMcqLabel: 'Editorial Register MCQs',
      secondaryMcqSubtext: 'Concise formal banking vocabulary',
      primaryDescLabel: 'Essays (2 × 10 Marks)',
      primaryDescSubtext: '2 structured essays (~300–350 words each) on banking, economy, society or technology',
      secondaryDescLabel: 'Précis Writing (1 × 10 Marks)',
      secondaryDescSubtext: '1 concise 30–40 word summary (with apt title) of a dense 100–120 word RBI/SEBI-level passage',
      fullMock: { mcqStatic: 0, mcqDynamic: 0, descStatic: 2, descDynamic: 1, pyqCount: 0, durationMinutes: 45 },
      sectional: { mcqStatic: 0, mcqDynamic: 0, descStatic: 1, descDynamic: 1, pyqCount: 0, durationMinutes: 30 },
      topicDrill: { mcqStatic: 0, mcqDynamic: 0, descStatic: 1, descDynamic: 0, pyqCount: 0, durationMinutes: 15 }
    },
    categories: ['Essay Writing', 'Precis Writing'],
    syllabusTopics: [
      'Essay Writing — Economy, Banking & Financial Inclusion (~300–350 words, 10 Marks)',
      'Essay Writing — Social Issues, Governance & Technology (~300–350 words, 10 Marks)',
      'Précis Writing — Summarising 100–120 Word Speeches & Reports (30–40 words + apt title, 10 Marks)'
    ],
    description: 'Paper 2 (3 Qs · 30 Marks · 45 min): Keyboard-typed descriptive paper comprising 2 Essays (10M each) + 1 Précis (10M). No negative marking.'
  }
];

export const GRADE_A_SYLLABUS_SECTIONS: SyllabusSectionItem[] = [
  {
    code: 'P1-REAS',
    title: 'Reasoning (Paper 1 · Objective)',
    phase: 'Phase 1',
    questionsOrMarks: '50 Questions / 50 Marks',
    duration: '45 Minutes',
    nature: 'Objective CBT (-1/3 Negative Marking)',
    subjectSlug: 'grade-a-reasoning',
    topics: [
      { id: 'ga_r1', phase: 'Phase 1', section: 'Reasoning', topic: 'Puzzles & Seating Arrangement', whatToCover: 'Floor/flat, circular, linear, square, box & multi-variable scheduling sets', highWeightage: true, subjectSlug: 'grade-a-reasoning' },
      { id: 'ga_r2', phase: 'Phase 1', section: 'Reasoning', topic: 'Syllogism & Reverse Syllogism', whatToCover: 'Only a few, definite vs possibility conclusions, either-or traps', highWeightage: true, subjectSlug: 'grade-a-reasoning' },
      { id: 'ga_r3', phase: 'Phase 1', section: 'Reasoning', topic: 'Coded Inequalities & Series', whatToCover: 'Direct & coded symbolic chains, alphanumeric series rules', highWeightage: true, subjectSlug: 'grade-a-reasoning' },
      { id: 'ga_r4', phase: 'Phase 1', section: 'Reasoning', topic: 'Blood Relations & Direction Sense', whatToCover: '3-generation family trees, coded lineage, shadow & angle turns', highWeightage: false, subjectSlug: 'grade-a-reasoning' },
      { id: 'ga_r5', phase: 'Phase 1', section: 'Reasoning', topic: 'Machine Input-Output & Coding', whatToCover: 'Stepwise word/number shifting, substitution & pattern decoding', highWeightage: true, subjectSlug: 'grade-a-reasoning' },
      { id: 'ga_r6', phase: 'Phase 1', section: 'Reasoning', topic: 'Critical Reasoning & Data Sufficiency', whatToCover: 'Assumptions, inferences, course of action, 2/3-statement sufficiency', highWeightage: true, subjectSlug: 'grade-a-reasoning' }
    ]
  },
  {
    code: 'P1-QA',
    title: 'Quantitative Aptitude & DI (Paper 1 · Objective)',
    phase: 'Phase 1',
    questionsOrMarks: '50 Questions / 50 Marks',
    duration: '45 Minutes',
    nature: 'Objective CBT (-1/3 Negative Marking)',
    subjectSlug: 'grade-a-quant',
    topics: [
      { id: 'ga_q1', phase: 'Phase 1', section: 'Quant', topic: 'Data Interpretation (All 5 Formats)', whatToCover: 'Pie/Double-Pie, Vertical & Horizontal Bar, Line, Caselet & Mixed Combination DI sets (5 Qs each)', highWeightage: true, subjectSlug: 'grade-a-quant' },
      { id: 'ga_q2', phase: 'Phase 1', section: 'Quant', topic: 'Number Series & Quadratics', whatToCover: 'Missing/wrong number patterns, quadratic roots & Quantity I vs II comparison', highWeightage: true, subjectSlug: 'grade-a-quant' },
      { id: 'ga_q3', phase: 'Phase 1', section: 'Quant', topic: 'Percentage, Ratio & Partnership', whatToCover: 'Successive percentage, weighted averages, ratios & time-varying capital splits', highWeightage: true, subjectSlug: 'grade-a-quant' },
      { id: 'ga_q4', phase: 'Phase 1', section: 'Quant', topic: 'Profit, Loss, SI & CI', whatToCover: 'Markup/discount, dishonest dealer, compound vs simple interest differences', highWeightage: true, subjectSlug: 'grade-a-quant' },
      { id: 'ga_q5', phase: 'Phase 1', section: 'Quant', topic: 'Time-Work & Time-Speed-Distance', whatToCover: 'Pipes/cisterns, relative speed, trains, boats & circular tracks', highWeightage: false, subjectSlug: 'grade-a-quant' },
      { id: 'ga_q6', phase: 'Phase 1', section: 'Quant', topic: 'Mensuration, P&C & Probability', whatToCover: '2D/3D geometry formulas, arrangements, selections & conditional probability', highWeightage: false, subjectSlug: 'grade-a-quant' }
    ]
  },
  {
    code: 'P1-ENG',
    title: 'English Language (Paper 1 · Objective)',
    phase: 'Phase 1',
    questionsOrMarks: '20 Questions / 20 Marks',
    duration: '15 Minutes',
    nature: 'Objective CBT (-1/3 Negative Marking)',
    subjectSlug: 'grade-a-english',
    topics: [
      { id: 'ga_e1', phase: 'Phase 1', section: 'English', topic: 'Reading Comprehension', whatToCover: 'Inference, central idea, authorial tone & contextual vocabulary', highWeightage: true, subjectSlug: 'grade-a-english' },
      { id: 'ga_e2', phase: 'Phase 1', section: 'English', topic: 'Cloze Test & Fillers', whatToCover: 'Single/double blanks, colocation accuracy & contextual grammar', highWeightage: true, subjectSlug: 'grade-a-english' },
      { id: 'ga_e3', phase: 'Phase 1', section: 'English', topic: 'Error Spotting & Improvement', whatToCover: 'Subject-verb agreement, modifiers, parallelism, tenses & connectors', highWeightage: true, subjectSlug: 'grade-a-english' },
      { id: 'ga_e4', phase: 'Phase 1', section: 'English', topic: 'Para Jumbles & Word Swap', whatToCover: 'Coherent ordering, pronoun links & sentence connectors', highWeightage: false, subjectSlug: 'grade-a-english' }
    ]
  },
  {
    code: 'P1-GA',
    title: 'General Awareness (Paper 1 · Objective)',
    phase: 'Phase 1',
    questionsOrMarks: '50 Questions / 50 Marks',
    duration: '30 Minutes',
    nature: 'Objective CBT (-1/3 Negative Marking)',
    subjectSlug: 'grade-a-ga',
    keyReports: [
      'RBI Monetary Policy Updates',
      'Union Budget Highlights',
      'Economic Survey Key Data',
      'Major National & Global Indices'
    ],
    topics: [
      { id: 'ga_g1', phase: 'Phase 1', section: 'GA', topic: 'Last 6 Months Current Affairs', whatToCover: 'National/international news, summits, appointments, awards & sports', highWeightage: true, subjectSlug: 'grade-a-ga' },
      { id: 'ga_g2', phase: 'Phase 1', section: 'GA', topic: 'Banking & RBI Awareness', whatToCover: 'RBI functions, policy rates, digital payments (UPI/CBDC) & banking terms', highWeightage: true, subjectSlug: 'grade-a-ga' },
      { id: 'ga_g3', phase: 'Phase 1', section: 'GA', topic: 'Indian Economy & Budget', whatToCover: 'GDP growth estimates, inflation (CPI/WPI), fiscal deficit & Budget allocations', highWeightage: true, subjectSlug: 'grade-a-ga' },
      { id: 'ga_g4', phase: 'Phase 1', section: 'GA', topic: 'Government Schemes & Initiatives', whatToCover: 'Launch year, nodal ministry, beneficiaries, outlay & key features', highWeightage: true, subjectSlug: 'grade-a-ga' },
      { id: 'ga_g5', phase: 'Phase 1', section: 'GA', topic: 'Reports, Indices & Rankings', whatToCover: 'Publishing agency, India rank, top performer & headline metrics', highWeightage: true, subjectSlug: 'grade-a-ga' },
      { id: 'ga_g6', phase: 'Phase 1', section: 'GA', topic: 'Static GK & Institutions', whatToCover: 'International bodies, HQs, capitals, currencies & Indian institutions', highWeightage: false, subjectSlug: 'grade-a-ga' }
    ]
  },
  {
    code: 'P2-WRIT',
    title: 'English Writing Skills (Paper 2 · Descriptive)',
    phase: 'Phase 2',
    questionsOrMarks: '3 Questions / 30 Marks',
    duration: '45 Minutes',
    nature: 'Keyboard-Typed Descriptive CBT (No Negative Marking)',
    subjectSlug: 'grade-a-english-writing',
    topics: [
      { id: 'ga_w1', phase: 'Phase 2', section: 'Writing', topic: 'Essay Writing — Economy & Banking', whatToCover: 'Structured 300–350 word essays (10M) on inflation, fintech, inclusion & growth', highWeightage: true, subjectSlug: 'grade-a-english-writing' },
      { id: 'ga_w2', phase: 'Phase 2', section: 'Writing', topic: 'Essay Writing — Social & Tech Themes', whatToCover: 'Structured 300–350 word essays (10M) on AI, climate, education & governance', highWeightage: true, subjectSlug: 'grade-a-english-writing' },
      { id: 'ga_w3', phase: 'Phase 2', section: 'Writing', topic: 'Précis Writing (10 Marks)', whatToCover: 'Original 30–40 word summary (with apt title) distilled from a dense 100–120 word RBI/SEBI-calibre passage', highWeightage: true, subjectSlug: 'grade-a-english-writing' }
    ]
  }
];

export function getGradeASubjectBySlug(slug: string): Subject | undefined {
  return GRADE_A_INITIAL_SUBJECTS.find(s => s.slug === slug);
}

export function getGradeASubjectById(id: string): Subject | undefined {
  return GRADE_A_INITIAL_SUBJECTS.find(s => s.id === id);
}
