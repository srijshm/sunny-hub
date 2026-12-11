import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarPlus, PencilLine, RotateCcw, Undo2 } from 'lucide-react';
import { ActivitySet, HappinessState } from './types/happiness';
import {
  DEFAULT_ACTIVITY_SETS,
  DEFAULT_USER_NAME,
  STORAGE_KEY,
  buildSampleWeekHistory,
  calculateStreak,
  calculateTotalScore,
  createInitialState,
  formatReadableDate,
  getLast7Days,
  getLocalDateKey,
  getStarsForScore,
  getTimeOfDayGreeting,
} from './data/defaults';
import { getDailyQuoteForDate, getLevelFeedback } from './data/quotes';
import { HappinessRing } from './components/HappinessRing';
import { StarDisplay } from './components/StarDisplay';
import { ActivitySetCard } from './components/ActivitySetCard';
import { DailySurpriseCard } from './components/DailySurpriseCard';
import { StreakHistoryCard } from './components/StreakHistoryCard';
import { EditActivitiesModal } from './components/EditActivitiesModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

function archiveDayIfNeeded(state: HappinessState, currentDateKey: string): HappinessState {
  if (state.todayDate === currentDateKey) {
    return state;
  }

  const nextHistory = { ...state.history };
  const prevCalc = calculateTotalScore(state.sets, state.todayTicks);
  if (prevCalc.totalCompleted > 0 || prevCalc.totalScore > 0) {
    nextHistory[state.todayDate] = {
      date: state.todayDate,
      score: prevCalc.totalScore,
      stars: getStarsForScore(prevCalc.totalScore),
      completedCount: prevCalc.totalCompleted,
    };
  }

  return {
    ...state,
    todayDate: currentDateKey,
    todayTicks: {},
    history: nextHistory,
  };
}

function loadStateFromStorage(): HappinessState {
  const todayKey = getLocalDateKey();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    const parsed = JSON.parse(raw) as Partial<HappinessState>;

    // Ensure sets keep structural metadata (like hasBoxBreathing / isFiveGear / requiredForFullSet)
    const mergedSets: ActivitySet[] = DEFAULT_ACTIVITY_SETS.map((defaultSet) => {
      const savedSet = parsed.sets?.find((s) => s.id === defaultSet.id);
      if (!savedSet) return defaultSet;
      return {
        ...defaultSet,
        activities: defaultSet.activities.map((defaultAct) => {
          const savedAct = savedSet.activities?.find((a) => a.id === defaultAct.id);
          return {
            ...defaultAct,
            label: savedAct?.label?.trim() || defaultAct.label,
          };
        }),
      };
    });

    const hydrated: HappinessState = {
      userName: parsed.userName?.trim() || DEFAULT_USER_NAME,
      sets: mergedSets,
      todayDate: parsed.todayDate || todayKey,
      todayTicks: parsed.todayTicks && typeof parsed.todayTicks === 'object' ? parsed.todayTicks : {},
      surpriseOpenedDate: parsed.surpriseOpenedDate ?? null,
      history: parsed.history && typeof parsed.history === 'object' ? parsed.history : {},
    };

    return archiveDayIfNeeded(hydrated, todayKey);
  } catch {
    return createInitialState();
  }
}

export default function App() {
  const [state, setState] = useState<HappinessState>(() => loadStateFromStorage());
  const [now, setNow] = useState<Date>(() => new Date());
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    undoTicks?: Record<string, boolean>;
  } | null>(null);

  // Persist every state change to browser localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private browsing write errors gracefully
    }
  }, [state]);

  // Automatic midnight rollover & live time-of-day greeting refresh
  useEffect(() => {
    const checkClockAndRollover = () => {
      const currentNow = new Date();
      setNow(currentNow);
      const currentKey = getLocalDateKey(currentNow);
      setState((prev) =>
        prev.todayDate !== currentKey ? archiveDayIfNeeded(prev, currentKey) : prev,
      );
    };

    const intervalId = window.setInterval(checkClockAndRollover, 30_000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkClockAndRollover();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Auto-dismiss transient toast notice
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const { totalScore, totalCompleted, totalActivities, completedSets } = useMemo(
    () => calculateTotalScore(state.sets, state.todayTicks),
    [state.sets, state.todayTicks],
  );

  const stars = getStarsForScore(totalScore);
  const levelFeedback = useMemo(
    () => getLevelFeedback(totalScore, state.todayDate),
    [totalScore, state.todayDate],
  );
  const dailyQuote = useMemo(
    () => getDailyQuoteForDate(state.todayDate),
    [state.todayDate],
  );
  const streak = useMemo(
    () => calculateStreak(state.history, state.todayDate, totalScore),
    [state.history, state.todayDate, totalScore],
  );
  const last7Days = useMemo(
    () => getLast7Days(state.history, state.todayDate, totalScore, totalCompleted),
    [state.history, state.todayDate, totalScore, totalCompleted],
  );

  const { greeting, phaseEmoji } = getTimeOfDayGreeting(now);
  const readableDate = formatReadableDate(now);
  const isSurpriseOpenedToday = state.surpriseOpenedDate === state.todayDate;

  const updateTicksAndTodayHistory = useCallback(
    (updater: (prevTicks: Record<string, boolean>) => Record<string, boolean>) => {
      setState((prev) => {
        const nextTicks = updater(prev.todayTicks);
        const calc = calculateTotalScore(prev.sets, nextTicks);
        const nextHistory = { ...prev.history };

        if (calc.totalCompleted > 0 || calc.totalScore > 0) {
          nextHistory[prev.todayDate] = {
            date: prev.todayDate,
            score: calc.totalScore,
            stars: getStarsForScore(calc.totalScore),
            completedCount: calc.totalCompleted,
          };
        } else {
          delete nextHistory[prev.todayDate];
        }

        return {
          ...prev,
          todayTicks: nextTicks,
          history: nextHistory,
        };
      });
    },
    [],
  );

  const handleToggleActivity = useCallback(
    (activityId: string) => {
      updateTicksAndTodayHistory((prevTicks) => ({
        ...prevTicks,
        [activityId]: !prevTicks[activityId],
      }));
    },
    [updateTicksAndTodayHistory],
  );

  const handleMarkActivityDone = useCallback(
    (activityId: string) => {
      updateTicksAndTodayHistory((prevTicks) => ({
        ...prevTicks,
        [activityId]: true,
      }));
    },
    [updateTicksAndTodayHistory],
  );

  const handleOpenSurprise = useCallback(() => {
    setState((prev) => ({
      ...prev,
      surpriseOpenedDate: prev.todayDate,
    }));
  }, []);

  const handleResetToday = () => {
    const previousTicks = { ...state.todayTicks };
    const hadAny = Object.values(previousTicks).some(Boolean);
    updateTicksAndTodayHistory(() => ({}));
    setToast({
      message: hadAny ? 'Today’s activities have been cleared.' : 'Today is already fresh and ready.',
      undoTicks: hadAny ? previousTicks : undefined,
    });
  };

  const handleUndoReset = () => {
    if (!toast?.undoTicks) return;
    const restore = toast.undoTicks;
    updateTicksAndTodayHistory(() => restore);
    setToast(null);
  };

  const handleFastForwardWeek = () => {
    setState((prev) => {
      const samplePast = buildSampleWeekHistory(prev.todayDate);
      const currentCalc = calculateTotalScore(prev.sets, prev.todayTicks);

      // If today has no ticks yet, also populate a cheerful sample day (75 pts / 5 stars)
      // so all 7 days in the history strip and the active streak flame light up right away.
      let nextTicks = prev.todayTicks;
      const nextHistory = { ...prev.history, ...samplePast };

      if (currentCalc.totalCompleted === 0) {
        nextTicks = {
          declutter_a: true,
          declutter_b: true,
          calm_a: true,
          calm_b: true,
          smile_a: true,
          purpose_a: true,
          purpose_c: true,
        };
        const updatedCalc = calculateTotalScore(prev.sets, nextTicks);
        nextHistory[prev.todayDate] = {
          date: prev.todayDate,
          score: updatedCalc.totalScore,
          stars: getStarsForScore(updatedCalc.totalScore),
          completedCount: updatedCalc.totalCompleted,
        };
      }

      return {
        ...prev,
        todayTicks: nextTicks,
        history: nextHistory,
      };
    });

    setToast({
      message: 'Filled 7 sample days of history so you can explore your streak and weekly strip.',
    });
  };

  const handleSaveEdits = (nextName: string, nextSets: ActivitySet[]) => {
    setState((prev) => ({
      ...prev,
      userName: nextName,
      sets: nextSets,
    }));
    setToast({
      message: 'Your name and activities have been updated.',
    });
  };

  return (
    <div className="min-h-screen text-stone-800 pb-16">
      {/* Quiet Top Bar */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="14" cy="14" r="7" fill="#FACC15" stroke="#EA580C" strokeWidth="1.6" />
            <path
              d="M14 2.5V5M14 23V25.5M2.5 14H5M23 14H25.5M5.8 5.8L7.6 7.6M20.4 20.4L22.2 22.2M22.2 5.8L20.4 7.6M7.6 20.4L5.8 22.2"
              stroke="#F59E0B"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-lg font-extrabold tracking-tight text-stone-900 whitespace-nowrap">
            Sunny Mind
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="inline-flex items-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-2xl bg-white/85 border border-stone-200/90 text-sm font-semibold text-stone-700 hover:bg-white hover:text-stone-950 hover:border-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            <PencilLine className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="hidden sm:inline">Edit activities</span>
            <span className="sm:hidden">Edit</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 space-y-6 sm:space-y-8">
        {/* Hero Greeting + Live Happiness Score Ring + Stars */}
        <section
          aria-label="Daily greeting and happiness score"
          className="relative overflow-hidden rounded-[2rem] bg-white/90 border border-amber-200/80 shadow-[0_14px_40px_-18px_rgba(217,119,6,0.2)] p-6 sm:p-8 lg:p-10"
        >
          {/* Soft morning sunrise ambient wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 65% 80% at 92% 15%, rgba(254, 240, 138, 0.42), transparent 62%), radial-gradient(ellipse 55% 70% at 10% 95%, rgba(186, 230, 253, 0.34), transparent 62%)',
            }}
          />

          <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-center justify-between gap-8">
            {/* Left: Greeting, Date, Stars & Level Line */}
            <div className="flex-1 w-full text-center lg:text-left">
              <p className="text-sm font-medium text-stone-500 flex items-center justify-center lg:justify-start gap-2">
                <span>{readableDate}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {totalCompleted} of {totalActivities} habits ticked
                </span>
              </p>

              <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-stone-900 leading-[1.12] text-balance">
                {greeting}, {state.userName}{' '}
                <span aria-hidden="true" className="inline-block">
                  {phaseEmoji}
                </span>
              </h1>

              {/* Stars row */}
              <div className="mt-5 flex justify-center lg:justify-start">
                <StarDisplay stars={stars} score={totalScore} />
              </div>

              {/* Level-matching line under score & stars */}
              <div className="mt-4 max-w-2xl mx-auto lg:mx-0">
                {levelFeedback.tone === 'below' ? (
                  <div className="rounded-2xl bg-orange-50/85 border border-orange-200/85 px-4 py-3.5 text-left">
                    <p className="text-sm sm:text-[15px] font-medium text-stone-800 leading-relaxed">
                      {levelFeedback.headline}
                    </p>
                    {levelFeedback.subline && (
                      <p className="mt-1.5 text-xs sm:text-sm font-semibold text-amber-900/90 italic">
                        {levelFeedback.subline}
                      </p>
                    )}
                  </div>
                ) : (
                  <p
                    className={`text-base sm:text-[17px] font-medium leading-relaxed ${
                      levelFeedback.tone === 'five'
                        ? 'text-amber-900'
                        : levelFeedback.tone === 'four'
                          ? 'text-stone-800'
                          : 'text-sky-900'
                    }`}
                  >
                    {levelFeedback.headline}
                  </p>
                )}
              </div>
            </div>

            {/* Right: Animated Happiness Score Ring */}
            <div className="shrink-0">
              <HappinessRing score={totalScore} completedSets={completedSets} />
            </div>
          </div>
        </section>

        {/* Daily Surprise + Streak & 7-Day History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <DailySurpriseCard
            quote={dailyQuote}
            isOpened={isSurpriseOpenedToday}
            onOpen={handleOpenSurprise}
          />
          <StreakHistoryCard
            streak={streak}
            todayScore={totalScore}
            last7Days={last7Days}
          />
        </div>

        {/* 4 Activity Set Cards */}
        <section aria-label="Daily activity sets" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h2 className="font-display text-2xl font-extrabold text-stone-900">
              Today’s 4 sunny sets
            </h2>
            <p className="text-xs sm:text-sm text-stone-500">
              Tap any activity to tick it · 25 points per set · Resets gently at midnight
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {state.sets.map((set) => (
              <ActivitySetCard
                key={set.id}
                set={set}
                ticks={state.todayTicks}
                onToggleActivity={handleToggleActivity}
                onMarkActivityDone={handleMarkActivityDone}
              />
            ))}
          </div>
        </section>

        {/* Quiet Action Footer */}
        <footer className="pt-4 border-t border-stone-200/75 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-stone-500 text-center sm:text-left">
            Saved privately on this device · New day starts automatically at midnight
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleFastForwardWeek}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl bg-sky-50 border border-sky-200/90 text-sm font-semibold text-sky-900 hover:bg-sky-100 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <CalendarPlus className="w-4 h-4 text-sky-600" />
              <span>Fast-forward a week</span>
            </button>

            <button
              type="button"
              onClick={handleResetToday}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-stone-200/90 text-sm font-semibold text-stone-700 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-900 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
            >
              <RotateCcw className="w-4 h-4 text-stone-500" />
              <span>Reset today</span>
            </button>
          </div>
        </footer>
      </main>

      {/* Subtle Undo / Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 max-w-md w-[calc(100%-2rem)] rounded-2xl bg-stone-900 text-stone-50 px-4 py-3 shadow-xl flex items-center justify-between gap-3"
        >
          <span className="text-sm font-medium leading-snug">{toast.message}</span>
          {toast.undoTicks && (
            <button
              type="button"
              onClick={handleUndoReset}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 text-stone-950 text-xs font-bold hover:bg-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Undo2 className="w-3.5 h-3.5" />
              Undo
            </button>
          )}
        </div>
      )}

      {/* Offline Mode Indicator */}
      <OfflineIndicator />

      {/* Edit Name & Activity Names Modal */}
      <EditActivitiesModal
        isOpen={isEditOpen}
        userName={state.userName}
        sets={state.sets}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveEdits}
      />
    </div>
  );
}
