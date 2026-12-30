import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  collection,
  query,
  where,
  getDocs,
  setDoc,
  deleteDoc,
  doc,
  onSnapshot,
  getDoc,
  getDocFromServer
} from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db, auth } from '../firebase';
import { ExamTrack, Subject, SubjectNote, MistakeEntry, TestAttempt, UserProfile } from '../types';
import { INITIAL_SUBJECTS } from '../data/subjects';
import { GRADE_A_INITIAL_SUBJECTS } from '../data/gradeASubjects';
import { SEBI_INITIAL_SUBJECTS } from '../data/sebiSubjects';
import {
  sanitizeForFirestore,
  isSyncDocument,
  isProfileSyncDocument,
  normalizeExamTrack,
  matchesExamTrack,
  OperationType,
  buildFirestoreErrorInfo,
} from '../utils/firestore';

type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

interface SubjectContextType {
  examTrack: ExamTrack;
  setExamTrack: (track: ExamTrack) => void;
  subjects: Subject[];
  allSubjects: Subject[];
  activeSubject: Subject | null;
  setActiveSubject: (subject: Subject | null) => void;
  targetExamDate: string;
  setTargetExamDate: (date: string) => void;
  targetScoreGoal: number;
  setTargetScoreGoal: (score: number) => void;
  userProfile: UserProfile | null;
  updateUserProfile: (profileData: Partial<UserProfile>) => Promise<void>;
  syllabusProgress: Record<string, boolean>;
  updateSyllabusProgress: (nextProgress: Record<string, boolean>) => void;
  notes: SubjectNote[];
  allNotes: SubjectNote[];
  addNote: (note: Omit<SubjectNote, 'id' | 'uploadedAt'>) => SubjectNote;
  deleteNote: (id: string) => void;
  mistakes: MistakeEntry[];
  allMistakes: MistakeEntry[];
  recordMistake: (mistake: Omit<MistakeEntry, 'id' | 'createdAt' | 'reviewCount'>) => void;
  updateMistakeBox: (id: string, promoted: boolean) => void;
  deleteMistake: (id: string) => void;
  updateSubject: (updated: Subject) => void;
  resetSubjectsToDefault: () => void;
  syncStatus: SyncStatus;
  lastSyncedAt: number | null;
  refreshSync: () => Promise<void>;
}

const SubjectContext = createContext<SubjectContextType | undefined>(undefined);

const LEGACY_STORAGE_KEYS = [
  'rbi_subjects_custom_v1',
  'rbi_target_exam_date_v1',
  'rbi_target_score_goal_v1',
  'rbi_user_profile_v1',
  'rbi_subject_notes_v1',
  'rbi_mistake_entries_v1',
  'rbi_syllabus_progress'
];

const getScopedKey = (uid: string | null | undefined, key: string) =>
  uid ? `rbi_sync_${uid}_${key}` : `rbi_guest_${key}`;

const safeReadStorage = <T,>(uid: string | null | undefined, key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(getScopedKey(uid, key));
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore corrupted JSON
  }
  return fallback;
};

const safeWriteStorage = (uid: string | null | undefined, key: string, value: unknown) => {
  if (!uid) return;
  try {
    localStorage.setItem(getScopedKey(uid, key), typeof value === 'string' ? value : JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
};

const clearLegacyUnscopedCaches = () => {
  try {
    LEGACY_STORAGE_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
};

const DEFAULT_TARGET_DATE = '2026-09-12';
const DEFAULT_GRADE_A_TARGET_DATE = '2026-10-18';
const DEFAULT_SEBI_TARGET_DATE = '2026-11-22';
const DEFAULT_SCORE_GOAL = 75;
const DEFAULT_GRADE_A_SCORE_GOAL = 75;
const DEFAULT_SEBI_SCORE_GOAL = 75;
const DEFAULT_BIO = 'Aspiring Regulatory Officer · Structured preparation across objective & descriptive examinations';

const inferRecordTrack = (item: { examTrack?: unknown; subjectSlug?: string }): ExamTrack => {
  if (item.examTrack === 'sebi-grade-a') return 'sebi-grade-a';
  if (item.examTrack === 'grade-a') return 'grade-a';
  if (item.examTrack === 'grade-b') return 'grade-b';
  if (typeof item.subjectSlug === 'string') {
    if (item.subjectSlug.startsWith('sebi-')) return 'sebi-grade-a';
    if (item.subjectSlug.startsWith('grade-a-')) return 'grade-a';
  }
  return 'grade-b';
};

export const SubjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialUid = auth.currentUser?.uid || null;

  const [examTrack, setExamTrackState] = useState<ExamTrack>(() => {
    try {
      const saved = initialUid
        ? localStorage.getItem(getScopedKey(initialUid, 'active_track'))
        : localStorage.getItem('rbi_guest_active_track');
      return normalizeExamTrack(saved);
    } catch {
      return 'grade-b';
    }
  });

  const migrateSplitFinanceManagement = (list: Subject[]): { list: Subject[]; changed: boolean } => {
    if (!Array.isArray(list) || list.length === 0) return { list: INITIAL_SUBJECTS, changed: true };
    const hasFinance = list.some((s) => s.id === 'sub_finance' || s.slug === 'finance');
    const hasManagement = list.some((s) => s.id === 'sub_management' || s.slug === 'management');
    const hasCombinedFm = list.some((s) => s.id === 'sub_fm' || s.slug === 'fm');

    const financeDef = INITIAL_SUBJECTS.find((s) => s.id === 'sub_finance');
    const mgmtDef = INITIAL_SUBJECTS.find((s) => s.id === 'sub_management');
    if (!financeDef || !mgmtDef) return { list, changed: false };

    if (!hasCombinedFm && hasFinance && hasManagement) return { list, changed: false };

    const next: Subject[] = [];
    let inserted = false;
    for (const item of list) {
      if (item.id === 'sub_fm' || item.slug === 'fm') {
        if (!hasFinance) next.push(financeDef);
        if (!hasManagement) next.push(mgmtDef);
        inserted = true;
      } else {
        next.push(item);
      }
    }
    if (!inserted) {
      if (!hasFinance) next.push(financeDef);
      if (!hasManagement) next.push(mgmtDef);
    }
    return { list: next, changed: true };
  };

  const [gradeBSubjects, setGradeBSubjects] = useState<Subject[]>(() => {
    const raw = safeReadStorage<Subject[]>(initialUid, 'subjects', INITIAL_SUBJECTS);
    const { list, changed } = migrateSplitFinanceManagement(raw);
    if (changed) safeWriteStorage(initialUid, 'subjects', list);
    return list;
  });
  const [gradeASubjects, setGradeASubjects] = useState<Subject[]>(() =>
    safeReadStorage<Subject[]>(initialUid, 'grade_a_subjects', GRADE_A_INITIAL_SUBJECTS)
  );
  const [sebiSubjects, setSebiSubjects] = useState<Subject[]>(() =>
    safeReadStorage<Subject[]>(initialUid, 'sebi_subjects', SEBI_INITIAL_SUBJECTS)
  );
  const [activeSubject, setActiveSubject] = useState<Subject | null>(null);

  const [gradeBTargetExamDate, setGradeBTargetExamDateState] = useState<string>(() => {
    try {
      return (initialUid && localStorage.getItem(getScopedKey(initialUid, 'exam_date'))) || DEFAULT_TARGET_DATE;
    } catch {
      return DEFAULT_TARGET_DATE;
    }
  });
  const [gradeATargetExamDate, setGradeATargetExamDateState] = useState<string>(() => {
    try {
      return (initialUid && localStorage.getItem(getScopedKey(initialUid, 'grade_a_exam_date'))) || DEFAULT_GRADE_A_TARGET_DATE;
    } catch {
      return DEFAULT_GRADE_A_TARGET_DATE;
    }
  });
  const [sebiTargetExamDate, setSebiTargetExamDateState] = useState<string>(() => {
    try {
      return (initialUid && localStorage.getItem(getScopedKey(initialUid, 'sebi_exam_date'))) || DEFAULT_SEBI_TARGET_DATE;
    } catch {
      return DEFAULT_SEBI_TARGET_DATE;
    }
  });

  const [gradeBTargetScoreGoal, setGradeBTargetScoreGoalState] = useState<number>(() => {
    try {
      const saved = initialUid ? localStorage.getItem(getScopedKey(initialUid, 'score_goal')) : null;
      const parsed = saved ? parseInt(saved, 10) : NaN;
      return Number.isFinite(parsed) ? parsed : DEFAULT_SCORE_GOAL;
    } catch {
      return DEFAULT_SCORE_GOAL;
    }
  });
  const [gradeATargetScoreGoal, setGradeATargetScoreGoalState] = useState<number>(() => {
    try {
      const saved = initialUid ? localStorage.getItem(getScopedKey(initialUid, 'grade_a_score_goal')) : null;
      const parsed = saved ? parseInt(saved, 10) : NaN;
      return Number.isFinite(parsed) ? parsed : DEFAULT_GRADE_A_SCORE_GOAL;
    } catch {
      return DEFAULT_GRADE_A_SCORE_GOAL;
    }
  });
  const [sebiTargetScoreGoal, setSebiTargetScoreGoalState] = useState<number>(() => {
    try {
      const saved = initialUid ? localStorage.getItem(getScopedKey(initialUid, 'sebi_score_goal')) : null;
      const parsed = saved ? parseInt(saved, 10) : NaN;
      return Number.isFinite(parsed) ? parsed : DEFAULT_SEBI_SCORE_GOAL;
    } catch {
      return DEFAULT_SEBI_SCORE_GOAL;
    }
  });

  const [gradeBSyllabusProgress, setGradeBSyllabusProgressState] = useState<Record<string, boolean>>(() =>
    safeReadStorage<Record<string, boolean>>(initialUid, 'syllabus', {})
  );
  const [gradeASyllabusProgress, setGradeASyllabusProgressState] = useState<Record<string, boolean>>(() =>
    safeReadStorage<Record<string, boolean>>(initialUid, 'grade_a_syllabus', {})
  );
  const [sebiSyllabusProgress, setSebiSyllabusProgressState] = useState<Record<string, boolean>>(() =>
    safeReadStorage<Record<string, boolean>>(initialUid, 'sebi_syllabus', {})
  );

  const [allNotes, setAllNotes] = useState<SubjectNote[]>(() =>
    safeReadStorage<SubjectNote[]>(initialUid, 'notes', [])
  );
  const [allMistakes, setAllMistakes] = useState<MistakeEntry[]>(() =>
    safeReadStorage<MistakeEntry[]>(initialUid, 'mistakes', [])
  );
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() =>
    safeReadStorage<UserProfile | null>(initialUid, 'profile', null)
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

  // Refs to coordinate multi-target sync, conflict ordering, and latest React state
  const currentUserIdRef = useRef<string | null>(initialUid);
  const backfillDoneRef = useRef<boolean>(false);
  const lastAppliedTsRef = useRef<number>(0);
  const lastServerFetchAtRef = useRef<number>(0);

  const stateRef = useRef({
    examTrack,
    gradeBSubjects,
    gradeASubjects,
    sebiSubjects,
    gradeBTargetExamDate,
    gradeATargetExamDate,
    sebiTargetExamDate,
    gradeBTargetScoreGoal,
    gradeATargetScoreGoal,
    sebiTargetScoreGoal,
    gradeBSyllabusProgress,
    gradeASyllabusProgress,
    sebiSyllabusProgress,
    userProfile
  });

  useEffect(() => {
    stateRef.current = {
      examTrack,
      gradeBSubjects,
      gradeASubjects,
      sebiSubjects,
      gradeBTargetExamDate,
      gradeATargetExamDate,
      sebiTargetExamDate,
      gradeBTargetScoreGoal,
      gradeATargetScoreGoal,
      sebiTargetScoreGoal,
      gradeBSyllabusProgress,
      gradeASyllabusProgress,
      sebiSyllabusProgress,
      userProfile
    };
  }, [
    examTrack,
    gradeBSubjects,
    gradeASubjects,
    sebiSubjects,
    gradeBTargetExamDate,
    gradeATargetExamDate,
    sebiTargetExamDate,
    gradeBTargetScoreGoal,
    gradeATargetScoreGoal,
    sebiTargetScoreGoal,
    gradeBSyllabusProgress,
    gradeASyllabusProgress,
    sebiSyllabusProgress,
    userProfile
  ]);

  const applyProfileData = useCallback((data: any, uidOverride?: string) => {
    if (!data) return;
    const uid = uidOverride || currentUserIdRef.current || auth.currentUser?.uid;
    if (!uid) return;

    const rawProfile = data.profile || {};
    const incomingTs = Number(data.updatedAt || rawProfile.updatedAt || 0);

    // Reject older snapshots when we already applied a fresher state
    if (lastAppliedTsRef.current > 0 && incomingTs > 0 && incomingTs < lastAppliedTsRef.current) {
      return;
    }
    if (incomingTs > lastAppliedTsRef.current) {
      lastAppliedTsRef.current = incomingTs;
    }

    const nextDate = data.targetExamDate || rawProfile.targetExamDate;
    if (typeof nextDate === 'string' && nextDate.trim()) {
      setGradeBTargetExamDateState(nextDate);
      safeWriteStorage(uid, 'exam_date', nextDate);
    }

    const nextGradeADate = data.gradeATargetExamDate || rawProfile.gradeATargetExamDate;
    if (typeof nextGradeADate === 'string' && nextGradeADate.trim()) {
      setGradeATargetExamDateState(nextGradeADate);
      safeWriteStorage(uid, 'grade_a_exam_date', nextGradeADate);
    }

    const nextSebiDate = data.sebiTargetExamDate || rawProfile.sebiTargetExamDate;
    if (typeof nextSebiDate === 'string' && nextSebiDate.trim()) {
      setSebiTargetExamDateState(nextSebiDate);
      safeWriteStorage(uid, 'sebi_exam_date', nextSebiDate);
    }

    const nextGoal =
      typeof data.targetScoreGoal === 'number'
        ? data.targetScoreGoal
        : typeof rawProfile.targetScoreGoal === 'number'
          ? rawProfile.targetScoreGoal
          : undefined;
    if (typeof nextGoal === 'number' && Number.isFinite(nextGoal)) {
      setGradeBTargetScoreGoalState(nextGoal);
      safeWriteStorage(uid, 'score_goal', nextGoal.toString());
    }

    const nextGradeAGoal =
      typeof data.gradeATargetScoreGoal === 'number'
        ? data.gradeATargetScoreGoal
        : typeof rawProfile.gradeATargetScoreGoal === 'number'
          ? rawProfile.gradeATargetScoreGoal
          : undefined;
    if (typeof nextGradeAGoal === 'number' && Number.isFinite(nextGradeAGoal)) {
      setGradeATargetScoreGoalState(nextGradeAGoal);
      safeWriteStorage(uid, 'grade_a_score_goal', nextGradeAGoal.toString());
    }

    const nextSebiGoal =
      typeof data.sebiTargetScoreGoal === 'number'
        ? data.sebiTargetScoreGoal
        : typeof rawProfile.sebiTargetScoreGoal === 'number'
          ? rawProfile.sebiTargetScoreGoal
          : undefined;
    if (typeof nextSebiGoal === 'number' && Number.isFinite(nextSebiGoal)) {
      setSebiTargetScoreGoalState(nextSebiGoal);
      safeWriteStorage(uid, 'sebi_score_goal', nextSebiGoal.toString());
    }

    if (Array.isArray(data.customSubjects) && data.customSubjects.length > 0) {
      const { list: migratedSubjects } = migrateSplitFinanceManagement(data.customSubjects);
      setGradeBSubjects(migratedSubjects);
      safeWriteStorage(uid, 'subjects', migratedSubjects);
    }

    if (Array.isArray(data.gradeASubjects) && data.gradeASubjects.length > 0) {
      setGradeASubjects(data.gradeASubjects);
      safeWriteStorage(uid, 'grade_a_subjects', data.gradeASubjects);
    }

    if (Array.isArray(data.sebiSubjects) && data.sebiSubjects.length > 0) {
      setSebiSubjects(data.sebiSubjects);
      safeWriteStorage(uid, 'sebi_subjects', data.sebiSubjects);
    }

    const incomingSyllabus = data.syllabusProgress || rawProfile.syllabusProgress;
    if (incomingSyllabus && typeof incomingSyllabus === 'object' && !Array.isArray(incomingSyllabus)) {
      setGradeBSyllabusProgressState(incomingSyllabus);
      safeWriteStorage(uid, 'syllabus', incomingSyllabus);
    }

    const incomingGradeASyllabus = data.gradeASyllabusProgress || rawProfile.gradeASyllabusProgress;
    if (incomingGradeASyllabus && typeof incomingGradeASyllabus === 'object' && !Array.isArray(incomingGradeASyllabus)) {
      setGradeASyllabusProgressState(incomingGradeASyllabus);
      safeWriteStorage(uid, 'grade_a_syllabus', incomingGradeASyllabus);
    }

    const incomingSebiSyllabus = data.sebiSyllabusProgress || rawProfile.sebiSyllabusProgress;
    if (incomingSebiSyllabus && typeof incomingSebiSyllabus === 'object' && !Array.isArray(incomingSebiSyllabus)) {
      setSebiSyllabusProgressState(incomingSebiSyllabus);
      safeWriteStorage(uid, 'sebi_syllabus', incomingSebiSyllabus);
    }

    const currentAuth = auth.currentUser;

    // Determine whether photoURL was explicitly provided in Firestore (including empty string to allow clearing)
    const hasExplicitProfilePhoto = Object.prototype.hasOwnProperty.call(rawProfile, 'photoURL');
    const hasExplicitTopPhoto = Object.prototype.hasOwnProperty.call(data, 'photoURL');

    let resolvedPhoto = '';
    if (hasExplicitProfilePhoto) {
      resolvedPhoto = typeof rawProfile.photoURL === 'string' ? rawProfile.photoURL.trim() : '';
    } else if (hasExplicitTopPhoto) {
      resolvedPhoto = typeof data.photoURL === 'string' ? data.photoURL.trim() : '';
    } else {
      resolvedPhoto = currentAuth?.photoURL || '';
    }

    const mergedProfile: UserProfile = {
      displayName:
        rawProfile.displayName ??
        data.displayName ??
        currentAuth?.displayName ??
        currentAuth?.email?.split('@')[0] ??
        'Cadre Officer',
      photoURL: resolvedPhoto,
      email: rawProfile.email ?? data.email ?? currentAuth?.email ?? '',
      stream: rawProfile.stream ?? data.stream ?? 'General',
      category: rawProfile.category ?? data.category ?? 'General',
      attemptCount: rawProfile.attemptCount ?? data.attemptCount ?? '1st Attempt',
      dailyStudyHours:
        typeof rawProfile.dailyStudyHours === 'number'
          ? rawProfile.dailyStudyHours
          : typeof data.dailyStudyHours === 'number'
            ? data.dailyStudyHours
            : 4,
      educationBackground:
        rawProfile.educationBackground ?? data.educationBackground ?? 'Commerce / Economics',
      bio: rawProfile.bio ?? data.bio ?? DEFAULT_BIO,
      phone: rawProfile.phone ?? data.phone ?? '',
      activeExamTrack: normalizeExamTrack(rawProfile.activeExamTrack ?? data.activeExamTrack ?? stateRef.current.examTrack),
      targetExamYear: rawProfile.targetExamYear ?? data.targetExamYear ?? '2026-27',
      targetExamDate: nextDate || stateRef.current.gradeBTargetExamDate || DEFAULT_TARGET_DATE,
      targetScoreGoal: nextGoal ?? stateRef.current.gradeBTargetScoreGoal ?? DEFAULT_SCORE_GOAL,
      syllabusProgress: incomingSyllabus || stateRef.current.gradeBSyllabusProgress || {},
      gradeATargetExamDate: nextGradeADate || stateRef.current.gradeATargetExamDate || DEFAULT_GRADE_A_TARGET_DATE,
      gradeATargetScoreGoal: nextGradeAGoal ?? stateRef.current.gradeATargetScoreGoal ?? DEFAULT_GRADE_A_SCORE_GOAL,
      gradeASyllabusProgress: incomingGradeASyllabus || stateRef.current.gradeASyllabusProgress || {},
      sebiTargetExamDate: nextSebiDate || stateRef.current.sebiTargetExamDate || DEFAULT_SEBI_TARGET_DATE,
      sebiTargetScoreGoal: nextSebiGoal ?? stateRef.current.sebiTargetScoreGoal ?? DEFAULT_SEBI_SCORE_GOAL,
      sebiSyllabusProgress: incomingSebiSyllabus || stateRef.current.sebiSyllabusProgress || {},
      updatedAt: incomingTs || Date.now()
    };

    setUserProfile(mergedProfile);
    safeWriteStorage(uid, 'profile', mergedProfile);
    setLastSyncedAt(Date.now());
    setSyncStatus('synced');
  }, []);

  // Helper to fetch a doc directly from server first, falling back to cache when offline
  const fetchDocServerFirst = async (docRef: ReturnType<typeof doc>) => {
    try {
      return await getDocFromServer(docRef);
    } catch {
      return await getDoc(docRef);
    }
  };

  const fetchLatestProfileFromServer = useCallback(async (userId: string) => {
    if (!userId) return;
    const now = Date.now();
    if (now - lastServerFetchAtRef.current < 1200) return;
    lastServerFetchAtRef.current = now;

    try {
      const [
        userSnap,
        settingsSnap,
        noteSyncSnap,
        testSyncSnap,
        notesListSnap,
        testsListSnap
      ] = await Promise.allSettled([
        fetchDocServerFirst(doc(db, 'users', userId)),
        fetchDocServerFirst(doc(db, 'userSettings', userId)),
        fetchDocServerFirst(doc(db, 'notes', 'profile_sync_' + userId)),
        fetchDocServerFirst(doc(db, 'tests', 'profile_sync_' + userId)),
        getDocs(query(collection(db, 'notes'), where('userId', '==', userId))),
        getDocs(query(collection(db, 'tests'), where('userId', '==', userId)))
      ]);

      const candidates: Array<{ data: any; ts: number }> = [];
      const pushCandidate = (d: any) => {
        if (!d) return;
        const ts = Number(d?.updatedAt || d?.profile?.updatedAt || 0);
        candidates.push({ data: d, ts });
      };

      [testSyncSnap, noteSyncSnap, settingsSnap, userSnap].forEach((res) => {
        if (res.status === 'fulfilled' && res.value.exists()) {
          pushCandidate(res.value.data());
        }
      });

      [notesListSnap, testsListSnap].forEach((res) => {
        if (res.status === 'fulfilled') {
          res.value.docs.forEach((d) => {
            const data = d.data();
            if (isProfileSyncDocument(d.id, data)) {
              pushCandidate(data);
            }
          });
        }
      });

      if (candidates.length > 0) {
        // Apply oldest -> newest so the highest updatedAt doc wins deterministically
        candidates.sort((a, b) => a.ts - b.ts);
        candidates.forEach((c) => applyProfileData(c.data, userId));
      } else if (auth.currentUser && !stateRef.current.userProfile) {
        // Bootstrap initial profile from Firebase Auth for brand new account
        const u = auth.currentUser;
        const starter: UserProfile = {
          displayName: u.displayName || u.email?.split('@')[0] || 'Cadre Officer',
          photoURL: u.photoURL || '',
          email: u.email || '',
          stream: 'General',
          category: 'General',
          attemptCount: '1st Attempt',
          dailyStudyHours: 4,
          educationBackground: 'Commerce / Economics',
          bio: DEFAULT_BIO,
          phone: '',
          targetExamYear: '2026-27',
          targetExamDate: DEFAULT_TARGET_DATE,
          targetScoreGoal: DEFAULT_SCORE_GOAL,
          syllabusProgress: {},
          updatedAt: 0
        };
        setUserProfile(starter);
      }
    } catch (e) {
      console.warn('Server profile fetch notice:', e);
    }
  }, [applyProfileData]);

  const refreshSync = useCallback(async () => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid;
    if (!uid) return;
    lastServerFetchAtRef.current = 0;
    await fetchLatestProfileFromServer(uid);
  }, [fetchLatestProfileFromServer]);

  // Real-time Firestore synchronizer for authenticated user
  useEffect(() => {
    let unsubs: Array<() => void> = [];

    const resetStateForSignedOut = () => {
      currentUserIdRef.current = null;
      backfillDoneRef.current = false;
      lastAppliedTsRef.current = 0;
      lastServerFetchAtRef.current = 0;
      setExamTrackState('grade-b');
      setGradeBSubjects(INITIAL_SUBJECTS);
      setGradeASubjects(GRADE_A_INITIAL_SUBJECTS);
      setSebiSubjects(SEBI_INITIAL_SUBJECTS);
      setActiveSubject(null);
      setGradeBTargetExamDateState(DEFAULT_TARGET_DATE);
      setGradeATargetExamDateState(DEFAULT_GRADE_A_TARGET_DATE);
      setSebiTargetExamDateState(DEFAULT_SEBI_TARGET_DATE);
      setGradeBTargetScoreGoalState(DEFAULT_SCORE_GOAL);
      setGradeATargetScoreGoalState(DEFAULT_GRADE_A_SCORE_GOAL);
      setSebiTargetScoreGoalState(DEFAULT_SEBI_SCORE_GOAL);
      setGradeBSyllabusProgressState({});
      setGradeASyllabusProgressState({});
      setSebiSyllabusProgressState({});
      setAllNotes([]);
      setAllMistakes([]);
      setUserProfile(null);
      setSyncStatus('idle');
      setLastSyncedAt(null);
    };

    const hydrateUidLocalCacheFirst = (uid: string) => {
      clearLegacyUnscopedCaches();
      try {
        const savedTrack = localStorage.getItem(getScopedKey(uid, 'active_track'));
        setExamTrackState(normalizeExamTrack(savedTrack));
      } catch {
        setExamTrackState('grade-b');
      }
      const cachedGradeB = safeReadStorage<Subject[]>(uid, 'subjects', INITIAL_SUBJECTS);
      const { list: migratedGradeB, changed: gradeBMigrated } = migrateSplitFinanceManagement(cachedGradeB);
      setGradeBSubjects(migratedGradeB);
      if (gradeBMigrated) safeWriteStorage(uid, 'subjects', migratedGradeB);
      setGradeASubjects(safeReadStorage<Subject[]>(uid, 'grade_a_subjects', GRADE_A_INITIAL_SUBJECTS));
      setSebiSubjects(safeReadStorage<Subject[]>(uid, 'sebi_subjects', SEBI_INITIAL_SUBJECTS));
      try {
        setGradeBTargetExamDateState(localStorage.getItem(getScopedKey(uid, 'exam_date')) || DEFAULT_TARGET_DATE);
        setGradeATargetExamDateState(localStorage.getItem(getScopedKey(uid, 'grade_a_exam_date')) || DEFAULT_GRADE_A_TARGET_DATE);
        setSebiTargetExamDateState(localStorage.getItem(getScopedKey(uid, 'sebi_exam_date')) || DEFAULT_SEBI_TARGET_DATE);
        const savedGoal = localStorage.getItem(getScopedKey(uid, 'score_goal'));
        const parsed = savedGoal ? parseInt(savedGoal, 10) : NaN;
        setGradeBTargetScoreGoalState(Number.isFinite(parsed) ? parsed : DEFAULT_SCORE_GOAL);
        const savedGradeAGoal = localStorage.getItem(getScopedKey(uid, 'grade_a_score_goal'));
        const parsedGradeA = savedGradeAGoal ? parseInt(savedGradeAGoal, 10) : NaN;
        setGradeATargetScoreGoalState(Number.isFinite(parsedGradeA) ? parsedGradeA : DEFAULT_GRADE_A_SCORE_GOAL);
        const savedSebiGoal = localStorage.getItem(getScopedKey(uid, 'sebi_score_goal'));
        const parsedSebi = savedSebiGoal ? parseInt(savedSebiGoal, 10) : NaN;
        setSebiTargetScoreGoalState(Number.isFinite(parsedSebi) ? parsedSebi : DEFAULT_SEBI_SCORE_GOAL);
      } catch {
        setGradeBTargetExamDateState(DEFAULT_TARGET_DATE);
        setGradeATargetExamDateState(DEFAULT_GRADE_A_TARGET_DATE);
        setSebiTargetExamDateState(DEFAULT_SEBI_TARGET_DATE);
        setGradeBTargetScoreGoalState(DEFAULT_SCORE_GOAL);
        setGradeATargetScoreGoalState(DEFAULT_GRADE_A_SCORE_GOAL);
        setSebiTargetScoreGoalState(DEFAULT_SEBI_SCORE_GOAL);
      }
      setGradeBSyllabusProgressState(safeReadStorage<Record<string, boolean>>(uid, 'syllabus', {}));
      setGradeASyllabusProgressState(safeReadStorage<Record<string, boolean>>(uid, 'grade_a_syllabus', {}));
      setSebiSyllabusProgressState(safeReadStorage<Record<string, boolean>>(uid, 'sebi_syllabus', {}));
      setAllNotes(safeReadStorage<SubjectNote[]>(uid, 'notes', []));
      setAllMistakes(safeReadStorage<MistakeEntry[]>(uid, 'mistakes', []));
      const cachedProf = safeReadStorage<UserProfile | null>(uid, 'profile', null);
      setUserProfile(cachedProf);
      lastAppliedTsRef.current = Number(cachedProf?.updatedAt || 0);
    };

    const setupListeners = async (userId: string) => {
      const prevUid = currentUserIdRef.current;
      if (prevUid !== userId) {
        backfillDoneRef.current = false;
        lastServerFetchAtRef.current = 0;
        hydrateUidLocalCacheFirst(userId);
      }
      currentUserIdRef.current = userId;

      // Immediately pull fresh server state before real-time listeners settle
      await fetchLatestProfileFromServer(userId);

      // 1. Primary Users document listener
      try {
        const unsubUser = onSnapshot(
          doc(db, 'users', userId),
          (snap) => {
            if (snap.exists()) applyProfileData(snap.data(), userId);
          },
          (err) => {
            console.warn('Primary users listener notice:', err);
          }
        );
        unsubs.push(unsubUser);
      } catch (err) {
        console.warn('Error setting up user listener:', err);
      }

      // 2. Secondary UserSettings document listener
      try {
        const unsubSettings = onSnapshot(
          doc(db, 'userSettings', userId),
          (snap) => {
            if (snap.exists()) applyProfileData(snap.data(), userId);
          },
          () => {}
        );
        unsubs.push(unsubSettings);
      } catch {
        // ignore
      }

      // 3. Universal profile_sync document listener (fallback access under notes security rules)
      try {
        const unsubSyncDoc = onSnapshot(
          doc(db, 'notes', 'profile_sync_' + userId),
          (snap) => {
            if (snap.exists()) applyProfileData(snap.data(), userId);
          },
          () => {}
        );
        unsubs.push(unsubSyncDoc);
      } catch {
        // ignore
      }

      // 4. Real-time Mistakes listener
      try {
        const mistakesQuery = query(collection(db, 'mistakes'), where('userId', '==', userId));
        const unsubMistakes = onSnapshot(
          mistakesQuery,
          (snapshot) => {
            const fsMistakes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() })) as MistakeEntry[];
            const sorted = fsMistakes.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            setAllMistakes(sorted);
            safeWriteStorage(userId, 'mistakes', sorted);
          },
          (err) => {
            console.warn('Mistakes listener warning:', err);
          }
        );
        unsubs.push(unsubMistakes);
      } catch (err) {
        console.warn('Error setting up mistakes listener:', err);
      }

      // 5. Real-time Notes listener (excluding synthetic sync documents)
      try {
        const notesQuery = query(collection(db, 'notes'), where('userId', '==', userId));
        const unsubNotes = onSnapshot(
          notesQuery,
          (snapshot) => {
            const fsNotes: SubjectNote[] = [];
            snapshot.docs.forEach((d) => {
              const data = d.data();
              if (d.id === 'profile_sync_' + userId || data.type === 'profile_sync') {
                applyProfileData(data, userId);
              } else if (!isSyncDocument(d.id, data)) {
                fsNotes.push({ id: d.id, ...data } as SubjectNote);
              }
            });
            fsNotes.sort((a, b) => (b.uploadedAt || 0) - (a.uploadedAt || 0));
            setAllNotes(fsNotes);
            safeWriteStorage(userId, 'notes', fsNotes);
          },
          (err) => {
            console.warn('Notes listener warning:', err);
          }
        );
        unsubs.push(unsubNotes);
      } catch (err) {
        console.warn('Error setting up notes listener:', err);
      }

      // 5b. Real-time Tests-backed profile_sync listener (works even if users/notes rules are locked)
      try {
        const syncTestsQuery = query(collection(db, 'tests'), where('userId', '==', userId));
        const unsubTestsSync = onSnapshot(
          syncTestsQuery,
          (snapshot) => {
            snapshot.docs.forEach((d) => {
              const data = d.data();
              if (d.id === 'profile_sync_' + userId || isProfileSyncDocument(d.id, data)) {
                applyProfileData(data, userId);
              }
            });
          },
          () => {}
        );
        unsubs.push(unsubTestsSync);
      } catch {
        // ignore
      }

      // 6. One-time comprehensive mistake backfill from historical tests
      if (!backfillDoneRef.current) {
        backfillDoneRef.current = true;
        try {
          const testsQuery = query(collection(db, 'tests'), where('userId', '==', userId));
          const testsSnap = await getDocs(testsQuery);
          const tests = testsSnap.docs
            .filter((d) => !isSyncDocument(d.id, d.data()))
            .map((d) => ({ id: d.id, ...d.data() })) as TestAttempt[];

          for (const test of tests) {
            if (test.status !== 'completed' || !Array.isArray(test.questions)) continue;
            const answersMap: Record<string, string> = { ...(test.answers || {}) };
            const evals: Record<string, any> = { ...(test.evaluations || {}) };
            const subjectId = test.subjectId || 'general-awareness';
            const subjectSlug = test.subjectSlug || 'general-awareness';

            for (let idx = 0; idx < test.questions.length; idx++) {
              const q = test.questions[idx];
              const qId = q.id || idx.toString();
              const userAns = q.userAnswer || answersMap[qId] || answersMap[idx.toString()] || null;

              let isMistake = false;
              let reason = '';

              if (q.type === 'MCQ') {
                if (!userAns || userAns.trim() === '') {
                  isMistake = true;
                  reason = 'Skipped / Unattempted MCQ';
                } else if (q.isCorrect === false) {
                  isMistake = true;
                  reason = 'Incorrect MCQ Answer';
                }
              } else if (q.type === 'Descriptive') {
                const evalObj = evals[qId];
                const score = evalObj?.totalScore || 0;
                const max = q.maxMarks || 15;
                if (!userAns || userAns.trim() === '') {
                  isMistake = true;
                  reason = 'Unattempted Descriptive Prompt';
                } else if (score < max * 0.5) {
                  isMistake = true;
                  reason = `Descriptive Score (${score}/${max}) below 50% benchmark`;
                }
              }

              if (isMistake) {
                const mistakeId = `mistake_${test.id}_${qId}`;
                const resolvedTrack = inferRecordTrack({ examTrack: test.examTrack, subjectSlug });
                const mistakeDoc = sanitizeForFirestore({
                  id: mistakeId,
                  userId,
                  testId: test.id,
                  subjectId,
                  subjectSlug,
                  examTrack: resolvedTrack,
                  questionId: qId,
                  type: q.type,
                  topic: q.topic || 'General Theory',
                  difficulty: q.difficulty || 'Moderate',
                  text: q.text,
                  options: q.options || null,
                  userAnswer: userAns || null,
                  correctAnswer:
                    q.correctAnswer || (q.type === 'Descriptive' ? q.modelAnswer : null) || null,
                  explanation: q.explanation || evals[qId]?.evaluationSummary || reason,
                  leitnerBox: 1,
                  reviewCount: 0,
                  createdAt: test.createdAt || Date.now(),
                  nextReviewDue: Date.now() + 24 * 60 * 60 * 1000
                });

                setDoc(doc(db, 'mistakes', mistakeId), mistakeDoc, { merge: true }).catch(() => {});
              }
            }
          }
        } catch (err) {
          console.warn('Mistake backfill notice:', err);
        }
      }
    };

    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      unsubs.forEach((fn) => fn());
      unsubs = [];

      if (user) {
        setupListeners(user.uid);
      } else {
        resetStateForSignedOut();
      }
    });

    // Cross-tab instant sync + mobile tab wake-up server sync
    const handleStorageChange = (e: StorageEvent) => {
      const uid = currentUserIdRef.current;
      if (!uid || !e.newValue) return;
      if (e.key === getScopedKey(uid, 'profile')) {
        try {
          const parsed = JSON.parse(e.newValue) as UserProfile;
          if ((parsed.updatedAt || 0) >= lastAppliedTsRef.current) {
            lastAppliedTsRef.current = parsed.updatedAt || Date.now();
            setUserProfile(parsed);
          }
        } catch {}
      }
      if (e.key === getScopedKey(uid, 'active_track')) {
        setExamTrackState(normalizeExamTrack(e.newValue));
      }
      if (e.key === getScopedKey(uid, 'exam_date')) {
        setGradeBTargetExamDateState(e.newValue);
      }
      if (e.key === getScopedKey(uid, 'grade_a_exam_date')) {
        setGradeATargetExamDateState(e.newValue);
      }
      if (e.key === getScopedKey(uid, 'sebi_exam_date')) {
        setSebiTargetExamDateState(e.newValue);
      }
      if (e.key === getScopedKey(uid, 'score_goal')) {
        const val = parseInt(e.newValue, 10);
        if (Number.isFinite(val)) setGradeBTargetScoreGoalState(val);
      }
      if (e.key === getScopedKey(uid, 'grade_a_score_goal')) {
        const val = parseInt(e.newValue, 10);
        if (Number.isFinite(val)) setGradeATargetScoreGoalState(val);
      }
      if (e.key === getScopedKey(uid, 'sebi_score_goal')) {
        const val = parseInt(e.newValue, 10);
        if (Number.isFinite(val)) setSebiTargetScoreGoalState(val);
      }
      if (e.key === getScopedKey(uid, 'syllabus')) {
        try {
          setGradeBSyllabusProgressState(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === getScopedKey(uid, 'grade_a_syllabus')) {
        try {
          setGradeASyllabusProgressState(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === getScopedKey(uid, 'sebi_syllabus')) {
        try {
          setSebiSyllabusProgressState(JSON.parse(e.newValue));
        } catch {}
      }
    };

    const handleResumeSync = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const uid = currentUserIdRef.current || auth.currentUser?.uid;
      if (uid) {
        fetchLatestProfileFromServer(uid);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleResumeSync);
    window.addEventListener('online', handleResumeSync);
    document.addEventListener('visibilitychange', handleResumeSync);

    return () => {
      unsubscribeAuth();
      unsubs.forEach((fn) => fn());
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleResumeSync);
      window.removeEventListener('online', handleResumeSync);
      document.removeEventListener('visibilitychange', handleResumeSync);
    };
  }, [applyProfileData, fetchLatestProfileFromServer]);

  // Unified multi-target Firestore writer keeping all 3 sync documents identical
  const persistSyncedState = useCallback(
    async (
      uid: string,
      overrides: {
        profile?: UserProfile;
        activeExamTrack?: ExamTrack;
        targetExamDate?: string;
        targetScoreGoal?: number;
        customSubjects?: Subject[];
        syllabusProgress?: Record<string, boolean>;
        gradeATargetExamDate?: string;
        gradeATargetScoreGoal?: number;
        gradeASubjects?: Subject[];
        gradeASyllabusProgress?: Record<string, boolean>;
        sebiTargetExamDate?: string;
        sebiTargetScoreGoal?: number;
        sebiSubjects?: Subject[];
        sebiSyllabusProgress?: Record<string, boolean>;
      }
    ) => {
      const nowTs = Date.now();
      lastAppliedTsRef.current = nowTs;
      setSyncStatus('syncing');

      const cur = stateRef.current;
      const nextTrack = overrides.activeExamTrack ?? cur.examTrack ?? 'grade-b';
      const nextDate = overrides.targetExamDate ?? cur.gradeBTargetExamDate ?? DEFAULT_TARGET_DATE;
      const nextGoal = overrides.targetScoreGoal ?? cur.gradeBTargetScoreGoal ?? DEFAULT_SCORE_GOAL;
      const nextSubjects = overrides.customSubjects ?? cur.gradeBSubjects ?? INITIAL_SUBJECTS;
      const nextSyllabus = overrides.syllabusProgress ?? cur.gradeBSyllabusProgress ?? {};
      const nextGradeADate = overrides.gradeATargetExamDate ?? cur.gradeATargetExamDate ?? DEFAULT_GRADE_A_TARGET_DATE;
      const nextGradeAGoal = overrides.gradeATargetScoreGoal ?? cur.gradeATargetScoreGoal ?? DEFAULT_GRADE_A_SCORE_GOAL;
      const nextGradeASubjects = overrides.gradeASubjects ?? cur.gradeASubjects ?? GRADE_A_INITIAL_SUBJECTS;
      const nextGradeASyllabus = overrides.gradeASyllabusProgress ?? cur.gradeASyllabusProgress ?? {};
      const nextSebiDate = overrides.sebiTargetExamDate ?? cur.sebiTargetExamDate ?? DEFAULT_SEBI_TARGET_DATE;
      const nextSebiGoal = overrides.sebiTargetScoreGoal ?? cur.sebiTargetScoreGoal ?? DEFAULT_SEBI_SCORE_GOAL;
      const nextSebiSubjects = overrides.sebiSubjects ?? cur.sebiSubjects ?? SEBI_INITIAL_SUBJECTS;
      const nextSebiSyllabus = overrides.sebiSyllabusProgress ?? cur.sebiSyllabusProgress ?? {};
      const currentAuth = auth.currentUser;

      const baseProfile: UserProfile = {
        displayName:
          currentAuth?.displayName || currentAuth?.email?.split('@')[0] || 'Cadre Officer',
        photoURL: currentAuth?.photoURL || '',
        email: currentAuth?.email || '',
        stream: 'General',
        category: 'General',
        attemptCount: '1st Attempt',
        dailyStudyHours: 4,
        educationBackground: 'Commerce / Economics',
        bio: DEFAULT_BIO,
        phone: '',
        targetExamYear: '2026-27',
        ...(cur.userProfile || {}),
        ...(overrides.profile || {}),
        activeExamTrack: nextTrack,
        targetExamDate: nextDate,
        targetScoreGoal: nextGoal,
        syllabusProgress: nextSyllabus,
        gradeATargetExamDate: nextGradeADate,
        gradeATargetScoreGoal: nextGradeAGoal,
        gradeASyllabusProgress: nextGradeASyllabus,
        sebiTargetExamDate: nextSebiDate,
        sebiTargetScoreGoal: nextSebiGoal,
        sebiSyllabusProgress: nextSebiSyllabus,
        updatedAt: nowTs
      };

      const usersDocPayload = sanitizeForFirestore({
        displayName: baseProfile.displayName || 'Cadre Officer',
        photoURL: baseProfile.photoURL ?? '',
        email: baseProfile.email || '',
        stream: baseProfile.stream || 'General',
        category: baseProfile.category || 'General',
        attemptCount: baseProfile.attemptCount || '1st Attempt',
        dailyStudyHours: baseProfile.dailyStudyHours ?? 4,
        educationBackground: baseProfile.educationBackground || 'Commerce / Economics',
        bio: baseProfile.bio ?? '',
        phone: baseProfile.phone ?? '',
        activeExamTrack: nextTrack,
        targetExamYear: baseProfile.targetExamYear || '2026-27',
        targetExamDate: nextDate,
        targetScoreGoal: nextGoal,
        gradeATargetExamDate: nextGradeADate,
        gradeATargetScoreGoal: nextGradeAGoal,
        sebiTargetExamDate: nextSebiDate,
        sebiTargetScoreGoal: nextSebiGoal,
        updatedAt: nowTs
      });

      const fullSyncPayload = sanitizeForFirestore({
        id: 'profile_sync_' + uid,
        userId: uid,
        type: 'profile_sync',
        profile: sanitizeForFirestore(baseProfile),
        displayName: baseProfile.displayName || 'Cadre Officer',
        photoURL: baseProfile.photoURL ?? '',
        email: baseProfile.email || '',
        stream: baseProfile.stream || 'General',
        category: baseProfile.category || 'General',
        attemptCount: baseProfile.attemptCount || '1st Attempt',
        dailyStudyHours: baseProfile.dailyStudyHours ?? 4,
        educationBackground: baseProfile.educationBackground || 'Commerce / Economics',
        bio: baseProfile.bio ?? '',
        phone: baseProfile.phone ?? '',
        activeExamTrack: nextTrack,
        targetExamDate: nextDate,
        targetScoreGoal: nextGoal,
        targetExamYear: baseProfile.targetExamYear || '2026-27',
        customSubjects: nextSubjects,
        syllabusProgress: nextSyllabus,
        gradeATargetExamDate: nextGradeADate,
        gradeATargetScoreGoal: nextGradeAGoal,
        gradeASubjects: nextGradeASubjects,
        gradeASyllabusProgress: nextGradeASyllabus,
        sebiTargetExamDate: nextSebiDate,
        sebiTargetScoreGoal: nextSebiGoal,
        sebiSubjects: nextSebiSubjects,
        sebiSyllabusProgress: nextSebiSyllabus,
        updatedAt: nowTs
      });

      const testsSyncPayload = sanitizeForFirestore({
        ...fullSyncPayload,
        createdAt: 1,
        status: 'setup',
        isProfileSync: true,
        config: {
          mcqStatic: 0,
          mcqDynamic: 0,
          descStatic: 0,
          descDynamic: 0
        },
        durationSeconds: 0,
        questions: []
      });

      const writeTargets = [
        { path: `users/${uid}`, promise: setDoc(doc(db, 'users', uid), usersDocPayload, { merge: true }) },
        { path: `userSettings/${uid}`, promise: setDoc(doc(db, 'userSettings', uid), fullSyncPayload, { merge: true }) },
        { path: `notes/profile_sync_${uid}`, promise: setDoc(doc(db, 'notes', 'profile_sync_' + uid), fullSyncPayload, { merge: true }) },
        { path: `tests/profile_sync_${uid}`, promise: setDoc(doc(db, 'tests', 'profile_sync_' + uid), testsSyncPayload, { merge: true }) }
      ];

      const results = await Promise.allSettled(writeTargets.map((t) => t.promise));
      const anySuccess = results.some((r) => r.status === 'fulfilled');

      if (!anySuccess) {
        setSyncStatus('error');
        const firstRejectedIdx = results.findIndex((r) => r.status === 'rejected');
        const firstRejected = results[firstRejectedIdx] as PromiseRejectedResult | undefined;
        const failedPath = firstRejectedIdx >= 0 ? writeTargets[firstRejectedIdx].path : `users/${uid}`;
        const errInfo = buildFirestoreErrorInfo(
          firstRejected?.reason || 'Missing or insufficient permissions.',
          OperationType.WRITE,
          failedPath,
          auth.currentUser
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        throw new Error(JSON.stringify(errInfo));
      }

      setLastSyncedAt(nowTs);
      setSyncStatus('synced');
    },
    []
  );

  // Track-scoped derived views
  const subjects = useMemo(
    () =>
      examTrack === 'sebi-grade-a'
        ? sebiSubjects
        : examTrack === 'grade-a'
          ? gradeASubjects
          : gradeBSubjects,
    [examTrack, sebiSubjects, gradeASubjects, gradeBSubjects]
  );

  const allSubjects = useMemo(
    () => [...gradeBSubjects, ...gradeASubjects, ...sebiSubjects],
    [gradeBSubjects, gradeASubjects, sebiSubjects]
  );

  const notes = useMemo(
    () => allNotes.filter((n) => matchesExamTrack(inferRecordTrack(n), examTrack)),
    [allNotes, examTrack]
  );

  const mistakes = useMemo(
    () => allMistakes.filter((m) => matchesExamTrack(inferRecordTrack(m), examTrack)),
    [allMistakes, examTrack]
  );

  const targetExamDate =
    examTrack === 'sebi-grade-a'
      ? sebiTargetExamDate
      : examTrack === 'grade-a'
        ? gradeATargetExamDate
        : gradeBTargetExamDate;
  const targetScoreGoal =
    examTrack === 'sebi-grade-a'
      ? sebiTargetScoreGoal
      : examTrack === 'grade-a'
        ? gradeATargetScoreGoal
        : gradeBTargetScoreGoal;
  const syllabusProgress =
    examTrack === 'sebi-grade-a'
      ? sebiSyllabusProgress
      : examTrack === 'grade-a'
        ? gradeASyllabusProgress
        : gradeBSyllabusProgress;

  const setExamTrack = useCallback((track: ExamTrack) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid;
    setExamTrackState(track);
    setActiveSubject(null);
    if (uid) {
      safeWriteStorage(uid, 'active_track', track);
      persistSyncedState(uid, { activeExamTrack: track }).catch((err) =>
        console.warn('Exam track sync notice:', err)
      );
    } else {
      try {
        localStorage.setItem('rbi_guest_active_track', track);
      } catch {
        // ignore
      }
    }
  }, [persistSyncedState]);

  const setTargetExamDate = (date: string) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid;
    const track = stateRef.current.examTrack;
    if (track === 'sebi-grade-a') {
      setSebiTargetExamDateState(date);
      safeWriteStorage(uid, 'sebi_exam_date', date);
    } else if (track === 'grade-a') {
      setGradeATargetExamDateState(date);
      safeWriteStorage(uid, 'grade_a_exam_date', date);
    } else {
      setGradeBTargetExamDateState(date);
      safeWriteStorage(uid, 'exam_date', date);
    }
    if (userProfile) {
      const updatedProf = {
        ...userProfile,
        ...(track === 'sebi-grade-a'
          ? { sebiTargetExamDate: date }
          : track === 'grade-a'
            ? { gradeATargetExamDate: date }
            : { targetExamDate: date }),
        updatedAt: Date.now()
      };
      setUserProfile(updatedProf);
      safeWriteStorage(uid, 'profile', updatedProf);
    }
    if (uid) {
      persistSyncedState(
        uid,
        track === 'sebi-grade-a'
          ? { sebiTargetExamDate: date }
          : track === 'grade-a'
            ? { gradeATargetExamDate: date }
            : { targetExamDate: date }
      ).catch((err) => console.error('Exam date sync error:', err));
    }
  };

  const setTargetScoreGoal = (score: number) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid;
    const track = stateRef.current.examTrack;
    if (track === 'sebi-grade-a') {
      setSebiTargetScoreGoalState(score);
      safeWriteStorage(uid, 'sebi_score_goal', score.toString());
    } else if (track === 'grade-a') {
      setGradeATargetScoreGoalState(score);
      safeWriteStorage(uid, 'grade_a_score_goal', score.toString());
    } else {
      setGradeBTargetScoreGoalState(score);
      safeWriteStorage(uid, 'score_goal', score.toString());
    }
    if (userProfile) {
      const updatedProf = {
        ...userProfile,
        ...(track === 'sebi-grade-a'
          ? { sebiTargetScoreGoal: score }
          : track === 'grade-a'
            ? { gradeATargetScoreGoal: score }
            : { targetScoreGoal: score }),
        updatedAt: Date.now()
      };
      setUserProfile(updatedProf);
      safeWriteStorage(uid, 'profile', updatedProf);
    }
    if (uid) {
      persistSyncedState(
        uid,
        track === 'sebi-grade-a'
          ? { sebiTargetScoreGoal: score }
          : track === 'grade-a'
            ? { gradeATargetScoreGoal: score }
            : { targetScoreGoal: score }
      ).catch((err) => console.error('Score goal sync error:', err));
    }
  };

  const updateSyllabusProgress = (nextProgress: Record<string, boolean>) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid;
    const track = stateRef.current.examTrack;
    if (track === 'sebi-grade-a') {
      setSebiSyllabusProgressState(nextProgress);
      safeWriteStorage(uid, 'sebi_syllabus', nextProgress);
    } else if (track === 'grade-a') {
      setGradeASyllabusProgressState(nextProgress);
      safeWriteStorage(uid, 'grade_a_syllabus', nextProgress);
    } else {
      setGradeBSyllabusProgressState(nextProgress);
      safeWriteStorage(uid, 'syllabus', nextProgress);
    }
    if (uid) {
      persistSyncedState(
        uid,
        track === 'sebi-grade-a'
          ? { sebiSyllabusProgress: nextProgress }
          : track === 'grade-a'
            ? { gradeASyllabusProgress: nextProgress }
            : { syllabusProgress: nextProgress }
      ).catch((err) => console.error('Syllabus progress sync error:', err));
    }
  };

  const updateSubject = (updated: Subject) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid;
    const track = inferRecordTrack(updated);
    if (track === 'sebi-grade-a') {
      setSebiSubjects((prev) => {
        const next = prev.map((s) => (s.id === updated.id ? updated : s));
        safeWriteStorage(uid, 'sebi_subjects', next);
        if (uid) {
          persistSyncedState(uid, { sebiSubjects: next }).catch((err) =>
            console.error('SEBI subject update sync error:', err)
          );
        }
        return next;
      });
    } else if (track === 'grade-a') {
      setGradeASubjects((prev) => {
        const next = prev.map((s) => (s.id === updated.id ? updated : s));
        safeWriteStorage(uid, 'grade_a_subjects', next);
        if (uid) {
          persistSyncedState(uid, { gradeASubjects: next }).catch((err) =>
            console.error('Grade A subject update sync error:', err)
          );
        }
        return next;
      });
    } else {
      setGradeBSubjects((prev) => {
        const next = prev.map((s) => (s.id === updated.id ? updated : s));
        safeWriteStorage(uid, 'subjects', next);
        if (uid) {
          persistSyncedState(uid, { customSubjects: next }).catch((err) =>
            console.error('Subject update sync error:', err)
          );
        }
        return next;
      });
    }
    if (activeSubject && activeSubject.id === updated.id) {
      setActiveSubject(updated);
    }
  };

  const resetSubjectsToDefault = () => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid;
    const track = stateRef.current.examTrack;
    if (track === 'sebi-grade-a') {
      setSebiSubjects(SEBI_INITIAL_SUBJECTS);
      safeWriteStorage(uid, 'sebi_subjects', SEBI_INITIAL_SUBJECTS);
      if (uid) {
        persistSyncedState(uid, { sebiSubjects: SEBI_INITIAL_SUBJECTS }).catch((err) =>
          console.error('SEBI subject reset sync error:', err)
        );
      }
    } else if (track === 'grade-a') {
      setGradeASubjects(GRADE_A_INITIAL_SUBJECTS);
      safeWriteStorage(uid, 'grade_a_subjects', GRADE_A_INITIAL_SUBJECTS);
      if (uid) {
        persistSyncedState(uid, { gradeASubjects: GRADE_A_INITIAL_SUBJECTS }).catch((err) =>
          console.error('Grade A subject reset sync error:', err)
        );
      }
    } else {
      setGradeBSubjects(INITIAL_SUBJECTS);
      safeWriteStorage(uid, 'subjects', INITIAL_SUBJECTS);
      if (uid) {
        persistSyncedState(uid, { customSubjects: INITIAL_SUBJECTS }).catch((err) =>
          console.error('Subject reset sync error:', err)
        );
      }
    }
  };

  const addNote = (noteData: Omit<SubjectNote, 'id' | 'uploadedAt'>): SubjectNote => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid || '';
    const resolvedTrack = inferRecordTrack({
      examTrack: noteData.examTrack || stateRef.current.examTrack,
      subjectSlug: noteData.subjectSlug
    });
    const newNote: SubjectNote = {
      ...noteData,
      examTrack: resolvedTrack,
      id: 'note_' + Date.now() + '_' + Math.random().toString(36).substring(7),
      userId: uid,
      uploadedAt: Date.now()
    };

    setAllNotes((prev) => {
      const next = [newNote, ...prev];
      safeWriteStorage(uid, 'notes', next);
      return next;
    });

    if (uid) {
      setDoc(doc(db, 'notes', newNote.id), sanitizeForFirestore(newNote), { merge: true }).catch(
        console.error
      );
    }

    return newNote;
  };

  const deleteNote = (id: string) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid || '';
    setAllNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      safeWriteStorage(uid, 'notes', next);
      return next;
    });

    deleteDoc(doc(db, 'notes', id)).catch(console.error);
  };

  const recordMistake = (data: Omit<MistakeEntry, 'id' | 'createdAt' | 'reviewCount'>) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid || '';
    const resolvedTrack = inferRecordTrack({
      examTrack: data.examTrack || stateRef.current.examTrack,
      subjectSlug: data.subjectSlug
    });
    setAllMistakes((prev) => {
      const existingIdx = prev.findIndex(
        (m) => m.questionId === data.questionId && m.testId === data.testId
      );
      if (existingIdx !== -1) return prev;

      const newEntry: MistakeEntry = {
        ...data,
        examTrack: resolvedTrack,
        id: 'mistake_' + Date.now() + '_' + Math.random().toString(36).substring(7),
        userId: uid,
        createdAt: Date.now(),
        reviewCount: 0,
        leitnerBox: data.leitnerBox || 1,
        nextReviewDue: Date.now() + 24 * 60 * 60 * 1000
      };
      const next = [newEntry, ...prev];
      safeWriteStorage(uid, 'mistakes', next);

      if (uid) {
        setDoc(doc(db, 'mistakes', newEntry.id), sanitizeForFirestore(newEntry), {
          merge: true
        }).catch(console.error);
      }

      return next;
    });
  };

  const updateMistakeBox = (id: string, promoted: boolean) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid || '';
    setAllMistakes((prev) => {
      const next = prev.map((m) => {
        if (m.id !== id) return m;
        const newBox = promoted ? Math.min(5, m.leitnerBox + 1) : 1;
        const intervals = [1, 3, 7, 14, 30];
        const days = intervals[newBox - 1] || 1;
        const updated = {
          ...m,
          userId: uid || m.userId,
          leitnerBox: newBox,
          reviewCount: m.reviewCount + 1,
          lastReviewedAt: Date.now(),
          nextReviewDue: Date.now() + days * 24 * 60 * 60 * 1000
        };

        if (uid) {
          setDoc(doc(db, 'mistakes', id), sanitizeForFirestore(updated), { merge: true }).catch(
            console.error
          );
        }

        return updated;
      });
      safeWriteStorage(uid, 'mistakes', next);
      return next;
    });
  };

  const deleteMistake = (id: string) => {
    const uid = currentUserIdRef.current || auth.currentUser?.uid || '';
    setAllMistakes((prev) => {
      const next = prev.filter((m) => m.id !== id);
      safeWriteStorage(uid, 'mistakes', next);
      return next;
    });

    deleteDoc(doc(db, 'mistakes', id)).catch(console.error);
  };

  const updateUserProfile = async (profileData: Partial<UserProfile>) => {
    const currentAuth = auth.currentUser;
    const uid = currentAuth?.uid || currentUserIdRef.current;
    const prevProfile = userProfile;
    const prevDate = gradeBTargetExamDate;
    const prevGoal = gradeBTargetScoreGoal;
    const prevGradeADate = gradeATargetExamDate;
    const prevGradeAGoal = gradeATargetScoreGoal;
    const prevSebiDate = sebiTargetExamDate;
    const prevSebiGoal = sebiTargetScoreGoal;
    const prevTs = lastAppliedTsRef.current;

    const nowTs = Date.now();
    lastAppliedTsRef.current = nowTs;

    const merged: UserProfile = {
      displayName: currentAuth?.displayName || currentAuth?.email?.split('@')[0] || 'Cadre Officer',
      photoURL: currentAuth?.photoURL || '',
      email: currentAuth?.email || '',
      stream: 'General',
      category: 'General',
      attemptCount: '1st Attempt',
      dailyStudyHours: 4,
      educationBackground: 'Commerce / Economics',
      bio: DEFAULT_BIO,
      phone: '',
      targetExamYear: '2026-27',
      ...(userProfile || {}),
      ...profileData,
      updatedAt: nowTs
    };

    setUserProfile(merged);
    safeWriteStorage(uid, 'profile', merged);

    if (profileData.targetExamDate) {
      setGradeBTargetExamDateState(profileData.targetExamDate);
      safeWriteStorage(uid, 'exam_date', profileData.targetExamDate);
    }
    if (profileData.targetScoreGoal !== undefined) {
      setGradeBTargetScoreGoalState(profileData.targetScoreGoal);
      safeWriteStorage(uid, 'score_goal', profileData.targetScoreGoal.toString());
    }
    if (profileData.gradeATargetExamDate) {
      setGradeATargetExamDateState(profileData.gradeATargetExamDate);
      safeWriteStorage(uid, 'grade_a_exam_date', profileData.gradeATargetExamDate);
    }
    if (profileData.gradeATargetScoreGoal !== undefined) {
      setGradeATargetScoreGoalState(profileData.gradeATargetScoreGoal);
      safeWriteStorage(uid, 'grade_a_score_goal', profileData.gradeATargetScoreGoal.toString());
    }
    if (profileData.sebiTargetExamDate) {
      setSebiTargetExamDateState(profileData.sebiTargetExamDate);
      safeWriteStorage(uid, 'sebi_exam_date', profileData.sebiTargetExamDate);
    }
    if (profileData.sebiTargetScoreGoal !== undefined) {
      setSebiTargetScoreGoalState(profileData.sebiTargetScoreGoal);
      safeWriteStorage(uid, 'sebi_score_goal', profileData.sebiTargetScoreGoal.toString());
    }

    if (currentAuth) {
      const authUpdates: { displayName?: string; photoURL?: string | null } = {};
      if (merged.displayName && merged.displayName.trim() !== '') {
        authUpdates.displayName = merged.displayName.trim();
      }
      if (typeof merged.photoURL === 'string') {
        if (merged.photoURL.startsWith('http://') || merged.photoURL.startsWith('https://')) {
          if (merged.photoURL.length <= 2048) {
            authUpdates.photoURL = merged.photoURL;
          }
        }
      }

      if (Object.keys(authUpdates).length > 0) {
        try {
          await updateProfile(currentAuth, authUpdates);
        } catch (authErr) {
          console.warn('Firebase Auth updateProfile note:', authErr);
        }
      }
    }

    if (uid) {
      try {
        await persistSyncedState(uid, {
          profile: merged,
          targetExamDate: profileData.targetExamDate,
          targetScoreGoal: profileData.targetScoreGoal,
          gradeATargetExamDate: profileData.gradeATargetExamDate,
          gradeATargetScoreGoal: profileData.gradeATargetScoreGoal,
          sebiTargetExamDate: profileData.sebiTargetExamDate,
          sebiTargetScoreGoal: profileData.sebiTargetScoreGoal
        });
      } catch (err) {
        lastAppliedTsRef.current = prevTs;
        setUserProfile(prevProfile);
        if (prevProfile) {
          safeWriteStorage(uid, 'profile', prevProfile);
        }
        if (profileData.targetExamDate !== undefined) {
          setGradeBTargetExamDateState(prevDate);
          safeWriteStorage(uid, 'exam_date', prevDate);
        }
        if (profileData.targetScoreGoal !== undefined) {
          setGradeBTargetScoreGoalState(prevGoal);
          safeWriteStorage(uid, 'score_goal', prevGoal.toString());
        }
        if (profileData.gradeATargetExamDate !== undefined) {
          setGradeATargetExamDateState(prevGradeADate);
          safeWriteStorage(uid, 'grade_a_exam_date', prevGradeADate);
        }
        if (profileData.gradeATargetScoreGoal !== undefined) {
          setGradeATargetScoreGoalState(prevGradeAGoal);
          safeWriteStorage(uid, 'grade_a_score_goal', prevGradeAGoal.toString());
        }
        if (profileData.sebiTargetExamDate !== undefined) {
          setSebiTargetExamDateState(prevSebiDate);
          safeWriteStorage(uid, 'sebi_exam_date', prevSebiDate);
        }
        if (profileData.sebiTargetScoreGoal !== undefined) {
          setSebiTargetScoreGoalState(prevSebiGoal);
          safeWriteStorage(uid, 'sebi_score_goal', prevSebiGoal.toString());
        }
        throw err;
      }
    }
  };

  return (
    <SubjectContext.Provider
      value={{
        examTrack,
        setExamTrack,
        subjects,
        allSubjects,
        activeSubject,
        setActiveSubject,
        targetExamDate,
        setTargetExamDate,
        targetScoreGoal,
        setTargetScoreGoal,
        userProfile,
        updateUserProfile,
        syllabusProgress,
        updateSyllabusProgress,
        notes,
        allNotes,
        addNote,
        deleteNote,
        mistakes,
        allMistakes,
        recordMistake,
        updateMistakeBox,
        deleteMistake,
        updateSubject,
        resetSubjectsToDefault,
        syncStatus,
        lastSyncedAt,
        refreshSync
      }}
    >
      {children}
    </SubjectContext.Provider>
  );
};

export function useSubject() {
  const context = useContext(SubjectContext);
  if (!context) {
    throw new Error('useSubject must be used within a SubjectProvider');
  }
  return context;
}
