import { useState, useEffect, useRef, useMemo } from 'react';
import { User } from 'firebase/auth';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useParams, useNavigate } from 'react-router-dom';
import { TestAttempt } from '../types';
import { Clock, ChevronLeft, ChevronRight, Flag, BookOpen, RotateCcw, ChevronUp, ChevronDown, Award, Lock, ArrowRight, XCircle, Trash2, LogOut } from 'lucide-react';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'motion/react';
import { evaluateAndPersistTest } from '../services/evaluation';
import { getPreloadedTest, clearPreloadedTest, waitForPendingTestWrite } from '../utils/reattempt';
import { handleFirestoreError, OperationType } from '../utils/firestore';
import { AtmosphericBackground } from '../components/AtmosphericBackground';
import { FuturisticSpinner, FuturisticProgressBar, FuturisticScreenLoader } from '../components/FuturisticLoader';
import { MotionModal, SPRING_SNAPPY } from '../components/MotionPrimitives';
import { DiVisualRenderer } from '../components/exam/DiVisualRenderer';

export function Exam({ user }: { user: User }) {
  const { testId } = useParams();
  const navigate = useNavigate();
  
  const [test, setTest] = useState<TestAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const hasLoadedRef = useRef(false);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answersRef = useRef(answers);
  const mainScrollRef = useRef<HTMLDivElement>(null);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const [evalProgress, setEvalProgress] = useState<{ message: string; percent: number } | null>(null);
  
  // Keep ref up to date
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // Scroll to top when question changes
  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentIndex]);
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [activeSectionIndex, setActiveSectionIndex] = useState<number>(0);
  const [sectionTimers, setSectionTimers] = useState<number[]>([]);
  const [showSectionConfirm, setShowSectionConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showTerminateConfirm, setShowTerminateConfirm] = useState(false);
  const [terminating, setTerminating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const isTerminatedRef = useRef(false);
  const hasUserModifiedAnswersRef = useRef(false);
  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasSections = Array.isArray(test?.sections) && test!.sections!.length > 0;
  const isSectionalLocked = Boolean(hasSections && test?.sectionalTimingEnabled);

  useEffect(() => {
    let isCancelled = false;

    const initLoadedTest = (fullTest: TestAttempt, skipLocalStorageRestore: boolean) => {
      if (isCancelled) return;
      setTest(fullTest);
      const initialAnswers = fullTest.answers || {};
      setAnswers(initialAnswers);
      answersRef.current = initialAnswers;
      hasLoadedRef.current = true;

      const sections = Array.isArray(fullTest.sections) ? fullTest.sections : [];
      if (sections.length > 0 && fullTest.sectionalTimingEnabled) {
        const storageKey = `rbi_cbt_state_${fullTest.id}`;
        let restoredIdx = 0;
        let restoredTimers = sections.map(s => s.durationSeconds);

        if (!skipLocalStorageRestore) {
          try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
              const parsed = JSON.parse(raw);
              if (
                typeof parsed.activeSectionIndex === 'number' &&
                Array.isArray(parsed.sectionTimers) &&
                parsed.sectionTimers.length === sections.length
              ) {
                restoredIdx = Math.min(Math.max(0, parsed.activeSectionIndex), sections.length - 1);
                restoredTimers = parsed.sectionTimers.map((t: any) => Math.max(0, Number(t) || 0));

                if (fullTest.status === 'in-progress' && typeof parsed.lastSavedAt === 'number') {
                  let elapsed = Math.max(0, Math.floor((Date.now() - parsed.lastSavedAt) / 1000));
                  while (elapsed > 0 && restoredIdx < sections.length) {
                    if (restoredTimers[restoredIdx] > elapsed) {
                      restoredTimers[restoredIdx] -= elapsed;
                      elapsed = 0;
                    } else {
                      elapsed -= restoredTimers[restoredIdx];
                      restoredTimers[restoredIdx] = 0;
                      if (restoredIdx < sections.length - 1) {
                        restoredIdx += 1;
                      } else {
                        elapsed = 0;
                      }
                    }
                  }
                }
              }
            }
          } catch {
            // Fallback to fresh section timers
          }
        }

        setActiveSectionIndex(restoredIdx);
        setSectionTimers(restoredTimers);
        setCurrentIndex(sections[restoredIdx]?.startIndex || 0);
      } else {
        let currentLeft = fullTest.durationSeconds;
        if (!skipLocalStorageRestore && fullTest.status === 'in-progress' && fullTest.startedAt) {
          const elapsed = Math.floor((Date.now() - fullTest.startedAt) / 1000);
          currentLeft = Math.max(0, fullTest.durationSeconds - elapsed);
        }
        setTimeLeft(currentLeft);
      }

      setLoading(false);
    };

    const fetchTest = async () => {
      if (!testId) return;
      isTerminatedRef.current = false;
      hasUserModifiedAnswersRef.current = false;
      hasLoadedRef.current = false;
      setShowTerminateConfirm(false);
      setTerminating(false);
      setActionError(null);
      setAnswers({});
      answersRef.current = {};
      setMarkedForReview({});
      setCurrentIndex(0);
      setActiveSectionIndex(0);
      setSectionTimers([]);
      setTimeLeft(0);

      // Fast path: use already-cloned in-memory questions for instant launch (<5ms)
      const preloaded = getPreloadedTest(testId);
      if (preloaded) {
        initLoadedTest(preloaded, true);
        return;
      }

      setLoading(true);
      try {
        const docRef = doc(db, 'tests', testId);
        const snap = await getDoc(docRef);
        if (isCancelled) return;

        if (snap.exists()) {
          const data = snap.data() as TestAttempt;
          const fullTest = { ...data, id: snap.id };
          initLoadedTest(fullTest, false);

          if (data.status === 'setup') {
            updateDoc(docRef, {
              status: 'in-progress',
              startedAt: Date.now(),
              userId: user.uid
            }).catch((err) => {
              console.error('Failed to mark test in-progress:', err);
            });
          }
        } else {
          setLoading(false);
        }
      } catch (err) {
        console.error('Error loading exam:', err);
        if (!isCancelled) setLoading(false);
      }
    };

    fetchTest();
    return () => {
      isCancelled = true;
    };
  }, [testId, user.uid]);

  // Persist sectional CBT state cleanly to localStorage
  useEffect(() => {
    if (!test || !isSectionalLocked || sectionTimers.length === 0) return;
    try {
      localStorage.setItem(
        `rbi_cbt_state_${test.id}`,
        JSON.stringify({
          activeSectionIndex,
          sectionTimers,
          lastSavedAt: Date.now()
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [test, isSectionalLocked, activeSectionIndex, sectionTimers]);

  // Global Flexible Clock countdown
  useEffect(() => {
    if (isSectionalLocked || timeLeft <= 0 || loading || !test || submitting) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isSectionalLocked, timeLeft, loading, test, submitting]);

  // Sectional Clock countdown (auto-locks finished section & unlocks next section)
  useEffect(() => {
    if (!isSectionalLocked || loading || !test || submitting) return;
    const sections = test.sections || [];
    if (sections.length === 0) return;

    const currentSecRemaining = sectionTimers[activeSectionIndex] ?? 0;
    if (currentSecRemaining <= 0) return;

    const timer = setInterval(() => {
      setSectionTimers(prev => {
        const next = [...prev];
        const curr = next[activeSectionIndex] ?? 0;
        if (curr <= 1) {
          next[activeSectionIndex] = 0;
          if (activeSectionIndex < sections.length - 1) {
            const nextSecIdx = activeSectionIndex + 1;
            setActiveSectionIndex(nextSecIdx);
            setCurrentIndex(sections[nextSecIdx].startIndex);
          } else {
            handleSubmit();
          }
        } else {
          next[activeSectionIndex] = curr - 1;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSectionalLocked, loading, test, activeSectionIndex, submitting, sectionTimers.length]);

  useEffect(() => {
    if (
      !testId ||
      loading ||
      !hasLoadedRef.current ||
      !hasUserModifiedAnswersRef.current ||
      isTerminatedRef.current ||
      submitting
    ) {
      return;
    }

    const save = async () => {
      if (isTerminatedRef.current) return;
      try {
        const writeStatus = await waitForPendingTestWrite(testId);
        if (!writeStatus.ok || isTerminatedRef.current) return;
        await updateDoc(doc(db, 'tests', testId), { answers, userId: user.uid });
      } catch (err) {
        if (!isTerminatedRef.current) {
          console.error('Failed to auto-save answers:', err);
        }
      }
    };

    const t = setTimeout(save, 1500);
    autoSaveTimeoutRef.current = t;
    return () => {
      clearTimeout(t);
      if (autoSaveTimeoutRef.current === t) {
        autoSaveTimeoutRef.current = null;
      }
    };
  }, [answers, testId, loading, submitting, user.uid]);

  const displayedSectionIndex = useMemo(() => {
    if (!hasSections || !test?.sections) return 0;
    if (isSectionalLocked) return activeSectionIndex;
    const idx = test.sections.findIndex(s => currentIndex >= s.startIndex && currentIndex <= s.endIndex);
    return idx !== -1 ? idx : 0;
  }, [hasSections, test, isSectionalLocked, activeSectionIndex, currentIndex]);

  const activeSectionMeta = hasSections && test?.sections ? test.sections[displayedSectionIndex] : null;

  const handleAnswerChange = (val: string) => {
    if (!test || isTerminatedRef.current) return;
    hasUserModifiedAnswersRef.current = true;
    const q = test.questions[currentIndex];
    const qId = q.id || currentIndex.toString();
    const nextAnswers = { 
      ...answers, 
      [qId]: val
    };
    if (q.id && q.id !== currentIndex.toString()) {
      delete nextAnswers[currentIndex.toString()];
    }
    setAnswers(nextAnswers);
    answersRef.current = nextAnswers;
  };

  const handleClearResponse = async () => {
    if (!test || isTerminatedRef.current) return;
    hasUserModifiedAnswersRef.current = true;
    const q = test.questions[currentIndex];
    const qId = q.id || currentIndex.toString();
    const nextAnswers = { ...answers };
    delete nextAnswers[qId];
    delete nextAnswers[currentIndex.toString()];
    setAnswers(nextAnswers);
    answersRef.current = nextAnswers;
    if (testId) {
      try {
        const writeStatus = await waitForPendingTestWrite(testId);
        if (!writeStatus.ok || isTerminatedRef.current) return;
        await updateDoc(doc(db, 'tests', testId), { answers: nextAnswers, userId: user.uid });
      } catch (err) {
        console.error('Failed to sync cleared answer to Firestore:', err);
      }
    }
  };

  const handleMarkReview = () => {
    if (!test) return;
    const qId = test.questions[currentIndex].id || currentIndex.toString();
    setMarkedForReview(prev => ({ ...prev, [qId]: !prev[qId] }));
  };

  const minAllowedIndex = isSectionalLocked && activeSectionMeta ? activeSectionMeta.startIndex : 0;
  const maxAllowedIndex = isSectionalLocked && activeSectionMeta
    ? activeSectionMeta.endIndex
    : (test ? test.questions.length - 1 : 0);

  const handleNext = () => {
    if (test && currentIndex < maxAllowedIndex) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > minAllowedIndex) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleAdvanceSection = () => {
    if (!test?.sections || activeSectionIndex >= test.sections.length - 1) return;
    const nextSecIdx = activeSectionIndex + 1;
    setActiveSectionIndex(nextSecIdx);
    setCurrentIndex(test.sections[nextSecIdx].startIndex);
    setShowSectionConfirm(false);
  };

  const handleTerminateExam = async () => {
    if (!test || terminating || submitting) return;
    isTerminatedRef.current = true;
    setTerminating(true);
    setActionError(null);

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = null;
    }

    try {
      localStorage.removeItem(`rbi_cbt_state_${test.id}`);
    } catch {
      // Ignore storage errors
    }
    clearPreloadedTest(test.id);

    try {
      const writeStatus = await waitForPendingTestWrite(test.id);
      if (writeStatus.ok) {
        await deleteDoc(doc(db, 'tests', test.id));
      }
      navigate('/');
    } catch (err: any) {
      isTerminatedRef.current = false;
      setTerminating(false);
      console.error('Failed to terminate exam:', err);
      try {
        handleFirestoreError(err, OperationType.DELETE, `tests/${test.id}`, user);
      } catch {
        // Logged structured Firestore error details
      }
      setActionError(err?.message || 'Unable to terminate and delete this exam attempt. Please try again.');
    }
  };

  const handleSaveAndExit = async () => {
    if (!test || terminating || submitting) return;
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = null;
    }
    clearPreloadedTest(test.id);
    try {
      const writeStatus = await waitForPendingTestWrite(test.id);
      if (writeStatus.ok && hasUserModifiedAnswersRef.current) {
        await updateDoc(doc(db, 'tests', test.id), {
          answers: answersRef.current,
          userId: user.uid
        });
      }
    } catch (err) {
      console.error('Failed to flush answers before exiting:', err);
    }
    navigate('/');
  };

  const handleSubmit = async () => {
    if (!test || submitting || isTerminatedRef.current) return;
    setSubmitting(true);
    setShowConfirm(false);
    setShowSectionConfirm(false);
    setShowTerminateConfirm(false);
    setEvalProgress({ message: 'Scoring multiple-choice questions...', percent: 15 });

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = null;
    }

    try {
      localStorage.removeItem(`rbi_cbt_state_${test.id}`);
    } catch {
      // Ignore
    }
    clearPreloadedTest(test.id);
    
    // Combine answers from test.answers, current answers state, and answersRef to ensure 0 lost answers
    const cleanAnswers: Record<string, string> = {};
    if (test.answers) {
      Object.entries(test.answers).forEach(([k, v]) => {
        if (v !== undefined && v !== null && typeof v === 'string') cleanAnswers[k] = v;
      });
    }
    Object.entries(answers).forEach(([k, v]) => {
      if (v !== undefined && v !== null && typeof v === 'string') cleanAnswers[k] = v;
    });
    Object.entries(answersRef.current).forEach(([k, v]) => {
      if (v !== undefined && v !== null && typeof v === 'string') cleanAnswers[k] = v;
    });
    
    const initialQuestions = test.questions.map((q, i) => {
      const qId = q.id || i.toString();
      const ans = cleanAnswers[qId] || cleanAnswers[i.toString()] || (q.id ? cleanAnswers[q.id] : null) || null;
      return { 
        ...q, 
        id: qId,
        userAnswer: ans || null 
      };
    });

    const pendingAttempt: TestAttempt = {
      ...test,
      status: 'completed',
      submittedAt: Date.now(),
      answers: cleanAnswers,
      questions: initialQuestions,
      userId: user.uid
    };

    try {
      await waitForPendingTestWrite(test.id);
      await evaluateAndPersistTest(
        test.id,
        pendingAttempt,
        user.uid,
        (msg, pct) => {
          setEvalProgress({ message: msg, percent: pct || 50 });
        }
      );
      navigate(`/results/${test.id}`);
    } catch (e) {
      console.error("Submission evaluation error:", e);
      // Fallback update to guarantee test status is saved as completed
      try {
        await waitForPendingTestWrite(test.id);
        await updateDoc(doc(db, 'tests', test.id), {
          status: 'completed',
          submittedAt: Date.now(),
          answers: cleanAnswers,
          userId: user.uid
        });
      } catch (innerErr) {
        console.error("Fallback update failed:", innerErr);
      }
      navigate(`/results/${test.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !test) {
    return (
      <div className="fixed inset-0 z-50 min-h-screen flex items-center justify-center bg-[#FAF8EC] dark:bg-[#141413]">
        <FuturisticScreenLoader
          title="RBI Grade B Examination"
          subtitle="INITIALIZING QUESTION CARDS & SECURE ENVIRONMENT..."
          color="teal"
        />
      </div>
    );
  }

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQ = test.questions[currentIndex];
  const currentQId = currentQ.id || currentIndex.toString();

  const isQuestionAnswered = (idx: number) => {
    if (!test || !test.questions[idx]) return false;
    const q = test.questions[idx];
    const qId = q.id || idx.toString();
    const val = answers[qId] || (q.id ? answers[idx.toString()] : undefined);
    return typeof val === 'string' && val.trim() !== '';
  };

  const attemptedCount = test.questions.filter((_, i) => isQuestionAnswered(i)).length;
  const activeTimerSeconds = isSectionalLocked
    ? (sectionTimers[activeSectionIndex] ?? 0)
    : timeLeft;

  const paletteStartIndex = activeSectionMeta ? activeSectionMeta.startIndex : 0;
  const paletteEndIndex = activeSectionMeta ? activeSectionMeta.endIndex : test.questions.length - 1;
  const paletteIndices: number[] = [];
  for (let i = paletteStartIndex; i <= paletteEndIndex; i++) {
    paletteIndices.push(i);
  }

  const sectionQuestionNumber = activeSectionMeta
    ? (currentIndex - activeSectionMeta.startIndex + 1)
    : (currentIndex + 1);
  const sectionQuestionTotal = activeSectionMeta
    ? activeSectionMeta.questionCount
    : test.questions.length;

  const isSebiTest = test.examTrack === 'sebi-grade-a' || Boolean(test.subjectSlug?.startsWith('sebi-'));
  const isGradeATest = !isSebiTest && (test.examTrack === 'grade-a' || Boolean(test.subjectSlug?.startsWith('grade-a-')));
  const trackLabel = isSebiTest ? 'SEBI Grade A' : isGradeATest ? 'RBI Grade A' : 'RBI Grade B';
  const paperLabel = isSebiTest ? 'Paper 1' : isGradeATest ? 'Paper 2' : 'Paper II';

  const isEnglishWritingQuestion =
    currentQ.sectionId === 'sub_english_writing' ||
    currentQ.sectionId === 'sub_ga_english_writing' ||
    currentQ.sectionId === 'sub_sebi_english_writing' ||
    currentQ.subjectSlug === 'english-writing' ||
    currentQ.subjectSlug === 'grade-a-english-writing' ||
    currentQ.subjectSlug === 'sebi-english-writing' ||
    test.subjectSlug === 'english-writing' ||
    test.subjectSlug === 'grade-a-english-writing' ||
    test.subjectSlug === 'sebi-english-writing';

  const isPrecisQuestion =
    currentQ.type === 'Descriptive' &&
    /pr[eé]cis/i.test(`${currentQ.topic || ''} ${currentQ.text || ''}`);

  const currentDescAnswer = currentQ.type === 'Descriptive' ? (answers[currentQId] || '') : '';
  const currentTitleMatch = currentDescAnswer.match(/^\s*title\s*:\s*([^\n]+)\n+([\s\S]*)$/i);
  const currentBodyWordCount = currentTitleMatch
    ? currentTitleMatch[2].trim().split(/\s+/).filter(Boolean).length
    : currentDescAnswer.trim().split(/\s+/).filter(Boolean).length;
  const currentTotalWordCount = currentDescAnswer.trim().split(/\s+/).filter(Boolean).length;

  const mcqMarkLabel = currentQ.maxMarks
    ? `+${currentQ.maxMarks} Mark${currentQ.maxMarks > 1 ? 's' : ''}`
    : '+1 Mark';
  const negRate = test.negativeMarks === 0
    ? 0
    : (typeof test.negativeMarks === 'number' && test.negativeMarks > 0 ? test.negativeMarks : 0.25);
  const mcqNegVal = negRate === 0
    ? 0
    : Number((negRate * (currentQ.maxMarks || 1)).toFixed(2));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.995 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.995 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      data-lenis-prevent
      className="fixed inset-0 z-50 bg-[#FAF8EC] dark:bg-[#141413] text-[#141413] dark:text-[#FAF8EC] font-sans selection:bg-[#ECD5FF] selection:text-[#141413] flex flex-col overflow-hidden transition-colors duration-300"
    >
      
      {/* Editorial Atmospheric Grid */}
      <AtmosphericBackground />

      {/* Top Bar */}
      <header className="relative z-20 h-14 sm:h-[68px] bg-[#FAF8EC]/95 dark:bg-[#141413]/95 border-b border-[#E5E1CE] dark:border-[#2E2E2A] flex items-center justify-between px-3 sm:px-6 shrink-0 gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#ECD5FF] border-[1.5px] border-[#141413] flex items-center justify-center text-[#141413] shrink-0">
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-heading text-xs sm:text-lg font-black tracking-tight text-[#141413] dark:text-[#FAF8EC] truncate">
                {isSebiTest ? 'SEBI GRADE A' : isGradeATest ? 'RBI GRADE A' : 'RBI GRADE B'} <span className="hidden md:inline text-[#0D47FF] dark:text-[#ECD5FF]">× Engine</span>
              </span>
              {test.reattemptOfTestId && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-[#FFD426] text-[#141413] border border-[#141413] text-[10px] font-mono font-bold uppercase tracking-wider shrink-0">
                  Reattempt
                </span>
              )}
            </div>
            {test.isFullPhaseExam && (
              <span className="hidden sm:block text-[10px] font-mono font-bold uppercase tracking-wider text-[#66665E] dark:text-[#A3A399] truncate">
                {test.subjectName}
              </span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div
            className="flex items-center gap-1.5 sm:gap-2 bg-[#FFFFFF] dark:bg-[#1C1C1A] border-[1.5px] border-[#141413] dark:border-[#2E2E2A] px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl font-mono text-xs sm:text-sm font-bold text-[#141413] dark:text-[#FAF8EC] tabular-nums whitespace-nowrap"
            title={isSectionalLocked ? `Section timer: ${activeSectionMeta?.name || ''}` : 'Remaining exam clock'}
          >
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0D47FF] dark:text-[#ECD5FF] shrink-0" />
            {isSectionalLocked && activeSectionMeta && (
              <span className="hidden md:inline text-[10px] uppercase text-[#66665E] dark:text-[#A3A399] mr-0.5">
                {activeSectionMeta.shortName}:
              </span>
            )}
            <span className={activeTimerSeconds < 300 ? 'text-rose-600 dark:text-rose-400' : ''}>
              {formatTime(activeTimerSeconds)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setShowTerminateConfirm(true);
            }}
            className="inline-flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-[1.5px] border-rose-500/40 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl font-bold transition-colors whitespace-nowrap text-xs sm:text-sm cursor-pointer"
            title="Terminate or exit this exam"
          >
            <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="sm:hidden">Exit</span>
            <span className="hidden sm:inline">Terminate</span>
          </button>
          <button
            onClick={() => setShowConfirm(true)}
            className="bg-[#0D47FF] hover:bg-[#0936CC] text-white border-[1.5px] border-[#141413] shadow-[3px_3px_0px_#141413] dark:shadow-[3px_3px_0px_#ECD5FF] active:translate-y-[1px] px-2.5 sm:px-5 py-1.5 sm:py-2 rounded-xl font-bold transition-all whitespace-nowrap text-xs sm:text-sm cursor-pointer"
          >
            Submit
          </button>
        </div>
      </header>

      {/* Multi-Section / Multi-Paper Bar for Full-Length Phase 1 & Phase 2 */}
      {hasSections && test.sections && (
        <div className="relative z-20 bg-[#FFFFFF] dark:bg-[#1C1C1A] border-b border-[#E5E1CE] dark:border-[#2E2E2A] px-3 sm:px-6 py-2 shrink-0 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {test.sections.map((sec, sIdx) => {
            const isActive = sIdx === displayedSectionIndex;
            const isLocked = isSectionalLocked && sIdx !== activeSectionIndex;
            const isCompletedLocked = isSectionalLocked && sIdx < activeSectionIndex;
            let secAnswered = 0;
            for (let qIdx = sec.startIndex; qIdx <= sec.endIndex; qIdx++) {
              if (isQuestionAnswered(qIdx)) secAnswered++;
            }

            return (
              <button
                key={sec.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (!isLocked) {
                    setCurrentIndex(sec.startIndex);
                  }
                }}
                className={clsx(
                  'flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap transition-all shrink-0',
                  isActive
                    ? 'bg-[#ECD5FF] text-[#141413] border-[#141413] shadow-[2px_2px_0px_#141413] cursor-pointer'
                    : isLocked
                      ? 'bg-[#FAF8EC]/60 dark:bg-[#141413]/50 text-[#66665E]/70 dark:text-[#A3A399]/60 border-[#E5E1CE] dark:border-[#2E2E2A] opacity-65 cursor-not-allowed'
                      : 'bg-[#FAF8EC] dark:bg-[#141413] text-[#141413] dark:text-[#FAF8EC] border-[#E5E1CE] dark:border-[#2E2E2A] hover:border-[#141413] dark:hover:border-[#ECD5FF] cursor-pointer'
                )}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: sec.accentColor }}
                />
                <span>{sec.shortName}</span>
                <span className={clsx(
                  'text-[10px] font-mono px-1.5 py-0.5 rounded tabular-nums',
                  isActive
                    ? 'bg-[#FFFFFF]/80 text-[#141413]'
                    : 'bg-[#FFFFFF] dark:bg-[#1C1C1A] text-[#66665E] dark:text-[#A3A399]'
                )}>
                  {secAnswered}/{sec.questionCount}
                </span>
                {isLocked && (
                  <Lock className={clsx('w-3 h-3 shrink-0', isCompletedLocked ? 'text-emerald-600' : 'text-[#66665E]')} />
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="relative z-10 flex flex-col lg:flex-row flex-1 min-h-0 overflow-hidden">
        {/* Main Content */}
        <div
          ref={mainScrollRef}
          data-lenis-prevent
          className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-6 xl:p-8 overscroll-contain"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div className={clsx('mx-auto space-y-4 sm:space-y-5 pb-8 sm:pb-14', currentQ.diGroup ? 'max-w-7xl' : 'max-w-4xl')}>
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {activeSectionMeta && (
                <span
                  className="px-3 py-1 border-[1.5px] border-[#141413] dark:border-[#2E2E2A] text-xs font-mono font-bold uppercase tracking-wider rounded-md"
                  style={{
                    backgroundColor: `${activeSectionMeta.accentColor}20`,
                    color: activeSectionMeta.accentColor
                  }}
                >
                  {activeSectionMeta.shortName}
                </span>
              )}
              <span className="px-3 py-1 bg-[#FFFFFF] dark:bg-[#1C1C1A] border-[1.5px] border-[#141413] dark:border-[#2E2E2A] text-[#141413] dark:text-[#FAF8EC] text-xs font-mono font-bold uppercase tracking-wider rounded-md tabular-nums">
                {activeSectionMeta
                  ? `Q ${sectionQuestionNumber} of ${sectionQuestionTotal} (#${currentIndex + 1})`
                  : `Question ${currentIndex + 1} of ${test.questions.length}`}
              </span>
              <span className="px-3 py-1 bg-[#ECD5FF] border-[1.5px] border-[#141413] text-[#141413] text-xs font-mono font-bold uppercase tracking-wider rounded-md">
                {currentQ.sourceTag}
              </span>
              <span className="px-3 py-1 bg-[#FAF8EC] dark:bg-[#1C1C1A] border border-[#E5E1CE] dark:border-[#2E2E2A] text-[#66665E] dark:text-[#A3A399] text-xs font-mono font-bold uppercase tracking-wider rounded-md tabular-nums">
                {currentQ.type === 'MCQ'
                  ? `${mcqMarkLabel}${mcqNegVal > 0 ? ` (-${mcqNegVal})` : ''}`
                  : `${currentQ.type} · ${currentQ.maxMarks || 15}M`}
              </span>
              {currentQ.diGroup && (
                <span className="px-3 py-1 bg-[#0D47FF] text-white border-[1.5px] border-[#141413] text-xs font-mono font-bold uppercase tracking-wider rounded-md tabular-nums">
                  DI Set · Q{currentQ.diSetIndex || 1}/{currentQ.diSetTotal || 5}
                </span>
              )}
              {currentQ.isPyq && (
                <span className="px-3 py-1 bg-[#FFD426] border-[1.5px] border-[#141413] text-[#141413] text-xs font-mono font-bold uppercase tracking-wider rounded-md flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#141413] shrink-0" />
                  <span>{currentQ.pyqYear || `${trackLabel} PYQ`}</span>
                </span>
              )}
            </div>

            {currentQ.type === 'Descriptive' && (
              <div className="px-4 py-3 bg-[#ECD5FF]/45 dark:bg-[#1C1C1A] border-[1.5px] border-[#141413] dark:border-[#ECD5FF]/50 text-xs sm:text-sm font-mono font-bold text-[#141413] dark:text-[#ECD5FF] rounded-xl tabular-nums">
                {isPrecisQuestion
                  ? `Target: 30–40 words body (1/3 of passage) + apt title • ${currentQ.maxMarks || 10} marks`
                  : `Word limit: ${currentQ.wordLimit || 250} words • ${currentQ.maxMarks || 15} marks`}
              </div>
            )}

            <div className={clsx(currentQ.diGroup ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start' : '')}>
              {/* Left CBT Pane for Data Interpretation Visuals / Caselets (stays mounted across Q1..Q5 of the same set) */}
              {currentQ.diGroup && (
                <div className="xl:col-span-7 xl:sticky xl:top-0 min-w-0">
                  <DiVisualRenderer
                    key={currentQ.diGroup.groupId}
                    diGroup={currentQ.diGroup}
                    activeSetIndex={currentQ.diSetIndex}
                    activeSetTotal={currentQ.diSetTotal}
                  />
                </div>
              )}

              {/* Right / Primary Question Card */}
              <div className={clsx(currentQ.diGroup ? 'xl:col-span-5 min-w-0' : '')}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`q-panel-${currentIndex}`}
                    initial={{ opacity: 0, x: 18, scale: 0.99 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -14, scale: 0.99 }}
                    transition={{ ...SPRING_SNAPPY, opacity: { duration: 0.14 } }}
                    className="will-change-transform"
                  >
                    <div className="bg-[#FFFFFF] dark:bg-[#1C1C1A] border-[1.5px] border-[#E5E1CE] dark:border-[#2E2E2A] rounded-2xl sm:rounded-3xl p-5 sm:p-7">
                      <div className={clsx(
                        'font-medium text-[#141413] dark:text-[#FAF8EC] leading-relaxed mb-6 whitespace-pre-wrap',
                        currentQ.diGroup ? 'text-sm sm:text-lg' : 'text-base sm:text-xl sm:mb-8'
                      )}>
                        {currentQ.text}
                      </div>

                      {currentQ.type === 'MCQ' && currentQ.options && (
                        <div className="space-y-3">
                          {currentQ.options.map((opt, i) => {
                            const isSelected = answers[currentQId] === opt || answers[currentIndex.toString()] === opt;
                            const optionLetter = ['A', 'B', 'C', 'D', 'E'][i] || String.fromCharCode(65 + i);
                            return (
                              <motion.label
                                key={i}
                                whileHover={{ x: 3 }}
                                whileTap={{ scale: 0.975 }}
                                transition={SPRING_SNAPPY}
                                onClick={() => handleAnswerChange(opt)}
                                className={clsx(
                                  "flex items-start gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-2xl border-[1.5px] cursor-pointer transition-colors group",
                                  isSelected
                                    ? "bg-[#ECD5FF]/35 dark:bg-[#ECD5FF]/15 border-[#141413] dark:border-[#ECD5FF] shadow-[3px_3px_0px_#141413] dark:shadow-[3px_3px_0px_#ECD5FF]"
                                    : "bg-[#FAF8EC] dark:bg-[#141413] border-[#E5E1CE] dark:border-[#2E2E2A] hover:border-[#141413] dark:hover:border-[#ECD5FF]/60"
                                )}
                              >
                                <div className="flex items-center gap-2.5 sm:gap-3 shrink-0 pt-0.5">
                                  <input
                                    type="radio"
                                    name={`q-${currentQId}`}
                                    value={opt}
                                    checked={isSelected}
                                    onChange={() => handleAnswerChange(opt)}
                                    className="w-5 h-5 accent-[#0D47FF] border-[#141413] cursor-pointer"
                                  />
                                  <span className={clsx(
                                    "w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center transition-colors font-mono border",
                                    isSelected
                                      ? "bg-[#0D47FF] text-white border-[#141413]"
                                      : "bg-[#FFFFFF] dark:bg-[#1C1C1A] text-[#141413] dark:text-[#FAF8EC] border-[#E5E1CE] dark:border-[#2E2E2A] group-hover:border-[#141413]"
                                  )}>
                                    {optionLetter}
                                  </span>
                                </div>
                                <span className={clsx(
                                  'text-[#141413] dark:text-[#FAF8EC] leading-snug flex-1',
                                  currentQ.diGroup ? 'text-sm sm:text-base' : 'text-sm sm:text-lg'
                                )}>{opt}</span>
                              </motion.label>
                            );
                          })}
                        </div>
                      )}

                      {currentQ.type === 'Descriptive' && (
                        <div>
                          <textarea
                            value={answers[currentQId] || ''}
                            onChange={(e) => handleAnswerChange(e.target.value)}
                            placeholder={
                              isPrecisQuestion
                                ? `Title: Concise 4–7 word title\n\nWrite a crisp 30–40 word précis in your own words (about one-third of the passage)...`
                                : isEnglishWritingQuestion
                                  ? `Draft your ${paperLabel} response focusing on coherence, formal register, clarity, and structure...`
                                  : `Type your structured answer here adhering to ${trackLabel} descriptive guidelines...`
                            }
                            className={clsx(
                              "w-full p-3.5 sm:p-6 bg-[#FAF8EC] dark:bg-[#141413] border-[1.5px] border-[#E5E1CE] dark:border-[#2E2E2A] rounded-2xl focus:border-[#0D47FF] dark:focus:border-[#ECD5FF] outline-none text-[#141413] dark:text-[#FAF8EC] resize-y text-sm sm:text-lg leading-relaxed",
                              isPrecisQuestion ? "h-44 sm:h-60" : "h-56 sm:h-96"
                            )}
                          />
                          <div className="flex flex-wrap justify-between items-center gap-2 mt-3">
                            <span className="text-xs font-mono text-[#66665E] dark:text-[#A3A399]">
                              {isPrecisQuestion
                                ? 'RBI / SEBI Standard: 1/3 length (30–40 words body) • Original phrasing • Apt Title'
                                : isEnglishWritingQuestion
                                  ? `${paperLabel} Standard: Clarity • Tone • Vocabulary • Analytical Precision`
                                  : isSebiTest
                                    ? 'SEBI Phase II Standard: Securities law • Financial accuracy • Regulatory precision'
                                    : 'Phase II Standard: Statutory provisions • Regulatory circulars • Policy implications'}
                            </span>
                            {isPrecisQuestion ? (
                              <span className={clsx(
                                "text-xs sm:text-sm font-bold px-3 py-1 rounded-md font-mono tabular-nums border",
                                currentBodyWordCount >= 30 && currentBodyWordCount <= 40
                                  ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40"
                                  : (currentBodyWordCount >= 25 && currentBodyWordCount < 30) || (currentBodyWordCount > 40 && currentBodyWordCount <= 45)
                                    ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40"
                                    : currentBodyWordCount > 45
                                      ? "bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/40"
                                      : "text-[#141413] dark:text-[#FAF8EC] bg-[#FAF8EC] dark:bg-[#141413] border-[#E5E1CE] dark:border-[#2E2E2A]"
                              )}>
                                {currentBodyWordCount} / 30–40 words{currentTitleMatch ? ' (body)' : ''}
                              </span>
                            ) : (
                              <span className="text-xs sm:text-sm font-bold text-[#141413] dark:text-[#FAF8EC] bg-[#FAF8EC] dark:bg-[#141413] border border-[#E5E1CE] dark:border-[#2E2E2A] px-3 py-1 rounded-md font-mono tabular-nums">
                                {currentTotalWordCount} / {currentQ.wordLimit || 250} words
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mt-6">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={handleMarkReview}
                  className={clsx(
                    "flex-1 sm:flex-initial min-h-[44px] flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors border-[1.5px] cursor-pointer",
                    markedForReview[currentQId]
                      ? "bg-[#FFD426] text-[#141413] border-[#141413] shadow-[3px_3px_0px_#141413]"
                      : "bg-[#FFFFFF] dark:bg-[#1C1C1A] text-[#141413] dark:text-[#FAF8EC] border-[#E5E1CE] dark:border-[#2E2E2A] hover:border-[#141413] dark:hover:border-[#ECD5FF]"
                  )}
                >
                  <Flag className="w-4 h-4 shrink-0" />
                  <span>{markedForReview[currentQId] ? 'Marked for Review' : 'Mark for Review'}</span>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={handleClearResponse}
                  disabled={!answers[currentQId] || answers[currentQId].trim() === ''}
                  className={clsx(
                    "flex-1 sm:flex-initial min-h-[44px] flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors border-[1.5px]",
                    answers[currentQId] && answers[currentQId].trim() !== ''
                      ? "bg-[#FFFFFF] dark:bg-[#1C1C1A] text-[#141413] dark:text-[#FAF8EC] border-[#E5E1CE] dark:border-[#2E2E2A] hover:bg-rose-500/10 hover:text-rose-600 hover:border-rose-500/40 cursor-pointer"
                      : "opacity-40 cursor-not-allowed bg-[#FAF8EC] dark:bg-[#141413] text-[#66665E] border-[#E5E1CE] dark:border-[#2E2E2A]"
                  )}
                  title="Clear your response for this question"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>Clear</span>
                </motion.button>
              </div>
              
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  onClick={handlePrev}
                  disabled={currentIndex <= minAllowedIndex}
                  aria-label="Previous question"
                  className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-xl font-bold text-[#141413] dark:text-[#FAF8EC] bg-[#FFFFFF] dark:bg-[#1C1C1A] border-[1.5px] border-[#E5E1CE] dark:border-[#2E2E2A] hover:border-[#141413] dark:hover:border-[#ECD5FF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </motion.button>
                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleNext}
                  disabled={currentIndex >= maxAllowedIndex}
                  className="flex-1 sm:flex-none min-h-[48px] sm:min-h-[54px] flex items-center justify-center gap-2 px-5 sm:px-7 py-3 rounded-xl font-bold text-[#FAF8EC] bg-[#141413] hover:bg-[#0D47FF] dark:bg-[#0D47FF] dark:hover:bg-[#0936CC] border-[1.5px] border-[#141413] shadow-[3px_3px_0px_#0D47FF] dark:shadow-[3px_3px_0px_#ECD5FF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-sm sm:text-base"
                >
                  <span>Save & Next</span>
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
                {isSectionalLocked && test.sections && activeSectionIndex < test.sections.length - 1 && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setShowSectionConfirm(true)}
                    className="w-full sm:w-auto min-h-[48px] sm:min-h-[54px] flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl font-bold text-[#141413] bg-[#ECD5FF] hover:bg-[#FFD426] border-[1.5px] border-[#141413] shadow-[3px_3px_0px_#141413] transition-colors cursor-pointer text-xs sm:text-sm"
                  >
                    <span>Next Section</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </motion.button>
                )}
              </div>
            </div>

          </div>
        </div>

        {/* Sidebar Palette */}
        <div className={clsx(
          "w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-[#E5E1CE] dark:border-[#2E2E2A] bg-[#FFFFFF] dark:bg-[#1C1C1A] flex flex-col shrink-0 z-20 transition-all duration-300 min-h-0",
          showMobilePalette ? "max-h-[44vh] lg:max-h-none" : "max-h-[60px] lg:max-h-none"
        )}>
          <div
            onClick={() => setShowMobilePalette(!showMobilePalette)}
            className="p-3 sm:p-5 lg:p-6 border-b border-[#E5E1CE] dark:border-[#2E2E2A] shrink-0 flex items-center justify-between cursor-pointer lg:cursor-default select-none"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base lg:text-lg font-heading font-extrabold text-[#141413] dark:text-[#FAF8EC] truncate">
                  {activeSectionMeta ? activeSectionMeta.shortName : 'Question Palette'}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-md bg-[#ECD5FF] font-bold font-mono text-[#141413] border border-[#141413] tabular-nums shrink-0">
                  {sectionQuestionNumber} / {sectionQuestionTotal}
                </span>
              </div>
              {hasSections && (
                <p className="text-[11px] font-mono text-[#66665E] dark:text-[#A3A399] mt-1 tabular-nums">
                  Overall Attempted: {attemptedCount} / {test.questions.length}
                </p>
              )}
              <div className="hidden lg:grid lg:grid-cols-2 gap-3 sm:gap-4 mt-4 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#66665E] dark:text-[#A3A399]">
                <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 rounded-sm bg-[#0D47FF] border border-[#141413]"></div> Answered</div>
                <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 rounded-sm bg-[#FFD426] border border-[#141413]"></div> Marked</div>
                <div className="flex items-center gap-2"><div className="w-3.5 h-3.5 rounded-sm bg-[#FAF8EC] dark:bg-[#141413] border-[1.5px] border-[#141413] dark:border-[#A3A399]"></div> Unanswered</div>
              </div>
            </div>
            
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowMobilePalette(!showMobilePalette);
              }}
              className="lg:hidden text-xs font-bold px-3 py-1.5 rounded-xl bg-[#FAF8EC] dark:bg-[#141413] border border-[#E5E1CE] dark:border-[#2E2E2A] flex items-center gap-1.5 text-[#141413] dark:text-[#FAF8EC] cursor-pointer shrink-0"
            >
              {showMobilePalette ? 'Collapse' : 'Expand Grid'}
              {showMobilePalette ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div
            data-lenis-prevent
            className={clsx(
              "flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-6 overscroll-contain",
              !showMobilePalette && "hidden lg:block"
            )}
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            <div className="flex flex-wrap items-center gap-3 mb-3 lg:hidden text-[10px] font-mono font-bold uppercase tracking-wider text-[#66665E] dark:text-[#A3A399]">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#0D47FF] border border-[#141413]"></div> Answered</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#FFD426] border border-[#141413]"></div> Marked</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#FAF8EC] dark:bg-[#141413] border-[1.5px] border-[#141413] dark:border-[#A3A399]"></div> Unanswered</div>
            </div>

            <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2 sm:gap-2.5">
              {paletteIndices.map((globalIdx) => {
                const q = test.questions[globalIdx];
                if (!q) return null;
                const qId = q.id || globalIdx.toString();
                const isAnswered = isQuestionAnswered(globalIdx);
                const isMarked = !!markedForReview[qId] || (q.id ? !!markedForReview[globalIdx.toString()] : false);
                const isCurrent = globalIdx === currentIndex;
                const displayNumber = activeSectionMeta ? (globalIdx - activeSectionMeta.startIndex + 1) : (globalIdx + 1);
                
                return (
                  <button
                    key={globalIdx}
                    onClick={() => {
                      setCurrentIndex(globalIdx);
                      if (window.innerWidth < 1024) {
                        setShowMobilePalette(false);
                      }
                    }}
                    className={clsx(
                      'h-10 sm:h-11 w-full max-w-[44px] mx-auto rounded-xl font-mono font-bold text-sm flex items-center justify-center transition-all cursor-pointer tabular-nums border-[1.5px]',
                      isCurrent ? 'ring-2 ring-[#141413] ring-offset-2 dark:ring-[#ECD5FF] dark:ring-offset-[#1C1C1A] scale-105 z-10' : '',
                      isMarked ? 'bg-[#FFD426] text-[#141413] border-[#141413]' :
                      isAnswered ? 'bg-[#0D47FF] text-white border-[#141413]' :
                      'bg-[#FAF8EC] dark:bg-[#141413] text-[#141413] dark:text-[#FAF8EC] border-[#E5E1CE] dark:border-[#2E2E2A] hover:border-[#141413] dark:hover:border-[#ECD5FF]'
                    )}
                  >
                    {displayNumber}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Advance Section Confirmation Modal (Sectional Lock Mode) */}
      <MotionModal
        isOpen={showSectionConfirm}
        onClose={() => setShowSectionConfirm(false)}
        maxWidthClass="max-w-sm"
      >
        <div className="bg-[#FAF8EC] dark:bg-[#1C1C1A] rounded-3xl w-full p-6 sm:p-8 shadow-[6px_6px_0px_#141413] dark:shadow-[6px_6px_0px_#ECD5FF]/40 border-[2px] border-[#141413] dark:border-[#ECD5FF]">
          <h3 className="text-xl font-heading font-extrabold text-[#141413] dark:text-[#FAF8EC] mb-2">
            Advance to Next Section?
          </h3>
          <p className="text-[#40403B] dark:text-[#A3A399] font-medium mb-6 leading-relaxed text-sm">
            Under {trackLabel} Sectional Lock, <strong className="text-[#141413] dark:text-[#FAF8EC]">{activeSectionMeta?.name}</strong> will be locked immediately and you will unlock{' '}
            <strong className="text-[#0D47FF] dark:text-[#ECD5FF]">
              {test.sections?.[activeSectionIndex + 1]?.name}
            </strong>.
          </p>
          <div className="flex flex-col gap-3">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleAdvanceSection}
              className="w-full min-h-[46px] py-3 font-bold bg-[#0D47FF] hover:bg-[#0936CC] text-white border-[1.5px] border-[#141413] shadow-[3px_3px_0px_#141413] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Lock & Proceed</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <button
              onClick={() => setShowSectionConfirm(false)}
              className="w-full min-h-[44px] py-2.5 font-bold text-[#141413] dark:text-[#FAF8EC] bg-[#FFFFFF] dark:bg-[#141413] border-[1.5px] border-[#E5E1CE] dark:border-[#2E2E2A] hover:border-[#141413] rounded-xl transition-colors cursor-pointer"
            >
              Stay in Current Section
            </button>
          </div>
        </div>
      </MotionModal>

      {/* Confirmation Modal */}
      <MotionModal
        isOpen={showConfirm}
        onClose={() => !submitting && setShowConfirm(false)}
        maxWidthClass="max-w-sm"
      >
        <div className="bg-[#FAF8EC] dark:bg-[#1C1C1A] rounded-3xl w-full p-6 sm:p-8 shadow-[6px_6px_0px_#141413] dark:shadow-[6px_6px_0px_#ECD5FF]/40 border-[2px] border-[#141413] dark:border-[#ECD5FF]">
          <h3 className="text-2xl font-heading font-extrabold text-[#141413] dark:text-[#FAF8EC] mb-3">Submit Exam?</h3>
          <p className="text-[#40403B] dark:text-[#A3A399] font-medium mb-7 leading-relaxed text-sm tabular-nums">
            You have attempted {attemptedCount} out of {test.questions.length} questions. You cannot change your answers after submission.
          </p>
          <div className="flex flex-col gap-3">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full min-h-[46px] py-3.5 font-bold bg-[#0D47FF] hover:bg-[#0936CC] text-white border-[1.5px] border-[#141413] shadow-[3px_3px_0px_#141413] rounded-xl flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              {submitting && <FuturisticSpinner size="xs" color="white" />}
              <span>Confirm Submit</span>
            </motion.button>
            <button
              onClick={() => setShowConfirm(false)}
              disabled={submitting}
              className="w-full min-h-[44px] py-3 font-bold text-[#141413] dark:text-[#FAF8EC] bg-[#FFFFFF] dark:bg-[#141413] border-[1.5px] border-[#E5E1CE] dark:border-[#2E2E2A] hover:border-[#141413] rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </MotionModal>

      {/* Terminate / Exit Exam Confirmation Modal */}
      <MotionModal
        isOpen={showTerminateConfirm}
        onClose={() => !terminating && setShowTerminateConfirm(false)}
        maxWidthClass="max-w-sm"
      >
        <div className="bg-[#FAF8EC] dark:bg-[#1C1C1A] rounded-3xl w-full p-6 sm:p-8 shadow-[6px_6px_0px_#141413] dark:shadow-[6px_6px_0px_#ECD5FF]/40 border-[2px] border-[#141413] dark:border-[#ECD5FF]">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <XCircle className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-heading font-extrabold text-[#141413] dark:text-[#FAF8EC]">
              Exit or Terminate Exam?
            </h3>
          </div>
          <p className="text-[#40403B] dark:text-[#A3A399] font-medium mb-4 leading-relaxed text-sm">
            Terminate to permanently delete this attempt without saving a score, or save your progress to resume later.
            {test.reattemptOfTestId ? ' Your original past exam results and saved questions remain untouched.' : ''}
          </p>

          {actionError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300">
              {actionError}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleTerminateExam}
              disabled={terminating}
              className="w-full min-h-[46px] py-3 font-bold bg-rose-600 hover:bg-rose-700 text-white border-[1.5px] border-[#141413] shadow-[3px_3px_0px_#141413] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 text-sm"
            >
              {terminating ? (
                <FuturisticSpinner size="xs" color="white" />
              ) : (
                <Trash2 className="w-4 h-4 shrink-0" />
              )}
              <span>{terminating ? 'Terminating Attempt...' : 'Terminate & Delete Attempt'}</span>
            </motion.button>
            <button
              onClick={handleSaveAndExit}
              disabled={terminating}
              className="w-full min-h-[44px] py-2.5 font-bold text-[#141413] bg-[#ECD5FF] hover:bg-[#FFD426] border-[1.5px] border-[#141413] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 text-sm"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Save & Exit for Later</span>
            </button>
            <button
              onClick={() => setShowTerminateConfirm(false)}
              disabled={terminating}
              className="w-full min-h-[44px] py-2.5 font-bold text-[#141413] dark:text-[#FAF8EC] bg-[#FFFFFF] dark:bg-[#141413] border-[1.5px] border-[#E5E1CE] dark:border-[#2E2E2A] hover:border-[#141413] rounded-xl transition-colors cursor-pointer text-sm"
            >
              Continue Exam
            </button>
          </div>
        </div>
      </MotionModal>

      {/* Evaluation & Persistence Progress Overlay */}
      <AnimatePresence>
        {evalProgress && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-[#141413]/85 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={SPRING_SNAPPY}
              className="relative bg-[#FAF8EC] dark:bg-[#1C1C1A] rounded-3xl max-w-md w-full p-7 sm:p-8 shadow-[6px_6px_0px_#141413] dark:shadow-[6px_6px_0px_#ECD5FF]/40 border-[2px] border-[#141413] dark:border-[#ECD5FF] text-center space-y-6"
            >
              <div className="flex items-center justify-center mx-auto">
                <FuturisticSpinner size="xl" color="teal" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-heading text-[#141413] dark:text-[#FAF8EC] mb-2">Grading & Storing Results</h3>
                <p className="text-sm font-medium text-[#40403B] dark:text-[#A3A399] min-h-[44px] flex items-center justify-center px-2">
                  {evalProgress.message}
                </p>
              </div>
              <div className="w-full">
                <FuturisticProgressBar
                  progress={evalProgress.percent}
                  color="teal"
                  height={7}
                  label="SYNCHRONIZING MARKS & RUBRICS"
                />
              </div>
              <p className="text-xs text-[#66665E] dark:text-[#A3A399]">
                Evaluating your answers against official {trackLabel} criteria and saving permanent records...
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
