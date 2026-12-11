import { ActivitySet, DayHistoryEntry, HappinessState, SetId } from '../types/happiness';

export const STORAGE_KEY = 'sunny_mind_happiness_v1';
export const DEFAULT_USER_NAME = 'Srinath Achar';

export const FIVE_GEAR_SUGGESTIONS = [
  'Do my "5 gear" exercise',
  'Do 5-4-3-2-1 sensory grounding',
  'Take 5 slow, mindful deep breaths',
  'Pause for a 5-minute quiet mental reset',
];

export const DEFAULT_ACTIVITY_SETS: ActivitySet[] = [
  {
    id: 'declutter',
    number: 1,
    title: 'Declutter',
    emoji: '🧹',
    subtitle: 'Clear space brings a clear mind',
    requiredForFullSet: 2,
    activities: [
      {
        id: 'declutter_a',
        label: 'Clean or organize my office, or do one decluttering activity at home',
      },
      {
        id: 'declutter_b',
        label: 'Clean, delete or organize files and folders on my phone or laptop',
      },
    ],
  },
  {
    id: 'calm',
    number: 2,
    title: 'Calm Mind',
    emoji: '🧘',
    subtitle: 'Steady breath, steady heart',
    requiredForFullSet: 2,
    activities: [
      {
        id: 'calm_a',
        label: 'Do my "5 gear" exercise',
        isFiveGear: true,
      },
      {
        id: 'calm_b',
        label: 'Do meditation or box breathing',
        hasBoxBreathing: true,
      },
    ],
  },
  {
    id: 'smile',
    number: 3,
    title: 'Smile',
    emoji: '😊',
    subtitle: 'Share warmth everywhere you go',
    requiredForFullSet: 3,
    activities: [
      {
        id: 'smile_a',
        label: 'Smile and speak to at least 5 people',
      },
      {
        id: 'smile_b',
        label: 'Smile while eating one of my meals',
      },
      {
        id: 'smile_c',
        label: 'Wish 5 random people with a smile',
      },
    ],
  },
  {
    id: 'purpose',
    number: 4,
    title: 'Purpose',
    emoji: '🌟',
    subtitle: 'Any 2 of 3 earns the full set',
    requiredForFullSet: 2,
    activities: [
      {
        id: 'purpose_a',
        label: 'Help someone at home or at work when I was not required to',
      },
      {
        id: 'purpose_b',
        label: 'Work on a long-pending or difficult project',
      },
      {
        id: 'purpose_c',
        label: 'Write my to-do list for tomorrow',
      },
    ],
  },
];

export const SET_META_BY_ID: Record<SetId, { title: string; emoji: string }> = {
  declutter: { title: 'Set 1 · Declutter', emoji: '🧹' },
  calm: { title: 'Set 2 · Calm Mind', emoji: '🧘' },
  smile: { title: 'Set 3 · Smile', emoji: '😊' },
  purpose: { title: 'Set 4 · Purpose', emoji: '🌟' },
};

/**
 * Returns local calendar date formatted as YYYY-MM-DD.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD local date key into a Date at local noon (avoids DST shifts).
 */
export function parseLocalDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const date = parseLocalDateKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return getLocalDateKey(date);
}

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getTimeOfDayGreeting(date: Date = new Date()): {
  greeting: string;
  phaseEmoji: string;
} {
  const hour = date.getHours();
  if (hour < 12) {
    return { greeting: 'Good morning', phaseEmoji: '🌅' };
  }
  if (hour < 17) {
    return { greeting: 'Good afternoon', phaseEmoji: '☀️' };
  }
  return { greeting: 'Good evening', phaseEmoji: '🌇' };
}

/**
 * Computes raw score for one set (0 to 25).
 * Set 4 uses requiredForFullSet = 2 (each activity is 12.5 points, capped at 25).
 */
export function calculateSetScore(
  set: ActivitySet,
  ticks: Record<string, boolean>,
): { score: number; completedCount: number; isComplete: boolean; fillRatio: number } {
  const completedCount = set.activities.filter((a) => Boolean(ticks[a.id])).length;
  const required = Math.max(1, set.requiredForFullSet);
  const pointsPerActivity = 25 / required;
  const score = Math.min(25, completedCount * pointsPerActivity);
  const isComplete = completedCount >= required;
  const fillRatio = Math.min(1, completedCount / required);
  return { score, completedCount, isComplete, fillRatio };
}

export function calculateTotalScore(
  sets: ActivitySet[],
  ticks: Record<string, boolean>,
): { totalScore: number; totalCompleted: number; totalActivities: number; completedSets: number } {
  let rawSum = 0;
  let totalCompleted = 0;
  let totalActivities = 0;
  let completedSets = 0;

  for (const set of sets) {
    const res = calculateSetScore(set, ticks);
    rawSum += res.score;
    totalCompleted += res.completedCount;
    totalActivities += set.activities.length;
    if (res.isComplete) completedSets += 1;
  }

  return {
    totalScore: Math.round(rawSum),
    totalCompleted,
    totalActivities,
    completedSets,
  };
}

/**
 * Exact star thresholds:
 * 70+ -> 5 stars
 * 60-69 -> 4 stars
 * 50-59 -> 3 stars
 * <50 -> 2 stars
 */
export function getStarsForScore(score: number): number {
  if (score >= 70) return 5;
  if (score >= 60) return 4;
  if (score >= 50) return 3;
  return 2;
}

/**
 * Calculates consecutive days scoring >= 50.
 * If today already has >= 50, counts today + previous consecutive days >= 50.
 * If today is still < 50 (e.g. morning), preserves the active streak through yesterday
 * so it grows live as soon as today hits 50.
 */
export function calculateStreak(
  history: Record<string, DayHistoryEntry>,
  todayDate: string,
  todayScore: number,
): number {
  let streak = 0;
  const startDate = todayScore >= 50 ? todayDate : addDaysToDateKey(todayDate, -1);

  if (todayScore >= 50) {
    streak = 1;
    let cursor = addDaysToDateKey(todayDate, -1);
    while (history[cursor] && history[cursor].score >= 50) {
      streak += 1;
      cursor = addDaysToDateKey(cursor, -1);
    }
    return streak;
  }

  let cursor = startDate;
  while (history[cursor] && history[cursor].score >= 50) {
    streak += 1;
    cursor = addDaysToDateKey(cursor, -1);
  }
  return streak;
}

/**
 * Returns the 7 most recent days ending with todayDate (oldest -> newest).
 */
export function getLast7Days(
  history: Record<string, DayHistoryEntry>,
  todayDate: string,
  todayScore: number,
  todayCompletedCount: number,
): Array<{
  dateKey: string;
  dayShort: string;
  dayNum: number;
  isToday: boolean;
  entry: DayHistoryEntry | null;
}> {
  const result = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const dateKey = addDaysToDateKey(todayDate, offset);
    const parsed = parseLocalDateKey(dateKey);
    const dayShort = parsed.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2);
    const dayNum = parsed.getDate();
    const isToday = offset === 0;

    let entry: DayHistoryEntry | null = history[dateKey] ?? null;
    if (isToday) {
      entry =
        todayCompletedCount > 0 || todayScore > 0
          ? {
              date: todayDate,
              score: todayScore,
              stars: getStarsForScore(todayScore),
              completedCount: todayCompletedCount,
            }
          : history[todayDate] ?? null;
    }

    result.push({
      dateKey,
      dayShort,
      dayNum,
      isToday,
      entry,
    });
  }
  return result;
}

/**
 * Demo helper: generates 6 realistic past days (leading into today) + optional boost so
 * Srinath can immediately preview a rich 7-day history strip and active streak flame.
 */
export function buildSampleWeekHistory(todayDate: string): Record<string, DayHistoryEntry> {
  const samples = [
    { offset: -6, score: 58, completedCount: 5 },
    { offset: -5, score: 42, completedCount: 4 },
    { offset: -4, score: 63, completedCount: 6 },
    { offset: -3, score: 75, completedCount: 7 },
    { offset: -2, score: 88, completedCount: 8 },
    { offset: -1, score: 92, completedCount: 9 },
  ];

  const generated: Record<string, DayHistoryEntry> = {};
  for (const s of samples) {
    const date = addDaysToDateKey(todayDate, s.offset);
    generated[date] = {
      date,
      score: s.score,
      stars: getStarsForScore(s.score),
      completedCount: s.completedCount,
    };
  }
  return generated;
}

export function createInitialState(): HappinessState {
  return {
    userName: DEFAULT_USER_NAME,
    sets: DEFAULT_ACTIVITY_SETS,
    todayDate: getLocalDateKey(),
    todayTicks: {},
    surpriseOpenedDate: null,
    history: {},
  };
}
