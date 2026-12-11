export type SetId = 'declutter' | 'calm' | 'smile' | 'purpose';

export interface ActivityItem {
  id: string;
  label: string;
  hasBoxBreathing?: boolean;
  isFiveGear?: boolean;
}

export interface ActivitySet {
  id: SetId;
  number: number;
  title: string;
  emoji: string;
  subtitle: string;
  requiredForFullSet: number;
  activities: ActivityItem[];
}

export interface DayHistoryEntry {
  date: string; // YYYY-MM-DD in local time
  score: number; // 0-100 rounded
  stars: number; // 2-5
  completedCount: number;
}

export interface DailyQuote {
  id: number;
  text: string;
  setId: SetId;
  whyItMatters: string;
}

export interface HappinessState {
  userName: string;
  sets: ActivitySet[];
  todayDate: string; // YYYY-MM-DD in local time
  todayTicks: Record<string, boolean>;
  surpriseOpenedDate: string | null;
  history: Record<string, DayHistoryEntry>;
}
