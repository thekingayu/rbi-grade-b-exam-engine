import { Subject } from '../types';
import { SyllabusSectionItem } from './gradeASubjects';

export const SEBI_INITIAL_SUBJECTS: Subject[] = [
  // Phase 1 — Paper 1 Objective CBT (80 Qs / 100 Marks / 60 mins / -0.25 negative marking)
  {
    id: 'sub_sebi_ga',
    slug: 'sebi-ga',
    name: 'General Awareness',
    phase: 'Phase 1',
    examTrack: 'sebi-grade-a',
    accentColor: '#0D9488',
    icon: 'Brain',
    totalMarks: 25,
    durationMinutes: 15,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 20,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Static Capital Markets, SEBI & Economy',
      primaryMcqSubtext: 'SEBI Act 1992, SCRA, Depositories Act, market infrastructure institutions & static GK',
      secondaryMcqLabel: 'Current Affairs & Financial Markets (2024–2026)',
      secondaryMcqSubtext: 'Recent SEBI circulars, IPO/mutual fund reforms, Budget, global indices & market updates',
      fullMock: { mcqStatic: 9, mcqDynamic: 9, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 15 },
      sectional: { mcqStatic: 7, mcqDynamic: 7, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 12 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 10 }
    },
    categories: ['Capital Market GA', 'SEBI Circulars', 'Current Affairs', 'Economy & Budget', 'Static GK'],
    syllabusTopics: [
      'Securities Market Awareness (SEBI Act 1992, SCRA 1956, Depositories Act 1996, MIIs)',
      'Recent SEBI Circulars & Regulatory Updates (LODR, ICDR, Mutual Funds, REITs/InvITs)',
      'Current Affairs (Last 6 Months: Financial Sector, National, International & Summits)',
      'Indian Economy, Union Budget & Macroeconomic Indicators',
      'Reports, Indices, Committees & Financial Institutions (IOSCO, IMF, RBI, IFSCA)'
    ],
    description: 'Phase I Paper 1 (20 Qs · 25 Marks · 15 min): Special emphasis on securities markets, SEBI circulars, financial current affairs & static GK.'
  },
  {
    id: 'sub_sebi_english',
    slug: 'sebi-english',
    name: 'English Language',
    phase: 'Phase 1',
    examTrack: 'sebi-grade-a',
    accentColor: '#EC4899',
    icon: 'BookOpen',
    totalMarks: 25,
    durationMinutes: 15,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 20,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Grammar, Vocabulary & Cloze Mechanics',
      primaryMcqSubtext: 'Error detection, phrase replacement, word swap, connectors & double fillers',
      secondaryMcqLabel: 'Reading Comprehension & Para Jumbles',
      secondaryMcqSubtext: 'Financial/regulatory passage inference, tone, vocabulary-in-context & sentence rearrangement',
      fullMock: { mcqStatic: 9, mcqDynamic: 9, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 15 },
      sectional: { mcqStatic: 7, mcqDynamic: 6, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 12 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 10 }
    },
    categories: ['Reading Comprehension', 'Cloze Test', 'Error Detection', 'Para Jumbles', 'Vocabulary'],
    syllabusTopics: [
      'Reading Comprehension (Financial, Corporate & Regulatory Editorials)',
      'Cloze Test & Contextual Fillers (Single & Double Blank)',
      'Error Detection & Sentence Improvement (Parallelism, Modifiers, Subjunctive)',
      'Para Jumbles & Paragraph Completion',
      'Phrase Replacement, Word Swap & Sentence Connectors',
      'Vocabulary, Synonyms, Antonyms & Idioms'
    ],
    description: 'Phase I Paper 1 (20 Qs · 25 Marks · 15 min): Precision reading inference, syntactic accuracy & business vocabulary with -0.25 negative marking.'
  },
  {
    id: 'sub_sebi_quant',
    slug: 'sebi-quant',
    name: 'Quantitative Aptitude',
    phase: 'Phase 1',
    examTrack: 'sebi-grade-a',
    accentColor: '#6366F1',
    icon: 'Calculator',
    totalMarks: 25,
    durationMinutes: 15,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 20,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Commercial Arithmetic, Algebra & Number Series',
      primaryMcqSubtext: 'Quadratics, missing/wrong series, ratio, profit-loss, SI/CI, time-work, TSD & probability',
      secondaryMcqLabel: 'Data Interpretation Sets (5 Qs Per Set)',
      secondaryMcqSubtext: 'Pie, bar, line, table, caselet & mixed DI sets with 5 linked MCQs each',
      fullMock: { mcqStatic: 9, mcqDynamic: 9, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 15 },
      sectional: { mcqStatic: 7, mcqDynamic: 7, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 12 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Data Interpretation', 'Commercial Arithmetic', 'Quadratic Equations', 'Number Series'],
    syllabusTopics: [
      'Data Interpretation & Caselets (Pie, Bar, Line, Table & Mixed DI)',
      'Number Series (Missing & Wrong Number Patterns)',
      'Quadratic Equations & Quantity Comparison (Q1 vs Q2)',
      'Percentage, Ratio, Proportion, Partnership & Averages',
      'Profit, Loss, Discount, Simple & Compound Interest',
      'Time, Work, Pipes, TSD, Boats & Streams',
      'Mensuration, Permutation, Combination & Probability'
    ],
    description: 'Phase I Paper 1 (20 Qs · 25 Marks · 15 min): Speed arithmetic, algebra, and multi-set Data Interpretation with -0.25 negative marking.'
  },
  {
    id: 'sub_sebi_reasoning',
    slug: 'sebi-reasoning',
    name: 'Reasoning Aptitude',
    phase: 'Phase 1',
    examTrack: 'sebi-grade-a',
    accentColor: '#06B6D4',
    icon: 'Compass',
    totalMarks: 25,
    durationMinutes: 15,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 20,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Core Logic & Analytical Reasoning',
      primaryMcqSubtext: 'Syllogisms, coded inequalities, coding-decoding, blood relations & direction sense',
      secondaryMcqLabel: 'Puzzles, Seating & Critical Reasoning',
      secondaryMcqSubtext: 'Floor/flat, circular/linear seating, scheduling & statement-assumption/inference',
      fullMock: { mcqStatic: 9, mcqDynamic: 9, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 15 },
      sectional: { mcqStatic: 7, mcqDynamic: 7, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 12 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Puzzles & Seating', 'Syllogism', 'Coding-Decoding', 'Inequality', 'Logical Reasoning'],
    syllabusTopics: [
      'Puzzles & Seating Arrangements (Floor, Flat, Box, Circular & Linear)',
      'Syllogism & Reverse Syllogism (Only a few, Definite & Possibility)',
      'Coding-Decoding & Alphanumeric Series',
      'Coded Inequalities & Order/Ranking',
      'Blood Relations & Direction Sense',
      'Machine Input-Output & Data Sufficiency',
      'Critical Reasoning (Assumptions, Arguments, Inferences & Course of Action)'
    ],
    description: 'Phase I Paper 1 (20 Qs · 25 Marks · 15 min): Structured puzzles, seating arrangements, and analytical reasoning with -0.25 negative marking.'
  },

  // Phase 2 — Specialist Papers (Tested in Phase I Paper 2 [100M/40m] & Phase II Paper 2 [100M/40m]) + Descriptive English (100M/60m)
  {
    id: 'sub_sebi_commerce',
    slug: 'sebi-commerce',
    name: 'Commerce & Accountancy',
    phase: 'Phase 2',
    examTrack: 'sebi-grade-a',
    accentColor: '#0EA5E9',
    icon: 'FileSpreadsheet',
    totalMarks: 30,
    durationMinutes: 25,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 15,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Accounting Standards, Ind AS & Journal Concepts',
      primaryMcqSubtext: 'Cash flows, inventories (Ind AS 2), revenue (Ind AS 115), leases (Ind AS 116) & PPE',
      secondaryMcqLabel: 'Share Capital, Buyback, ESOPs & Ratio Numericals',
      secondaryMcqSubtext: 'Forfeiture/reissue, bonus/rights, redemption, ESOP accounting & financial ratios',
      fullMock: { mcqStatic: 9, mcqDynamic: 4, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 20 },
      sectional: { mcqStatic: 7, mcqDynamic: 3, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 15 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Accounting Standards', 'Share Capital', 'Financial Statements', 'Cash Flow', 'Ratio Analysis'],
    syllabusTopics: [
      'Accounting as a Financial Information System & Accounting Principles',
      'Accounting Standards (AS & Ind AS: Inventories, Cash Flow, Revenue, Taxes, EPS, Leases, Financial Instruments)',
      'Cash Flow Statement (Indirect & Direct Method Numericals)',
      'Financial Statement Analysis (Liquidity, Solvency, Profitability & Turnover Ratios)',
      'Accounting for Share Capital Transactions (Issue, Forfeiture, Reissue, Bonus, Rights, Buyback)',
      'Employees Stock Option Plan (ESOP) & Redemption of Preference Shares / Debentures',
      'Preparation of Final Accounts for Companies (Schedule III Balance Sheet & P&L)'
    ],
    description: 'Phase I & II Paper 2 Specialist: High-yield Ind AS, corporate accounting, share capital, ESOPs & ratio numericals (-0.25 penalty).'
  },
  {
    id: 'sub_sebi_management',
    slug: 'sebi-management',
    name: 'Management',
    phase: 'Phase 2',
    examTrack: 'sebi-grade-a',
    accentColor: '#F43F5E',
    icon: 'Briefcase',
    totalMarks: 30,
    durationMinutes: 25,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 15,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Leadership, Motivation & OB Theories',
      primaryMcqSubtext: 'Maslow, Herzberg, McGregor, Vroom, Alderfer, Blake-Mouton, Fiedler & Hersey-Blanchard',
      secondaryMcqLabel: 'HRD, Communication & Corporate Governance',
      secondaryMcqSubtext: 'HRD subsystems, performance appraisal, communication barriers, ethics & Kotak committee norms',
      fullMock: { mcqStatic: 9, mcqDynamic: 4, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 20 },
      sectional: { mcqStatic: 7, mcqDynamic: 3, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 15 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['General Management', 'Leadership', 'Motivation', 'HRD', 'Communication', 'Governance'],
    syllabusTopics: [
      'Management: Nature, Scope, Planning, Organizing, Staffing, Directing & Controlling',
      'Leadership: Traits, Styles & Theories (Fiedler, Blake-Mouton, Transformational, Situational)',
      'Human Resource Development (HRD Goals, Career Planning, Training & Appraisal Methods)',
      'Motivation, Morale & Incentives (Maslow, Herzberg, McClelland, Vroom, Equity, ERG, McGregor)',
      'Communication: Steps, Channels, Barriers & Role of Information Technology',
      'Organisational Behaviour, Conflict Management & Role of a Manager',
      'Corporate Governance & Business Ethics (Role of Board, Independent Directors, Committees)'
    ],
    description: 'Dedicated Management subject (kept separate from Finance): Leadership, motivation, HRD, OB, communication & governance (-0.25 penalty).'
  },
  {
    id: 'sub_sebi_finance',
    slug: 'sebi-finance',
    name: 'Finance',
    phase: 'Phase 2',
    examTrack: 'sebi-grade-a',
    accentColor: '#10B981',
    icon: 'Landmark',
    totalMarks: 30,
    durationMinutes: 25,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 15,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Financial Markets, Institutions & Risk',
      primaryMcqSubtext: 'Money/capital markets, primary/secondary reforms, RBI/SEBI/PFRDA/IRDAI, Basel III & NPAs',
      secondaryMcqLabel: 'Derivatives, Corporate Finance & Numericals',
      secondaryMcqSubtext: 'Forwards, futures, options, swaps, bond yields, duration, WACC, CAPM & financial inclusion',
      fullMock: { mcqStatic: 8, mcqDynamic: 5, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 20 },
      sectional: { mcqStatic: 6, mcqDynamic: 4, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 15 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Financial System', 'Financial Markets', 'Derivatives', 'Corporate Finance', 'Public Finance', 'Risk'],
    syllabusTopics: [
      'Financial System: Role of RBI, SEBI, IRDAI, PFRDA, NABARD, SIDBI, EXIM, NHB & NaBFID',
      'Financial Markets: Primary & Secondary Equity, Bond, Money, Forex & Commodity Markets',
      'Derivatives: Forwards, Futures, Options, Swaps & Hedging/Arbitrage Payoffs',
      'Corporate Finance Numericals: Time Value of Money, Bond Valuation, YTM, WACC, CAPM & Leverage',
      'Risk Management, Basel Norms, Alternate Sources of Finance & PPP',
      'Financial Inclusion, FinTech, Digital Payments, CBDC & Corporate Governance in Banking',
      'Public Finance: Direct/Indirect Taxes, GST, Fiscal Policy, FRBM & Union Budget',
      'Inflation: CPI, WPI, Trends, Causes & Monetary Control Measures'
    ],
    description: 'Dedicated Finance subject (kept separate from Management): Securities markets, derivatives, corporate finance, RBI/SEBI & public finance (-0.25 penalty).'
  },
  {
    id: 'sub_sebi_costing',
    slug: 'sebi-costing',
    name: 'Costing',
    phase: 'Phase 2',
    examTrack: 'sebi-grade-a',
    accentColor: '#D97706',
    icon: 'DollarSign',
    totalMarks: 30,
    durationMinutes: 25,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 15,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Cost Systems, Marginal & Standard Costing',
      primaryMcqSubtext: 'EOQ, job/batch/contract/process costing, ABC, BEP, CVP & variance analysis numericals',
      secondaryMcqLabel: 'Budgetary Control, Lean & Modern Costing',
      secondaryMcqSubtext: 'Flexible/master budgets, zero-based budgeting, JIT, Kaizen, Six Sigma, TPM & value chain',
      fullMock: { mcqStatic: 9, mcqDynamic: 4, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 20 },
      sectional: { mcqStatic: 7, mcqDynamic: 3, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 15 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Marginal Costing', 'Standard Costing', 'Process Costing', 'Budgetary Control', 'Lean Systems'],
    syllabusTopics: [
      'Overview of Cost & Management Accounting (Cost Classification, Cost Sheet, Inventory & EOQ)',
      'Methods of Costing: Unit, Job, Batch, Contract, Process (Normal/Abnormal Loss, Equivalent Units), Service & Joint/By-Products',
      'Basics of Cost Control & Analysis: Marginal Costing (BEP, P/V Ratio, Margin of Safety, Key Factor)',
      'Standard Costing & Variance Analysis (Material, Labour, Overhead & Sales Variances)',
      'Budget & Budgetary Control (Fixed, Flexible, Cash, Master & Zero-Based Budgeting)',
      'Activity-Based Costing (ABC) & Cost Drivers',
      'Lean System & Innovation: JIT, Kaizen, 5S, TPM, Cellular Manufacturing, Six Sigma & Value Chain Analysis'
    ],
    description: 'Phase I & II Paper 2 Specialist: High-precision BEP, variance, process costing, EOQ, budgets & modern lean manufacturing systems (-0.25 penalty).'
  },
  {
    id: 'sub_sebi_companies_act',
    slug: 'sebi-companies-act',
    name: 'Companies Act',
    phase: 'Phase 2',
    examTrack: 'sebi-grade-a',
    accentColor: '#7C3AED',
    icon: 'Scale',
    totalMarks: 30,
    durationMinutes: 25,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 15,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Statutory Chapters & Section Numbers (2013 Act)',
      primaryMcqSubtext: 'Chapters III, IV, VIII, X, XI, XII, XIII & XXVII — thresholds, timelines, quorums & penalties',
      secondaryMcqLabel: 'Case Scenarios, Amendments & NCLT/NCLAT',
      secondaryMcqSubtext: 'Applied board compliance, director disqualification, audit rotation & tribunal procedures',
      fullMock: { mcqStatic: 9, mcqDynamic: 4, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 20 },
      sectional: { mcqStatic: 7, mcqDynamic: 3, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 15 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Chapter III & IV', 'Dividends & Auditors', 'Directors & Board', 'KMP Remuneration', 'NCLT & NCLAT'],
    syllabusTopics: [
      'Chapter III: Prospectus and Allotment of Securities (Sections 23–42, Red Herring, Shelf, Private Placement)',
      'Chapter IV: Share Capital and Debentures (Sections 43–72, Sweat Equity, Buyback, DRR, Voting Rights)',
      'Chapter VIII: Declaration and Payment of Dividend (Sections 123–127, IEPF, Unpaid Dividend)',
      'Chapter X: Audit and Auditors (Sections 139–148, Rotation, Disqualifications, CARO, Cost Audit)',
      'Chapter XI: Appointment and Qualifications of Directors (Sections 149–172, Independent, Woman, DIN, Vacation)',
      'Chapter XII: Meetings of Board and Its Powers (Sections 173–195, Quorum, Audit/NRC/SRC/CSR Committees, Loans)',
      'Chapter XIII: Appointment & Remuneration of Managerial Personnel (Sections 196–205, KMP, Managerial Limits)',
      'Chapter XXVII: National Company Law Tribunal & Appellate Tribunal (Sections 407–434, Constitution & Appeals)'
    ],
    description: 'Phase I & II Paper 2 Specialist: Exact Companies Act 2013 sections, statutory thresholds, board meetings, auditors & NCLT/NCLAT (-0.25 penalty).'
  },
  {
    id: 'sub_sebi_economics',
    slug: 'sebi-economics',
    name: 'Economics',
    phase: 'Phase 2',
    examTrack: 'sebi-grade-a',
    accentColor: '#F59E0B',
    icon: 'Globe',
    totalMarks: 30,
    durationMinutes: 25,
    negativeMarking: 0.25,
    questionTypeMix: {
      mcq: true,
      descriptive: false,
      defaultMcqCount: 15,
      defaultDescCount: 0
    },
    questionCategories: {
      primaryMcqLabel: 'Microeconomics, Market Structures & Macro Theory',
      primaryMcqSubtext: 'Demand-supply elasticity, indifference curves, monopoly/oligopoly, IS-LM, multiplier & Keynesian models',
      secondaryMcqLabel: 'Monetary/Fiscal Policy, BoP, FX & Trade',
      secondaryMcqSubtext: 'Phillips curve, inflation, national income identities, BoP accounts, exchange rates & WTO/IMF',
      fullMock: { mcqStatic: 9, mcqDynamic: 4, descStatic: 0, descDynamic: 0, pyqCount: 2, durationMinutes: 20 },
      sectional: { mcqStatic: 7, mcqDynamic: 3, descStatic: 0, descDynamic: 0, pyqCount: 1, durationMinutes: 15 },
      topicDrill: { mcqStatic: 10, mcqDynamic: 0, descStatic: 0, descDynamic: 0, pyqCount: 0, durationMinutes: 12 }
    },
    categories: ['Demand & Supply', 'Market Structures', 'National Income', 'IS-LM & Keynes', 'Inflation', 'BoP & Forex'],
    syllabusTopics: [
      'Demand & Supply Analysis: Elasticity, Consumer Behaviour, Utility & Indifference Curves',
      'Production, Cost Curves & Market Structures (Perfect Competition, Monopoly, Oligopoly, Game Theory)',
      'National Income: Concepts, Measurement (GDP/GNP/NNP), Circular Flow & Real vs Nominal',
      'Classical & Keynesian Approach Determination of Output and Employment (Multiplier & Accelerator)',
      'Consumption Function, Investment Function, Marginal Efficiency of Capital & Accelerator',
      'Demand & Supply for Money, IS-LM Model, Inflation & Phillips Curve',
      'Business Cycles, Balance of Payments (Current/Capital Account) & Foreign Exchange Markets',
      'Monetary & Fiscal Policy, Non-Banking Financial Institutions & External Sector'
    ],
    description: 'Phase I & II Paper 2 Specialist: Core microeconomics, Keynesian/IS-LM macro theory, inflation, business cycles & BoP (-0.25 penalty).'
  },
  {
    id: 'sub_sebi_english_writing',
    slug: 'sebi-english-writing',
    name: 'English Writing Skills',
    phase: 'Phase 2',
    examTrack: 'sebi-grade-a',
    accentColor: '#8B5CF6',
    icon: 'PenTool',
    totalMarks: 100,
    durationMinutes: 60,
    negativeMarking: 0,
    questionTypeMix: {
      mcq: false,
      descriptive: true,
      defaultMcqCount: 0,
      defaultDescCount: 3
    },
    questionCategories: {
      primaryMcqLabel: 'Structure & Tone MCQs',
      primaryMcqSubtext: 'Coherence and formal regulatory expression',
      secondaryMcqLabel: 'Editorial Register MCQs',
      secondaryMcqSubtext: 'Capital markets & economic vocabulary',
      primaryDescLabel: 'Essay (30M) & Précis Writing (30M)',
      primaryDescSubtext: '1 structured Essay (~250–300w) + 1 crisp 30–40w Précis (with apt title) from a dense 100–120w SEBI/RBI-calibre passage',
      secondaryDescLabel: 'Reading Comprehension (40 Marks)',
      secondaryDescSubtext: '5 analytical descriptive sub-questions based on a dense financial/corporate editorial passage',
      fullMock: { mcqStatic: 0, mcqDynamic: 0, descStatic: 2, descDynamic: 1, pyqCount: 0, durationMinutes: 60 },
      sectional: { mcqStatic: 0, mcqDynamic: 0, descStatic: 1, descDynamic: 1, pyqCount: 0, durationMinutes: 40 },
      topicDrill: { mcqStatic: 0, mcqDynamic: 0, descStatic: 1, descDynamic: 0, pyqCount: 0, durationMinutes: 20 }
    },
    categories: ['Essay Writing', 'Precis Writing', 'Reading Comprehension'],
    syllabusTopics: [
      'Essay Writing (30 Marks · ~250–300 words on securities markets, ESG, AI in finance, governance & economy)',
      'Précis Writing (30 Marks · 30–40 word summary + apt title from a dense 100–120 word RBI/SEBI-calibre passage)',
      'Reading Comprehension (40 Marks · 5 descriptive inference questions on dense corporate/financial prose)'
    ],
    description: 'Phase II Paper 1 (3 Qs · 100 Marks · 60 min): Keyboard-typed descriptive paper — Essay (30M) + Précis (30M, 100–120w→30–40w) + RC (40M). No negative marking.'
  }
];

export const SEBI_SYLLABUS_SECTIONS: SyllabusSectionItem[] = [
  {
    code: 'P1-GA',
    title: 'General Awareness (Phase I Paper 1)',
    phase: 'Phase 1',
    questionsOrMarks: '20 Questions / 25 Marks',
    duration: '15 Minutes',
    nature: 'Objective CBT (-0.25 Negative Marking)',
    subjectSlug: 'sebi-ga',
    keyReports: ['SEBI Annual Report', 'Union Budget Highlights', 'Economic Survey', 'IOSCO & Global Market Updates'],
    topics: [
      { id: 'sebi_g1', phase: 'Phase 1', section: 'GA', topic: 'Securities Market Awareness & SEBI Acts', whatToCover: 'SEBI Act 1992, SCRA 1956, Depositories Act 1996, MIIs, clearing corps & exchanges', highWeightage: true, subjectSlug: 'sebi-ga' },
      { id: 'sebi_g2', phase: 'Phase 1', section: 'GA', topic: 'Recent SEBI Circulars & Reforms', whatToCover: 'LODR, ICDR, Mutual Funds, REITs/InvITs, AIFs, T+0 settlement & investor protection', highWeightage: true, subjectSlug: 'sebi-ga' },
      { id: 'sebi_g3', phase: 'Phase 1', section: 'GA', topic: 'Last 6 Months Financial Current Affairs', whatToCover: 'Economy, banking, capital market updates, appointments, summits & global indices', highWeightage: true, subjectSlug: 'sebi-ga' },
      { id: 'sebi_g4', phase: 'Phase 1', section: 'GA', topic: 'Union Budget & Static GK', whatToCover: 'Fiscal targets, tax changes, international bodies, HQs & national institutions', highWeightage: false, subjectSlug: 'sebi-ga' }
    ]
  },
  {
    code: 'P1-ENG',
    title: 'English Language (Phase I Paper 1)',
    phase: 'Phase 1',
    questionsOrMarks: '20 Questions / 25 Marks',
    duration: '15 Minutes',
    nature: 'Objective CBT (-0.25 Negative Marking)',
    subjectSlug: 'sebi-english',
    topics: [
      { id: 'sebi_e1', phase: 'Phase 1', section: 'English', topic: 'Reading Comprehension', whatToCover: 'Inference, central idea, authorial tone & contextual vocabulary on financial prose', highWeightage: true, subjectSlug: 'sebi-english' },
      { id: 'sebi_e2', phase: 'Phase 1', section: 'English', topic: 'Error Spotting & Sentence Improvement', whatToCover: 'Subject-verb agreement, parallelism, modifiers, tenses & connectors', highWeightage: true, subjectSlug: 'sebi-english' },
      { id: 'sebi_e3', phase: 'Phase 1', section: 'English', topic: 'Cloze Test, Fillers & Para Jumbles', whatToCover: 'Double blanks, collocations, logical sentence sequencing & word swap', highWeightage: true, subjectSlug: 'sebi-english' }
    ]
  },
  {
    code: 'P1-QA',
    title: 'Quantitative Aptitude (Phase I Paper 1)',
    phase: 'Phase 1',
    questionsOrMarks: '20 Questions / 25 Marks',
    duration: '15 Minutes',
    nature: 'Objective CBT (-0.25 Negative Marking)',
    subjectSlug: 'sebi-quant',
    topics: [
      { id: 'sebi_q1', phase: 'Phase 1', section: 'Quant', topic: 'Data Interpretation & Caselets', whatToCover: 'Pie, bar, line, table & mixed DI sets (5 linked questions each)', highWeightage: true, subjectSlug: 'sebi-quant' },
      { id: 'sebi_q2', phase: 'Phase 1', section: 'Quant', topic: 'Number Series & Quadratics', whatToCover: 'Missing/wrong series patterns, quadratic roots & Quantity I vs II', highWeightage: true, subjectSlug: 'sebi-quant' },
      { id: 'sebi_q3', phase: 'Phase 1', section: 'Quant', topic: 'Commercial Arithmetic & Probability', whatToCover: 'Percentage, ratio, profit-loss, SI/CI, time-work, TSD & P&C/probability', highWeightage: true, subjectSlug: 'sebi-quant' }
    ]
  },
  {
    code: 'P1-REAS',
    title: 'Reasoning Aptitude (Phase I Paper 1)',
    phase: 'Phase 1',
    questionsOrMarks: '20 Questions / 25 Marks',
    duration: '15 Minutes',
    nature: 'Objective CBT (-0.25 Negative Marking)',
    subjectSlug: 'sebi-reasoning',
    topics: [
      { id: 'sebi_r1', phase: 'Phase 1', section: 'Reasoning', topic: 'Puzzles & Seating Arrangements', whatToCover: 'Floor/flat, box/scheduling, circular & linear multi-variable sets', highWeightage: true, subjectSlug: 'sebi-reasoning' },
      { id: 'sebi_r2', phase: 'Phase 1', section: 'Reasoning', topic: 'Syllogism, Inequalities & Coding', whatToCover: 'Only a few, reverse syllogism, coded chains & alphanumeric rules', highWeightage: true, subjectSlug: 'sebi-reasoning' },
      { id: 'sebi_r3', phase: 'Phase 1', section: 'Reasoning', topic: 'Blood Relations, Direction & Critical Reasoning', whatToCover: 'Family trees, angles, assumptions, inferences & data sufficiency', highWeightage: false, subjectSlug: 'sebi-reasoning' }
    ]
  },
  {
    code: 'P2-COM',
    title: 'Commerce & Accountancy (Paper 2 · Specialist)',
    phase: 'Phase 2',
    questionsOrMarks: 'Shared 100 Marks (P1 & P2)',
    duration: '40 Minutes (Paper 2 Total)',
    nature: 'Objective MCQs (-0.25 Negative Marking)',
    subjectSlug: 'sebi-commerce',
    topics: [
      { id: 'sebi_c1', phase: 'Phase 2', section: 'Commerce', topic: 'Accounting Standards & Ind AS', whatToCover: 'Ind AS 2 (Inventories), 7 (Cash Flow), 12 (Taxes), 115 (Revenue), 116 (Leases), EPS', highWeightage: true, subjectSlug: 'sebi-commerce' },
      { id: 'sebi_c2', phase: 'Phase 2', section: 'Commerce', topic: 'Share Capital, Buyback & ESOPs', whatToCover: 'Issue, forfeiture, reissue, bonus, rights, buyback, redemption & ESOP entries', highWeightage: true, subjectSlug: 'sebi-commerce' },
      { id: 'sebi_c3', phase: 'Phase 2', section: 'Commerce', topic: 'Financial Statement & Ratio Analysis', whatToCover: 'Schedule III presentation, liquidity, solvency, turnover & profitability ratios', highWeightage: true, subjectSlug: 'sebi-commerce' },
      { id: 'sebi_c4', phase: 'Phase 2', section: 'Commerce', topic: 'Cash Flow Statements', whatToCover: 'Operating, investing & financing cash flows (indirect method numericals)', highWeightage: true, subjectSlug: 'sebi-commerce' }
    ]
  },
  {
    code: 'P2-MGMT',
    title: 'Management (Paper 2 · Separate Entity)',
    phase: 'Phase 2',
    questionsOrMarks: 'Shared 100 Marks (P1 & P2)',
    duration: '40 Minutes (Paper 2 Total)',
    nature: 'Objective MCQs (-0.25 Negative Marking)',
    subjectSlug: 'sebi-management',
    topics: [
      { id: 'sebi_m1', phase: 'Phase 2', section: 'Management', topic: 'Management Process & Role of Manager', whatToCover: 'Planning, organizing, staffing, directing, controlling & Mintzberg roles', highWeightage: true, subjectSlug: 'sebi-management' },
      { id: 'sebi_m2', phase: 'Phase 2', section: 'Management', topic: 'Leadership & Motivation Theories', whatToCover: 'Fiedler, Blake-Mouton, Situational, Maslow, Herzberg, Vroom, ERG & McClelland', highWeightage: true, subjectSlug: 'sebi-management' },
      { id: 'sebi_m3', phase: 'Phase 2', section: 'Management', topic: 'HRD & Communication Barriers', whatToCover: 'Appraisal methods, career planning, channels, barriers & IT in communication', highWeightage: true, subjectSlug: 'sebi-management' },
      { id: 'sebi_m4', phase: 'Phase 2', section: 'Management', topic: 'Corporate Governance & Ethics', whatToCover: 'Board accountability, committees, whistleblower protection & ethical frameworks', highWeightage: true, subjectSlug: 'sebi-management' }
    ]
  },
  {
    code: 'P2-FIN',
    title: 'Finance (Paper 2 · Separate Entity)',
    phase: 'Phase 2',
    questionsOrMarks: 'Shared 100 Marks (P1 & P2)',
    duration: '40 Minutes (Paper 2 Total)',
    nature: 'Objective MCQs (-0.25 Negative Marking)',
    subjectSlug: 'sebi-finance',
    topics: [
      { id: 'sebi_f1', phase: 'Phase 2', section: 'Finance', topic: 'Financial System & Regulators', whatToCover: 'RBI, SEBI, IRDAI, PFRDA, NABARD, SIDBI, EXIM, NHB & market intermediaries', highWeightage: true, subjectSlug: 'sebi-finance' },
      { id: 'sebi_f2', phase: 'Phase 2', section: 'Finance', topic: 'Financial Markets & Instruments', whatToCover: 'Primary/secondary equity, debt, money, forex & commodity markets', highWeightage: true, subjectSlug: 'sebi-finance' },
      { id: 'sebi_f3', phase: 'Phase 2', section: 'Finance', topic: 'Derivatives & Corporate Finance Numericals', whatToCover: 'Forwards, futures, options, swaps, WACC, CAPM, bond YTM & duration', highWeightage: true, subjectSlug: 'sebi-finance' },
      { id: 'sebi_f4', phase: 'Phase 2', section: 'Finance', topic: 'Public Finance, Inflation & Inclusion', whatToCover: 'Union Budget, FRBM, GST, CPI/WPI, FinTech, CBDC & PPP models', highWeightage: true, subjectSlug: 'sebi-finance' }
    ]
  },
  {
    code: 'P2-COST',
    title: 'Costing (Paper 2 · Specialist)',
    phase: 'Phase 2',
    questionsOrMarks: 'Shared 100 Marks (P1 & P2)',
    duration: '40 Minutes (Paper 2 Total)',
    nature: 'Objective MCQs (-0.25 Negative Marking)',
    subjectSlug: 'sebi-costing',
    topics: [
      { id: 'sebi_cs1', phase: 'Phase 2', section: 'Costing', topic: 'Cost Sheet, Materials & EOQ', whatToCover: 'Cost classification, inventory valuation, reorder levels & Economic Order Quantity', highWeightage: true, subjectSlug: 'sebi-costing' },
      { id: 'sebi_cs2', phase: 'Phase 2', section: 'Costing', topic: 'Methods of Costing', whatToCover: 'Job, batch, contract, process (equivalent units), service & joint/by-products', highWeightage: true, subjectSlug: 'sebi-costing' },
      { id: 'sebi_cs3', phase: 'Phase 2', section: 'Costing', topic: 'Marginal & Standard Costing Numericals', whatToCover: 'BEP, P/V ratio, margin of safety, material/labour/overhead variances', highWeightage: true, subjectSlug: 'sebi-costing' },
      { id: 'sebi_cs4', phase: 'Phase 2', section: 'Costing', topic: 'Budgetary Control & Lean Systems', whatToCover: 'Flexible/zero-based budgets, ABC, JIT, Kaizen, 5S, TPM, Six Sigma & Value Chain', highWeightage: true, subjectSlug: 'sebi-costing' }
    ]
  },
  {
    code: 'P2-LAW',
    title: 'Companies Act 2013 (Paper 2 · Specialist)',
    phase: 'Phase 2',
    questionsOrMarks: 'Shared 100 Marks (P1 & P2)',
    duration: '40 Minutes (Paper 2 Total)',
    nature: 'Objective MCQs (-0.25 Negative Marking)',
    subjectSlug: 'sebi-companies-act',
    topics: [
      { id: 'sebi_l1', phase: 'Phase 2', section: 'Companies Act', topic: 'Chapters III & IV (Prospectus & Capital)', whatToCover: 'Sections 23–72: Red Herring/Shelf prospectus, private placement, buyback, sweat equity', highWeightage: true, subjectSlug: 'sebi-companies-act' },
      { id: 'sebi_l2', phase: 'Phase 2', section: 'Companies Act', topic: 'Chapters VIII & X (Dividend & Auditors)', whatToCover: 'Sections 123–127 & 139–148: IEPF, auditor rotation, disqualifications & cost audit', highWeightage: true, subjectSlug: 'sebi-companies-act' },
      { id: 'sebi_l3', phase: 'Phase 2', section: 'Companies Act', topic: 'Chapters XI & XII (Directors & Board Powers)', whatToCover: 'Sections 149–195: Independent/woman directors, DIN, quorum, Audit/NRC/CSR committees', highWeightage: true, subjectSlug: 'sebi-companies-act' },
      { id: 'sebi_l4', phase: 'Phase 2', section: 'Companies Act', topic: 'Chapters XIII & XXVII (KMP & NCLT/NCLAT)', whatToCover: 'Sections 196–205 & 407–434: Managerial remuneration caps, NCLT/NCLAT appeals', highWeightage: true, subjectSlug: 'sebi-companies-act' }
    ]
  },
  {
    code: 'P2-ECON',
    title: 'Economics (Paper 2 · Specialist)',
    phase: 'Phase 2',
    questionsOrMarks: 'Shared 100 Marks (P1 & P2)',
    duration: '40 Minutes (Paper 2 Total)',
    nature: 'Objective MCQs (-0.25 Negative Marking)',
    subjectSlug: 'sebi-economics',
    topics: [
      { id: 'sebi_ec1', phase: 'Phase 2', section: 'Economics', topic: 'Demand, Supply & Market Structures', whatToCover: 'Elasticity, indifference curves, monopoly, oligopoly & equilibrium pricing', highWeightage: true, subjectSlug: 'sebi-economics' },
      { id: 'sebi_ec2', phase: 'Phase 2', section: 'Economics', topic: 'National Income & Keynesian Theory', whatToCover: 'GDP/GNP identities, classical vs Keynesian, multiplier, accelerator & MEC', highWeightage: true, subjectSlug: 'sebi-economics' },
      { id: 'sebi_ec3', phase: 'Phase 2', section: 'Economics', topic: 'IS-LM, Money, Inflation & Business Cycles', whatToCover: 'Money demand/supply, IS-LM shifts, Phillips curve & business cycle phases', highWeightage: true, subjectSlug: 'sebi-economics' },
      { id: 'sebi_ec4', phase: 'Phase 2', section: 'Economics', topic: 'BoP, Forex & Macroeconomic Policy', whatToCover: 'Current/capital accounts, exchange rate regimes, monetary & fiscal transmission', highWeightage: true, subjectSlug: 'sebi-economics' }
    ]
  },
  {
    code: 'P2-WRIT',
    title: 'English Writing Skills (Phase II Paper 1)',
    phase: 'Phase 2',
    questionsOrMarks: '3 Questions / 100 Marks',
    duration: '60 Minutes',
    nature: 'Keyboard-Typed Descriptive CBT (No Negative Marking)',
    subjectSlug: 'sebi-english-writing',
    topics: [
      { id: 'sebi_w1', phase: 'Phase 2', section: 'Writing', topic: 'Essay Writing (30 Marks)', whatToCover: 'Structured ~250–300 word essays on capital markets, ESG, governance, AI & economy', highWeightage: true, subjectSlug: 'sebi-english-writing' },
      { id: 'sebi_w2', phase: 'Phase 2', section: 'Writing', topic: 'Précis Writing (30 Marks)', whatToCover: 'Original 30–40 word summary (with apt title) distilled from a dense 100–120 word RBI/SEBI-calibre passage', highWeightage: true, subjectSlug: 'sebi-english-writing' },
      { id: 'sebi_w3', phase: 'Phase 2', section: 'Writing', topic: 'Reading Comprehension (40 Marks)', whatToCover: '5 descriptive analytical answers evaluating nuance, inference & regulatory logic', highWeightage: true, subjectSlug: 'sebi-english-writing' }
    ]
  }
];

export function getSebiSubjectBySlug(slug: string): Subject | undefined {
  return SEBI_INITIAL_SUBJECTS.find(s => s.slug === slug);
}

export function getSebiSubjectById(id: string): Subject | undefined {
  return SEBI_INITIAL_SUBJECTS.find(s => s.id === id);
}
