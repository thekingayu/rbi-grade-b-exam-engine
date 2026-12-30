export interface BatchTaskSpec {
  batchIndex: number;
  mcqStatic: number;
  mcqDynamic: number;
  descStatic: number;
  descDynamic: number;
  pyqCount: number;
  mcqOneMarkCount?: number;
  mcqTwoMarkCount?: number;
  batchFocus: string;
}

export interface FullPhaseSectionSpec {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  accentColor: string;
  totalMarks: number;
  durationMinutes: number;
  questionCount: number;
  mcqCount: number;
  descCount: number;
  negativeMarking: number;
  description: string;
  batches: BatchTaskSpec[];
}

export type FullPhaseBlueprintKey =
  | 'phase1'
  | 'phase2'
  | 'gradeAPaper1'
  | 'gradeAPaper2'
  | 'gradeAComplete'
  | 'sebiPhase1'
  | 'sebiPhase2';

export interface FullPhaseBlueprint {
  key: FullPhaseBlueprintKey;
  examTrack?: 'grade-b' | 'grade-a' | 'sebi-grade-a';
  id: string;
  slug:
    | 'phase-1-full'
    | 'phase-2-full'
    | 'grade-a-paper-1-full'
    | 'grade-a-paper-2-full'
    | 'grade-a-complete-full'
    | 'sebi-phase-1-full'
    | 'sebi-phase-2-full';
  phase: 'Phase 1' | 'Phase 2';
  title: string;
  subtitle: string;
  badge: string;
  accentColor: string;
  totalMarks: number;
  totalQuestions: number;
  totalDurationMinutes: number;
  negativeMarking?: number;
  negativeMarkingNote: string;
  sections: FullPhaseSectionSpec[];
}

export const FULL_PHASE_1_BLUEPRINT: FullPhaseBlueprint = {
  key: 'phase1',
  id: 'full_phase_1',
  slug: 'phase-1-full',
  phase: 'Phase 1',
  title: 'Full-Length RBI Grade B Phase 1 Exam',
  subtitle: 'Complete 200-question, 200-mark Preliminary CBT simulation across General Awareness, Reasoning, English & Quant.',
  badge: 'PHASE 1 PRELIMS · 200 Qs · 200 MARKS',
  accentColor: '#0D47FF',
  totalMarks: 200,
  totalQuestions: 200,
  totalDurationMinutes: 120,
  negativeMarkingNote: '-0.25 mark penalty per wrong MCQ across all 4 sections',
  sections: [
    {
      id: 'sub_ga',
      slug: 'general-awareness',
      name: 'General Awareness',
      shortName: 'GA (80 Qs)',
      accentColor: '#0D9488',
      totalMarks: 80,
      durationMinutes: 25,
      questionCount: 80,
      mcqCount: 80,
      descCount: 0,
      negativeMarking: 0.25,
      description: '80 MCQs covering RBI Acts, monetary frameworks, Union Budget, Economic Survey & 2024–2026 current affairs.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 20,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Static Banking Statutes & Monetary Policy: RBI Act 1934 sections, Banking Regulation Act 1949, LAF/SDF/MSF corridor, CRR/SLR, DICGC, FEMA & PMLA'
        },
        {
          batchIndex: 2,
          mcqStatic: 17,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 3,
          batchFocus: 'Financial Markets, Institutions & Regulatory Ratios: Money/Capital Market instruments, NBFC layers, SEBI/IFSCA/NABARD/SIDBI/EXIM, Basel III buffers, plus 3 authentic PYQs'
        },
        {
          batchIndex: 3,
          mcqStatic: 0,
          mcqDynamic: 20,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Dynamic Union Budget 2025-26, Economic Survey Highlights, Government Flagship Schemes (PM-JAY, PLI, PMAY, PM-KISAN, MSME) & NITI Aayog Indicators'
        },
        {
          batchIndex: 4,
          mcqStatic: 0,
          mcqDynamic: 18,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'Dynamic 2024–2026 RBI Circulars, MPC Decisions, PCA NBFCs, FinTech/CBDC, Global Indices (IMF/BIS/WEF), International Summits & 2 Official Current-Pattern PYQs'
        }
      ]
    },
    {
      id: 'sub_reasoning',
      slug: 'reasoning',
      name: 'Reasoning Aptitude',
      shortName: 'Reasoning (60 Qs)',
      accentColor: '#06B6D4',
      totalMarks: 60,
      durationMinutes: 45,
      questionCount: 60,
      mcqCount: 60,
      descCount: 0,
      negativeMarking: 0.25,
      description: '60 MCQs featuring multi-variable floor/flat/seating puzzles, machine input-output, reverse syllogisms & critical reasoning.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 20,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Core Analytical Logic: Reverse Syllogisms, Multi-step Alphanumeric Machine Input-Output, Coded Inequalities & 3-Generation Coded Blood Relations'
        },
        {
          batchIndex: 2,
          mcqStatic: 0,
          mcqDynamic: 20,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Complex Multi-Variable Puzzles: Floor-with-Flat & Vacant Flat arrangements, Uncertain-Number Linear/Circular Seating facing inward/outward with designation/institution attributes'
        },
        {
          batchIndex: 3,
          mcqStatic: 8,
          mcqDynamic: 8,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 4,
          batchFocus: 'Critical Reasoning (Statement-Assumption, Inference, Course of Action, Weakening), Angular Direction-Distance, 3-Statement Data Sufficiency & 4 Official PYQ-grade Puzzles'
        }
      ]
    },
    {
      id: 'sub_english',
      slug: 'english',
      name: 'English Language',
      shortName: 'English (30 Qs)',
      accentColor: '#EC4899',
      totalMarks: 30,
      durationMinutes: 25,
      questionCount: 30,
      mcqCount: 30,
      descCount: 0,
      negativeMarking: 0.25,
      description: '30 MCQs testing macroeconomic reading comprehension, para jumbles, subjunctive error detection & cloze mechanics.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 15,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Advanced Grammar & Lexical Mechanics: Inverted Conditionals & Subjunctive Error Detection, Phrase Replacement, Clause Connectors & High-Register Double/Triple Fillers'
        },
        {
          batchIndex: 2,
          mcqStatic: 0,
          mcqDynamic: 13,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'Editorial Reading Comprehension (Monetary Policy & Macroeconomics passages with tone/inference/flaw traps), 6-Sentence Para Jumbles & 2 Official PYQs'
        }
      ]
    },
    {
      id: 'sub_quant',
      slug: 'quant',
      name: 'Quantitative Aptitude',
      shortName: 'Quant (30 Qs)',
      accentColor: '#6366F1',
      totalMarks: 30,
      durationMinutes: 25,
      questionCount: 30,
      mcqCount: 30,
      descCount: 0,
      negativeMarking: 0.25,
      description: '30 MCQs featuring 3 complete Data Interpretation sets (5 Qs each: Pie, Bar/Line, Caselet & Mixed DI) plus arithmetic, quadratics, series & data sufficiency.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 13,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'Commercial Arithmetic, Algebra & Sufficiency (13 Static + 2 Official PYQs): Multi-concept Profit/Loss/Partnership/SI-CI/TSD/Time-Work, Wrong/Missing Number Series, Surd/Quadratic Comparisons, Quantity I vs II & 3-Statement Data Sufficiency'
        },
        {
          batchIndex: 2,
          mcqStatic: 0,
          mcqDynamic: 15,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'EXACTLY 3 COMPLETE DATA INTERPRETATION SETS (5 Linked MCQs Per Set = 15 Qs total): Set 1 (Single or Double Pie Chart with % or degree distribution), Set 2 (Vertical/Horizontal Bar Graph or Multi-Series Line Graph), Set 3 (Paragraph Caselet DI or Mixed Combination DI such as Table + Pie or Bar + Line)'
        }
      ]
    }
  ]
};

export const FULL_PHASE_2_BLUEPRINT: FullPhaseBlueprint = {
  key: 'phase2',
  id: 'full_phase_2',
  slug: 'phase-2-full',
  phase: 'Phase 2',
  title: 'Full-Length RBI Grade B Phase 2 Exam',
  subtitle: 'Complete 300-mark Mains selection battery: Paper I (ESI), Paper II (English Writing), Paper III-A (Finance) & Paper III-B (Management).',
  badge: 'PHASE 2 MAINS · 4 SECTIONS · 300 MARKS',
  accentColor: '#8B5CF6',
  totalMarks: 300,
  totalQuestions: 67,
  totalDurationMinutes: 330,
  negativeMarkingNote: '-1/4th mark penalty on wrong Paper I & III MCQs (0.25 on 1m / 0.50 on 2m)',
  sections: [
    {
      id: 'sub_esi',
      slug: 'esi',
      name: 'Paper I · Economic & Social Issues',
      shortName: 'Paper I: ESI',
      accentColor: '#F59E0B',
      totalMarks: 100,
      durationMinutes: 120,
      questionCount: 34,
      mcqCount: 30,
      descCount: 4,
      negativeMarking: 0.25,
      description: '100 Marks (50 Objective [10×1m + 20×2m] + 50 Descriptive [2×10m + 2×15m]) covering macroeconomics, reforms & social sectors.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 15,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          mcqOneMarkCount: 10,
          mcqTwoMarkCount: 5,
          batchFocus: 'ESI Objective Part A (10 MCQs of 1 mark + 5 MCQs of 2 marks): Static Macroeconomics, Solow Growth, National Income Identities, Poverty Committees, Monetary/Fiscal Transmission & BoP'
        },
        {
          batchIndex: 2,
          mcqStatic: 0,
          mcqDynamic: 13,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          mcqOneMarkCount: 0,
          mcqTwoMarkCount: 15,
          batchFocus: 'ESI Objective Part B (15 Case/Multi-Statement MCQs of 2 marks each including 2 PYQs): Union Budget & Economic Survey 2024–2026, Flagship Schemes, Global Trade, IMF/WTO & SDG Reports'
        },
        {
          batchIndex: 3,
          mcqStatic: 0,
          mcqDynamic: 0,
          descStatic: 2,
          descDynamic: 2,
          pyqCount: 0,
          batchFocus: 'ESI Descriptive Paper (2 questions of 10 Marks / 400 words Static Macroeconomic Essays + 2 questions of 15 Marks / 600 words Dynamic Policy & Reform Dilemmas)'
        }
      ]
    },
    {
      id: 'sub_english_writing',
      slug: 'english-writing',
      name: 'Paper II · English Writing Skills',
      shortName: 'Paper II: English',
      accentColor: '#8B5CF6',
      totalMarks: 100,
      durationMinutes: 90,
      questionCount: 3,
      mcqCount: 0,
      descCount: 3,
      negativeMarking: 0,
      description: '100 Marks Descriptive Writing: 1 Essay (40 Marks / 400w), 1 Official Speech Précis (30 Marks / 30–40w from ~100–120w passage) & Reading Comprehension (30 Marks).',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 0,
          mcqDynamic: 0,
          descStatic: 2,
          descDynamic: 1,
          pyqCount: 0,
          batchFocus: 'Official RBI Grade B Paper II English Writing (RBI/SEBI Grade A/B toughness): Exactly 1 Central-Banking/Economic Essay (maxMarks: 40, wordLimit: 400), 1 Speech/Policy Précis with a strictly 100–120 word dense formal source text (maxMarks: 30, wordLimit: 40, target summary 30–40 words + apt title), and 1 Dense Economic Reading Comprehension with full passage and 5 analytical sub-questions (maxMarks: 30, wordLimit: 350)'
        }
      ]
    },
    {
      id: 'sub_finance',
      slug: 'finance',
      name: 'Paper III (Part A) · Finance',
      shortName: 'Paper III: Finance',
      accentColor: '#10B981',
      totalMarks: 50,
      durationMinutes: 60,
      questionCount: 17,
      mcqCount: 15,
      descCount: 2,
      negativeMarking: 0.25,
      description: '50 Marks (25 Objective [5×1m + 10×2m] + 25 Descriptive [1×10m + 1×15m]) covering Basel III, corporate finance numericals, derivatives & RBI circulars.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 8,
          mcqDynamic: 6,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 1,
          mcqOneMarkCount: 5,
          mcqTwoMarkCount: 10,
          batchFocus: 'Finance Objective Section (5 MCQs of 1 mark + 10 MCQs of 2 marks including 1 PYQ): Corporate Finance Numericals (WACC, YTM, Duration, DuPont, DSCR, Beta), Derivatives, Basel III CET-1, Financial Markets & 2024–2026 RBI Master Directions/CBDC'
        },
        {
          batchIndex: 2,
          mcqStatic: 0,
          mcqDynamic: 0,
          descStatic: 1,
          descDynamic: 1,
          pyqCount: 0,
          batchFocus: 'Finance Descriptive Section (1 question of 10 Marks / 400 words Static Financial Regulation/Markets Essay + 1 question of 15 Marks / 600 words Dynamic Financial Risk/Banking Supervision Case Dilemma)'
        }
      ]
    },
    {
      id: 'sub_management',
      slug: 'management',
      name: 'Paper III (Part B) · Management',
      shortName: 'Paper III: Mgmt',
      accentColor: '#F43F5E',
      totalMarks: 50,
      durationMinutes: 60,
      questionCount: 17,
      mcqCount: 15,
      descCount: 2,
      negativeMarking: 0.25,
      description: '50 Marks (25 Objective [5×1m + 10×2m] + 25 Descriptive [1×10m + 1×15m]) covering leadership, motivation, OB, HRD, communication & ethics.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 8,
          mcqDynamic: 6,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 1,
          mcqOneMarkCount: 5,
          mcqTwoMarkCount: 10,
          batchFocus: 'Management Objective Section (5 MCQs of 1 mark + 10 MCQs of 2 marks including 1 PYQ): Classical Motivation & Leadership Theories (Maslow, Herzberg, Vroom, Blake-Mouton), Organisational Behaviour, HRD, Communication Barriers, Corporate Governance Committees & Business Ethics'
        },
        {
          batchIndex: 2,
          mcqStatic: 0,
          mcqDynamic: 0,
          descStatic: 1,
          descDynamic: 1,
          pyqCount: 0,
          batchFocus: 'Management Descriptive Section (1 question of 10 Marks / 400 words Static Leadership/Motivation/HRD Essay + 1 question of 15 Marks / 600 words Dynamic Corporate Governance, Ethics & Organizational Change Case Dilemma)'
        }
      ]
    }
  ]
};

export const GRADE_A_PAPER_1_BLUEPRINT: FullPhaseBlueprint = {
  key: 'gradeAPaper1',
  examTrack: 'grade-a',
  id: 'full_grade_a_p1',
  slug: 'grade-a-paper-1-full',
  phase: 'Phase 1',
  title: 'Full-Length RBI Grade A Paper 1 (Objective CBT)',
  subtitle: 'Complete 170-question, 170-mark Objective CBT across Reasoning, Quantitative Aptitude & DI, English & General Awareness.',
  badge: 'PAPER 1 OBJECTIVE · 170 Qs · 170 MARKS',
  accentColor: '#0D47FF',
  totalMarks: 170,
  totalQuestions: 170,
  totalDurationMinutes: 135,
  negativeMarking: 0.33,
  negativeMarkingNote: '-1/3 (-0.33) mark penalty per wrong MCQ across all 4 sections',
  sections: [
    {
      id: 'sub_ga_reasoning',
      slug: 'grade-a-reasoning',
      name: 'Reasoning',
      shortName: 'Reasoning (50 Qs)',
      accentColor: '#06B6D4',
      totalMarks: 50,
      durationMinutes: 45,
      questionCount: 50,
      mcqCount: 50,
      descCount: 0,
      negativeMarking: 0.33,
      description: '50 MCQs featuring multi-variable puzzles, seating arrangements, syllogisms, input-output & critical reasoning.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 20,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Core Analytical Logic: Syllogisms & Reverse Syllogisms, Coded Inequalities, Coding-Decoding, Blood Relations & Direction Sense'
        },
        {
          batchIndex: 2,
          mcqStatic: 0,
          mcqDynamic: 20,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Complex Puzzles & Seating: Floor-with-Flat, Box/Scheduling, Circular & Linear Multi-Variable Seating Arrangements'
        },
        {
          batchIndex: 3,
          mcqStatic: 3,
          mcqDynamic: 3,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 4,
          batchFocus: 'Machine Input-Output, Critical Reasoning (Assumptions/Inferences/Course of Action), Data Sufficiency & 4 Official PYQs'
        }
      ]
    },
    {
      id: 'sub_ga_quant',
      slug: 'grade-a-quant',
      name: 'Quantitative Aptitude & DI',
      shortName: 'Quant & DI (50 Qs)',
      accentColor: '#6366F1',
      totalMarks: 50,
      durationMinutes: 45,
      questionCount: 50,
      mcqCount: 50,
      descCount: 0,
      negativeMarking: 0.33,
      description: '50 MCQs featuring 4 complete 5-question Data Interpretation sets (Pie, Bar, Line, Caselet & Mixed DI) plus arithmetic, series & quadratics.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 15,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Arithmetic Mastery: Percentage, Ratio, Partnership, Profit/Loss/Discount, SI/CI, Average, Mixture, Time-Work & TSD'
        },
        {
          batchIndex: 2,
          mcqStatic: 12,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 3,
          batchFocus: 'Algebra, Series & Sufficiency: Missing/Wrong Number Series, Quadratics, Quantity I vs II, Mensuration, P&C, Probability & 3 PYQs'
        },
        {
          batchIndex: 3,
          mcqStatic: 0,
          mcqDynamic: 10,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'EXACTLY 2 COMPLETE DI SETS (5 Linked MCQs Per Set = 10 Qs): Set 1 (Pie or Double Pie Chart), Set 2 (Vertical/Horizontal Bar Graph or Line Graph)'
        },
        {
          batchIndex: 4,
          mcqStatic: 0,
          mcqDynamic: 10,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'EXACTLY 2 COMPLETE DI SETS (5 Linked MCQs Per Set = 10 Qs): Set 1 (Paragraph Caselet DI), Set 2 (Mixed Combination DI: Table + Pie or Bar + Line)'
        }
      ]
    },
    {
      id: 'sub_ga_english',
      slug: 'grade-a-english',
      name: 'English Language',
      shortName: 'English (20 Qs)',
      accentColor: '#EC4899',
      totalMarks: 20,
      durationMinutes: 15,
      questionCount: 20,
      mcqCount: 20,
      descCount: 0,
      negativeMarking: 0.33,
      description: '20 MCQs testing reading comprehension, cloze passages, error spotting, para jumbles & contextual vocabulary.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 9,
          mcqDynamic: 9,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'Complete English Paper 1: Reading Comprehension inference & vocabulary, Error Detection, Phrase Replacement, Cloze Fillers, Para Jumbles & 2 PYQs'
        }
      ]
    },
    {
      id: 'sub_ga_ga',
      slug: 'grade-a-ga',
      name: 'General Awareness',
      shortName: 'GA (50 Qs)',
      accentColor: '#0D9488',
      totalMarks: 50,
      durationMinutes: 30,
      questionCount: 50,
      mcqCount: 50,
      descCount: 0,
      negativeMarking: 0.33,
      description: '50 MCQs covering banking & RBI awareness, last 6 months current affairs, Indian economy, schemes & static GK.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 18,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'Static Banking, RBI Functions, Financial Terms, National/International Institutions, Headquarters & Static GK + 2 PYQs'
        },
        {
          batchIndex: 2,
          mcqStatic: 0,
          mcqDynamic: 15,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 0,
          batchFocus: 'Recent Current Affairs (Last 6 Months): National & International Events, Appointments, Awards, Summits & Sports'
        },
        {
          batchIndex: 3,
          mcqStatic: 0,
          mcqDynamic: 13,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'Economy, Union Budget, Government Schemes, RBI Circulars, Global Indices & Reports + 2 Official PYQs'
        }
      ]
    }
  ]
};

export const GRADE_A_PAPER_2_BLUEPRINT: FullPhaseBlueprint = {
  key: 'gradeAPaper2',
  examTrack: 'grade-a',
  id: 'full_grade_a_p2',
  slug: 'grade-a-paper-2-full',
  phase: 'Phase 2',
  title: 'Full-Length RBI Grade A Paper 2 (English Writing)',
  subtitle: 'Complete 30-mark descriptive CBT: 2 Essays (10 Marks each) + 1 Précis Writing (10 Marks), typed on keyboard.',
  badge: 'PAPER 2 DESCRIPTIVE · 3 Qs · 30 MARKS',
  accentColor: '#8B5CF6',
  totalMarks: 30,
  totalQuestions: 3,
  totalDurationMinutes: 45,
  negativeMarking: 0,
  negativeMarkingNote: 'No negative marking · Descriptive keyboard-typed evaluation',
  sections: [
    {
      id: 'sub_ga_english_writing',
      slug: 'grade-a-english-writing',
      name: 'Paper 2 · English Writing Skills',
      shortName: 'Paper 2: Writing',
      accentColor: '#8B5CF6',
      totalMarks: 30,
      durationMinutes: 45,
      questionCount: 3,
      mcqCount: 0,
      descCount: 3,
      negativeMarking: 0,
      description: '2 Essays (10 Marks each, ~300–350 words) + 1 Précis (10 Marks, 30–40 words from a 100–120 word passage with apt title).',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 0,
          mcqDynamic: 0,
          descStatic: 2,
          descDynamic: 1,
          pyqCount: 0,
          batchFocus: 'Official RBI Grade A Paper 2 English Writing Skills (RBI/SEBI Grade A/B toughness): EXACTLY 2 Essay questions (each maxMarks: 10, wordLimit: 325 — one on Banking/Economy/Financial Inclusion, one on Society/Governance/Technology) AND 1 Précis Writing question (maxMarks: 10, wordLimit: 40, target summary 30–40 words + apt title) with a strictly 100–120 word dense formal source passage.'
        }
      ]
    }
  ]
};

export const GRADE_A_COMPLETE_CBT_BLUEPRINT: FullPhaseBlueprint = {
  key: 'gradeAComplete',
  examTrack: 'grade-a',
  id: 'full_grade_a_complete',
  slug: 'grade-a-complete-full',
  phase: 'Phase 1',
  title: 'Complete RBI Grade A CBT (Paper 1 + Paper 2)',
  subtitle: 'End-to-end 200-mark Online Written Exam combining Objective Paper 1 (170M / 135m) and Descriptive Paper 2 (30M / 45m).',
  badge: 'FULL WRITTEN CBT · 200 MARKS · 180 MINS',
  accentColor: '#0D9488',
  totalMarks: 200,
  totalQuestions: 173,
  totalDurationMinutes: 180,
  negativeMarking: 0.33,
  negativeMarkingNote: '-1/3 (-0.33) on wrong Paper 1 MCQs · 0 on Paper 2 Writing',
  sections: [
    ...GRADE_A_PAPER_1_BLUEPRINT.sections,
    ...GRADE_A_PAPER_2_BLUEPRINT.sections
  ]
};

export const SEBI_PHASE_1_BLUEPRINT: FullPhaseBlueprint = {
  key: 'sebiPhase1',
  examTrack: 'sebi-grade-a',
  id: 'full_sebi_p1',
  slug: 'sebi-phase-1-full',
  phase: 'Phase 1',
  title: 'Full-Length SEBI Grade A Phase I Exam',
  subtitle: 'Complete 200-mark Online Screening CBT: Paper 1 (80 Qs / 100M / 60m) + Paper 2 Specialist (50 Qs × 2M = 100M / 40m).',
  badge: 'PHASE I SCREENING · 130 Qs · 200 MARKS',
  accentColor: '#0D47FF',
  totalMarks: 200,
  totalQuestions: 130,
  totalDurationMinutes: 100,
  negativeMarking: 0.25,
  negativeMarkingNote: '-1/4th mark penalty per wrong MCQ across Paper 1 (1.25M/Q) & Paper 2 (2M/Q)',
  sections: [
    {
      id: 'sub_sebi_ga',
      slug: 'sebi-ga',
      name: 'General Awareness',
      shortName: 'GA (20 Qs)',
      accentColor: '#0D9488',
      totalMarks: 25,
      durationMinutes: 15,
      questionCount: 20,
      mcqCount: 20,
      descCount: 0,
      negativeMarking: 0.25,
      description: '20 MCQs (1.25M each) covering SEBI Acts, securities market circulars, economy & last 6 months current affairs.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 9,
          mcqDynamic: 9,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'SEBI Phase I Paper 1 General Awareness (maxMarks: 1.25 each): SEBI Act 1992, SCRA, Depositories, recent SEBI circulars (LODR/ICDR/MF/REIT), Union Budget & 2 PYQs'
        }
      ]
    },
    {
      id: 'sub_sebi_english',
      slug: 'sebi-english',
      name: 'English Language',
      shortName: 'English (20 Qs)',
      accentColor: '#EC4899',
      totalMarks: 25,
      durationMinutes: 15,
      questionCount: 20,
      mcqCount: 20,
      descCount: 0,
      negativeMarking: 0.25,
      description: '20 MCQs (1.25M each) covering financial reading comprehension, cloze, error detection & para jumbles.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 9,
          mcqDynamic: 9,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'SEBI Phase I Paper 1 English Language (maxMarks: 1.25 each): Reading Comprehension inference, Error Spotting, Phrase Replacement, Double Fillers, Para Jumbles & 2 PYQs'
        }
      ]
    },
    {
      id: 'sub_sebi_quant',
      slug: 'sebi-quant',
      name: 'Quantitative Aptitude',
      shortName: 'Quant (20 Qs)',
      accentColor: '#6366F1',
      totalMarks: 25,
      durationMinutes: 15,
      questionCount: 20,
      mcqCount: 20,
      descCount: 0,
      negativeMarking: 0.25,
      description: '20 MCQs (1.25M each) including 2 complete 5-question DI sets plus arithmetic, quadratics & series.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 9,
          mcqDynamic: 9,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'SEBI Phase I Paper 1 Quant (maxMarks: 1.25 each): 10 Arithmetic/Quadratic/Series/Probability Qs (incl. 2 PYQs) + 2 complete 5-question DI sets (Pie/Bar/Line/Caselet)'
        }
      ]
    },
    {
      id: 'sub_sebi_reasoning',
      slug: 'sebi-reasoning',
      name: 'Reasoning Aptitude',
      shortName: 'Reasoning (20 Qs)',
      accentColor: '#06B6D4',
      totalMarks: 25,
      durationMinutes: 15,
      questionCount: 20,
      mcqCount: 20,
      descCount: 0,
      negativeMarking: 0.25,
      description: '20 MCQs (1.25M each) testing floor/seating puzzles, syllogisms, coded inequalities & critical reasoning.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 9,
          mcqDynamic: 9,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 2,
          batchFocus: 'SEBI Phase I Paper 1 Reasoning (maxMarks: 1.25 each): Multi-variable seating/floor puzzles, reverse syllogisms, coded inequalities, coding-decoding, blood relations & 2 PYQs'
        }
      ]
    },
    {
      id: 'sub_sebi_commerce',
      slug: 'sebi-commerce',
      name: 'Paper 2 · Commerce & Accountancy',
      shortName: 'Commerce (9 Qs)',
      accentColor: '#0EA5E9',
      totalMarks: 18,
      durationMinutes: 7,
      questionCount: 9,
      mcqCount: 9,
      descCount: 0,
      negativeMarking: 0.25,
      description: '9 MCQs × 2 Marks covering Ind AS, cash flows, share capital, buyback, ESOPs & ratio numericals.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 5,
          mcqDynamic: 3,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 1,
          mcqOneMarkCount: 0,
          mcqTwoMarkCount: 9,
          batchFocus: 'SEBI Paper 2 Commerce & Accountancy (ALL maxMarks: 2): Ind AS (2, 7, 12, 115, 116), Share Capital/Forfeiture/Buyback, ESOPs, Cash Flow numericals & Financial Ratios'
        }
      ]
    },
    {
      id: 'sub_sebi_management',
      slug: 'sebi-management',
      name: 'Paper 2 · Management',
      shortName: 'Mgmt (8 Qs)',
      accentColor: '#F43F5E',
      totalMarks: 16,
      durationMinutes: 6,
      questionCount: 8,
      mcqCount: 8,
      descCount: 0,
      negativeMarking: 0.25,
      description: '8 MCQs × 2 Marks (separate from Finance): Leadership, motivation, HRD, communication & governance.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 5,
          mcqDynamic: 2,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 1,
          mcqOneMarkCount: 0,
          mcqTwoMarkCount: 8,
          batchFocus: 'SEBI Paper 2 Management (ALL maxMarks: 2, SEPARATE FROM FINANCE): Maslow/Herzberg/Vroom/Alderfer/McClelland, Fiedler/Blake-Mouton, HRD, Communication Barriers & Corporate Governance'
        }
      ]
    },
    {
      id: 'sub_sebi_finance',
      slug: 'sebi-finance',
      name: 'Paper 2 · Finance',
      shortName: 'Finance (8 Qs)',
      accentColor: '#10B981',
      totalMarks: 16,
      durationMinutes: 7,
      questionCount: 8,
      mcqCount: 8,
      descCount: 0,
      negativeMarking: 0.25,
      description: '8 MCQs × 2 Marks (separate from Management): Capital markets, derivatives, corporate finance & RBI/SEBI.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 4,
          mcqDynamic: 3,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 1,
          mcqOneMarkCount: 0,
          mcqTwoMarkCount: 8,
          batchFocus: 'SEBI Paper 2 Finance (ALL maxMarks: 2, SEPARATE FROM MANAGEMENT): Financial Markets, Derivatives, Bond YTM/WACC/CAPM numericals, RBI/SEBI/PFRDA/IRDAI, Basel III & Public Finance'
        }
      ]
    },
    {
      id: 'sub_sebi_costing',
      slug: 'sebi-costing',
      name: 'Paper 2 · Costing',
      shortName: 'Costing (8 Qs)',
      accentColor: '#D97706',
      totalMarks: 16,
      durationMinutes: 7,
      questionCount: 8,
      mcqCount: 8,
      descCount: 0,
      negativeMarking: 0.25,
      description: '8 MCQs × 2 Marks covering EOQ, process costing, BEP/marginal costing, variances, budgets & lean systems.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 5,
          mcqDynamic: 2,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 1,
          mcqOneMarkCount: 0,
          mcqTwoMarkCount: 8,
          batchFocus: 'SEBI Paper 2 Costing (ALL maxMarks: 2): EOQ, Process Costing/Equivalent Units, Marginal Costing (BEP/PV/MoS), Material/Labour Variances, Flexible/ZBB Budgets, ABC & Lean (JIT/Kaizen/Six Sigma)'
        }
      ]
    },
    {
      id: 'sub_sebi_companies_act',
      slug: 'sebi-companies-act',
      name: 'Paper 2 · Companies Act',
      shortName: 'Law (9 Qs)',
      accentColor: '#7C3AED',
      totalMarks: 18,
      durationMinutes: 7,
      questionCount: 9,
      mcqCount: 9,
      descCount: 0,
      negativeMarking: 0.25,
      description: '9 MCQs × 2 Marks on Companies Act 2013 Chapters III, IV, VIII, X, XI, XII, XIII & XXVII.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 6,
          mcqDynamic: 2,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 1,
          mcqOneMarkCount: 0,
          mcqTwoMarkCount: 9,
          batchFocus: 'SEBI Paper 2 Companies Act 2013 (ALL maxMarks: 2): Exact sections & statutory thresholds from Chapters III, IV, VIII, X, XI, XII, XIII & XXVII (NCLT/NCLAT)'
        }
      ]
    },
    {
      id: 'sub_sebi_economics',
      slug: 'sebi-economics',
      name: 'Paper 2 · Economics',
      shortName: 'Econ (8 Qs)',
      accentColor: '#F59E0B',
      totalMarks: 16,
      durationMinutes: 6,
      questionCount: 8,
      mcqCount: 8,
      descCount: 0,
      negativeMarking: 0.25,
      description: '8 MCQs × 2 Marks covering elasticity, market structures, Keynesian multiplier, IS-LM, inflation & BoP.',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 5,
          mcqDynamic: 2,
          descStatic: 0,
          descDynamic: 0,
          pyqCount: 1,
          mcqOneMarkCount: 0,
          mcqTwoMarkCount: 8,
          batchFocus: 'SEBI Paper 2 Economics (ALL maxMarks: 2): Demand/Supply Elasticity, Indifference Curves, Monopoly/Oligopoly, National Income, Keynesian Multiplier, IS-LM, Phillips Curve, Business Cycles & BoP/FX'
        }
      ]
    }
  ]
};

export const SEBI_PHASE_2_BLUEPRINT: FullPhaseBlueprint = {
  key: 'sebiPhase2',
  examTrack: 'sebi-grade-a',
  id: 'full_sebi_p2',
  slug: 'sebi-phase-2-full',
  phase: 'Phase 2',
  title: 'Full-Length SEBI Grade A Phase II Exam',
  subtitle: 'Complete 200-mark Mains selection battery (85% final merit): Paper 1 Descriptive English (100M / 60m) + Paper 2 Specialist Objective (50 Qs × 2M = 100M / 40m).',
  badge: 'PHASE II MAINS · 53 Qs · 200 MARKS',
  accentColor: '#8B5CF6',
  totalMarks: 200,
  totalQuestions: 53,
  totalDurationMinutes: 100,
  negativeMarking: 0.25,
  negativeMarkingNote: '0 penalty on Paper 1 Writing · -1/4th (-0.50 on 2M) on Paper 2 MCQs',
  sections: [
    {
      id: 'sub_sebi_english_writing',
      slug: 'sebi-english-writing',
      name: 'Paper 1 · English Writing Skills',
      shortName: 'Paper 1: Writing',
      accentColor: '#8B5CF6',
      totalMarks: 100,
      durationMinutes: 60,
      questionCount: 3,
      mcqCount: 0,
      descCount: 3,
      negativeMarking: 0,
      description: '100 Marks Descriptive CBT: Essay (30M / ~275w) + Précis (30M / 30–40w from 100–120w passage) + Reading Comprehension (40M / 5 sub-questions).',
      batches: [
        {
          batchIndex: 1,
          mcqStatic: 0,
          mcqDynamic: 0,
          descStatic: 2,
          descDynamic: 1,
          pyqCount: 0,
          batchFocus: 'Official SEBI Grade A Phase II Paper 1 Descriptive English (RBI/SEBI Grade A/B toughness): EXACTLY 1 Essay (maxMarks: 30, wordLimit: 275 on capital markets/ESG/AI/governance), 1 Précis Writing (maxMarks: 30, wordLimit: 40, target summary 30–40 words + apt title) with a STRICTLY 100–120 word dense formal passage, and 1 Reading Comprehension with dense financial/regulatory passage & 5 analytical sub-questions (maxMarks: 40, wordLimit: 350)'
        }
      ]
    },
    ...SEBI_PHASE_1_BLUEPRINT.sections.slice(4)
  ]
};

export const FULL_PHASE_BLUEPRINTS: Record<FullPhaseBlueprintKey, FullPhaseBlueprint> = {
  phase1: FULL_PHASE_1_BLUEPRINT,
  phase2: FULL_PHASE_2_BLUEPRINT,
  gradeAPaper1: GRADE_A_PAPER_1_BLUEPRINT,
  gradeAPaper2: GRADE_A_PAPER_2_BLUEPRINT,
  gradeAComplete: GRADE_A_COMPLETE_CBT_BLUEPRINT,
  sebiPhase1: SEBI_PHASE_1_BLUEPRINT,
  sebiPhase2: SEBI_PHASE_2_BLUEPRINT
};

export function getFullPhaseDisplayMeta(slug?: string, name?: string) {
  if (slug === 'phase-1-full') {
    return {
      name: name || 'Full-Length Phase 1 Mock',
      accentColor: '#0D47FF',
      icon: 'Compass',
      phase: 'Phase 1' as const
    };
  }
  if (slug === 'phase-2-full') {
    return {
      name: name || 'Full-Length Phase 2 Mock',
      accentColor: '#8B5CF6',
      icon: 'Award',
      phase: 'Phase 2' as const
    };
  }
  if (slug === 'grade-a-paper-1-full') {
    return {
      name: name || 'Full-Length Grade A Paper 1',
      accentColor: '#0D47FF',
      icon: 'Compass',
      phase: 'Phase 1' as const
    };
  }
  if (slug === 'grade-a-paper-2-full') {
    return {
      name: name || 'Full-Length Grade A Paper 2',
      accentColor: '#8B5CF6',
      icon: 'PenTool',
      phase: 'Phase 2' as const
    };
  }
  if (slug === 'grade-a-complete-full') {
    return {
      name: name || 'Complete Grade A CBT (200M)',
      accentColor: '#0D9488',
      icon: 'Award',
      phase: 'Phase 1' as const
    };
  }
  if (slug === 'sebi-phase-1-full') {
    return {
      name: name || 'Full-Length SEBI Phase I Mock',
      accentColor: '#0D47FF',
      icon: 'Scale',
      phase: 'Phase 1' as const
    };
  }
  if (slug === 'sebi-phase-2-full') {
    return {
      name: name || 'Full-Length SEBI Phase II Mock',
      accentColor: '#8B5CF6',
      icon: 'Award',
      phase: 'Phase 2' as const
    };
  }
  return null;
}
