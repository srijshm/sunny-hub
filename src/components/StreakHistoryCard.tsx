import { useState } from 'react';
import { DayHistoryEntry } from '../types/happiness';

interface DayStripItem {
  dateKey: string;
  dayShort: string;
  dayNum: number;
  isToday: boolean;
  entry: DayHistoryEntry | null;
}

interface StreakHistoryCardProps {
  streak: number;
  todayScore: number;
  last7Days: DayStripItem[];
}

function getDotStyle(entry: DayHistoryEntry | null, isToday: boolean) {
  if (!entry) {
    return {
      bg: isToday ? 'bg-amber-50 border-2 border-dashed border-amber-300' : 'bg-stone-100 border border-stone-200',
      text: 'text-stone-400',
      label: 'Not logged yet',
    };
  }
  if (entry.score >= 70) {
    return {
      bg: 'bg-gradient-to-br from-amber-300 to-orange-400 text-stone-950 shadow-sm',
      text: 'text-amber-800',
      label: `${entry.score}/100 · 5 stars`,
    };
  }
  if (entry.score >= 60) {
    return {
      bg: 'bg-gradient-to-br from-orange-200 to-amber-300 text-stone-900',
      text: 'text-orange-800',
      label: `${entry.score}/100 · 4 stars`,
    };
  }
  if (entry.score >= 50) {
    return {
      bg: 'bg-gradient-to-br from-sky-200 to-sky-300 text-sky-950',
      text: 'text-sky-800',
      label: `${entry.score}/100 · 3 stars`,
    };
  }
  return {
    bg: 'bg-stone-200/90 text-stone-700',
    text: 'text-stone-600',
    label: `${entry.score}/100 · 2 stars`,
  };
}

export function StreakHistoryCard({
  streak,
  todayScore,
  last7Days,
}: StreakHistoryCardProps) {
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const activeDay =
    last7Days.find((d) => d.dateKey === selectedDateKey) ??
    last7Days[last7Days.length - 1];

  const isFlameLit = streak > 0;
  const todayReachedStreak = todayScore >= 50;

  return (
    <section
      aria-label="Streak and 7-day history"
      className="rounded-3xl bg-white/95 border border-stone-200/80 shadow-[0_8px_28px_-14px_rgba(120,88,42,0.12)] p-5 sm:p-6 flex flex-col justify-between min-h-[224px]"
    >
      {/* Top streak flame header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className={`flex items-center justify-center w-14 h-14 rounded-2xl shrink-0 transition-colors ${
              isFlameLit
                ? 'bg-gradient-to-br from-amber-100 to-orange-100 border border-orange-200/80'
                : 'bg-stone-100 border border-stone-200/80'
            }`}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              className={isFlameLit ? 'animate-flame' : 'opacity-45'}
              aria-hidden="true"
            >
              <path
                d="M16.2 3.5C16.2 3.5 24 9.2 24 17.3C24 22.4 20.5 26.8 15.8 27.6C10.9 28.4 7 24.4 7 19.3C7 14.9 9.7 11.4 11.4 9.7C11.4 12.1 12.9 13.7 12.9 13.7C12.9 10.1 14.7 6.2 16.2 3.5Z"
                fill={isFlameLit ? '#FB923C' : '#A8A29E'}
              />
              <path
                d="M16.2 12.4C16.2 12.4 20.2 15.6 20.2 19.7C20.2 22.6 18.2 25 15.6 25.3C12.9 25.6 11 23.4 11 20.6C11 18.2 12.5 16.4 13.5 15.5C13.5 16.9 14.4 17.8 14.4 17.8C14.4 15.8 15.4 13.8 16.2 12.4Z"
                fill={isFlameLit ? '#FDE047' : '#D6D3D1'}
              />
            </svg>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 tabular-nums leading-none">
                {streak}
              </span>
              <span className="font-display text-base font-bold text-stone-700">
                {streak === 1 ? 'day streak' : 'day streak'}
              </span>
            </div>
            <p className="mt-1 text-xs text-stone-500">
              {todayReachedStreak
                ? 'Today’s 50+ goal is locked in'
                : streak > 0
                  ? 'Score 50+ today to grow your streak'
                  : 'Score 50+ to light your streak flame'}
            </p>
          </div>
        </div>
      </div>

      {/* 7-day history strip */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-stone-500 mb-2.5">
          <span className="font-semibold text-stone-700">Last 7 days</span>
          <span className="tabular-nums">
            {activeDay.isToday ? 'Today' : `${activeDay.dayShort} ${activeDay.dayNum}`}
            {' · '}
            {activeDay.entry
              ? `${activeDay.entry.score}/100 · ${activeDay.entry.stars}★`
              : 'No score yet'}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {last7Days.map((day) => {
            const style = getDotStyle(day.entry, day.isToday);
            const isSelected = activeDay.dateKey === day.dateKey;
            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(day.dateKey)}
                aria-label={`${day.isToday ? 'Today' : `${day.dayShort} ${day.dayNum}`}: ${style.label}`}
                className={`flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all cursor-pointer min-h-[70px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                  isSelected
                    ? 'bg-amber-50/90 ring-1 ring-amber-300'
                    : 'hover:bg-stone-50'
                }`}
              >
                <span
                  className={`text-[11px] font-semibold ${
                    day.isToday ? 'text-amber-700' : 'text-stone-500'
                  }`}
                >
                  {day.isToday ? 'Now' : day.dayShort}
                </span>

                <span
                  className={`mt-1.5 flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold tabular-nums transition-transform ${style.bg}`}
                >
                  {day.entry ? `${day.entry.stars}★` : day.dayNum}
                </span>

                <span className="mt-1 text-[10px] font-medium text-stone-400 tabular-nums">
                  {day.entry ? day.entry.score : '—'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
