import { useState } from 'react';
import { Check, Wind, ChevronDown, ChevronUp } from 'lucide-react';
import { motion } from 'motion/react';
import { ActivitySet, SetId } from '../types/happiness';
import { calculateSetScore } from '../data/defaults';
import { SparkleBurst } from './SparkleBurst';
import { BoxBreathingHelper } from './BoxBreathingHelper';

interface ActivitySetCardProps {
  set: ActivitySet;
  ticks: Record<string, boolean>;
  onToggleActivity: (activityId: string) => void;
  onMarkActivityDone: (activityId: string) => void;
}

interface SetTheme {
  cardBorder: string;
  completeBorder: string;
  completeGlow: string;
  fillGradient: string;
  barColor: string;
  checkBg: string;
  rowDoneBg: string;
  rowHoverBg: string;
  accentText: string;
}

const SET_THEMES: Record<SetId, SetTheme> = {
  declutter: {
    cardBorder: 'border-sky-200/80',
    completeBorder: 'border-sky-300',
    completeGlow: 'shadow-[0_12px_36px_-8px_rgba(56,189,248,0.34)]',
    fillGradient: 'from-sky-100/90 via-sky-50/75 to-white',
    barColor: 'bg-sky-400',
    checkBg: 'bg-sky-500 border-sky-500 text-white',
    rowDoneBg: 'bg-sky-50/90 border-sky-200/80',
    rowHoverBg: 'hover:bg-sky-50/55 hover:border-sky-200/80',
    accentText: 'text-sky-700',
  },
  calm: {
    cardBorder: 'border-cyan-200/80',
    completeBorder: 'border-sky-300',
    completeGlow: 'shadow-[0_12px_36px_-8px_rgba(14,165,233,0.32)]',
    fillGradient: 'from-cyan-100/80 via-sky-50/80 to-white',
    barColor: 'bg-cyan-500',
    checkBg: 'bg-cyan-600 border-cyan-600 text-white',
    rowDoneBg: 'bg-cyan-50/85 border-cyan-200/80',
    rowHoverBg: 'hover:bg-cyan-50/50 hover:border-cyan-200/80',
    accentText: 'text-cyan-800',
  },
  smile: {
    cardBorder: 'border-amber-200/85',
    completeBorder: 'border-amber-300',
    completeGlow: 'shadow-[0_12px_38px_-8px_rgba(250,204,21,0.45)]',
    fillGradient: 'from-amber-100/95 via-yellow-50/80 to-white',
    barColor: 'bg-amber-400',
    checkBg: 'bg-amber-500 border-amber-500 text-white',
    rowDoneBg: 'bg-amber-50/90 border-amber-200/90',
    rowHoverBg: 'hover:bg-amber-50/55 hover:border-amber-200/85',
    accentText: 'text-amber-800',
  },
  purpose: {
    cardBorder: 'border-orange-200/85',
    completeBorder: 'border-orange-300',
    completeGlow: 'shadow-[0_12px_38px_-8px_rgba(251,146,60,0.38)]',
    fillGradient: 'from-orange-100/95 via-amber-50/75 to-white',
    barColor: 'bg-orange-400',
    checkBg: 'bg-orange-500 border-orange-500 text-white',
    rowDoneBg: 'bg-orange-50/90 border-orange-200/90',
    rowHoverBg: 'hover:bg-orange-50/55 hover:border-orange-200/85',
    accentText: 'text-orange-800',
  },
};

export function ActivitySetCard({
  set,
  ticks,
  onToggleActivity,
  onMarkActivityDone,
}: ActivitySetCardProps) {
  const [bursts, setBursts] = useState<Record<string, number>>({});
  const [breathingOpen, setBreathingOpen] = useState(false);

  const theme = SET_THEMES[set.id];
  const { score, completedCount, isComplete, fillRatio } = calculateSetScore(set, ticks);

  const handleToggle = (activityId: string) => {
    const willBeChecked = !ticks[activityId];
    onToggleActivity(activityId);
    if (willBeChecked) {
      setBursts((prev) => ({
        ...prev,
        [activityId]: (prev[activityId] || 0) + 1,
      }));
    }
  };

  const handleCompleteFromBreathing = (activityId: string) => {
    if (!ticks[activityId]) {
      onMarkActivityDone(activityId);
      setBursts((prev) => ({
        ...prev,
        [activityId]: (prev[activityId] || 0) + 1,
      }));
    }
  };

  const progressText =
    set.id === 'purpose'
      ? `${completedCount} of ${set.activities.length}${isComplete ? ' · Full set earned' : ' · Pick any 2'}`
      : `${completedCount} of ${set.activities.length}${isComplete ? ' · Complete' : ''}`;

  const pointsText = `${Number.isInteger(score) ? score : score.toFixed(1)} / 25 pts`;

  return (
    <section
      aria-label={`Set ${set.number}: ${set.title}`}
      className={`relative overflow-hidden rounded-3xl bg-white border transition-all duration-500 ${
        isComplete
          ? `${theme.completeBorder} ${theme.completeGlow}`
          : `${theme.cardBorder} shadow-[0_6px_24px_-12px_rgba(120,88,42,0.12)]`
      }`}
    >
      {/* Rising sunlit color wash inside the card as you complete activities */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${theme.fillGradient} transition-opacity duration-500`}
        style={{
          opacity: fillRatio === 0 ? 0.14 : 0.35 + fillRatio * 0.65,
        }}
      />

      <div className="relative z-10 p-5 sm:p-6 flex flex-col h-full">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
              <span>Set {set.number}</span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold tabular-nums ${isComplete ? theme.accentText : 'text-stone-600'}`}>
                {progressText}
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-stone-900 flex items-center gap-2">
              <span aria-hidden="true" className="text-2xl leading-none">
                {set.emoji}
              </span>
              <span>{set.title}</span>
            </h2>
            <p className="mt-0.5 text-sm text-stone-600">{set.subtitle}</p>
          </div>

          <div className="text-right shrink-0">
            <span
              className={`font-display text-sm font-bold tabular-nums ${
                isComplete ? theme.accentText : 'text-stone-500'
              }`}
            >
              {pointsText}
            </span>
          </div>
        </div>

        {/* Smooth horizontal color progress strip */}
        <div className="mt-4 h-2 w-full rounded-full bg-stone-100/90 overflow-hidden">
          <div
            className={`h-full rounded-full ${theme.barColor}`}
            style={{
              width: `${Math.round(fillRatio * 100)}%`,
              transition: 'width 450ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </div>

        {/* Tap-to-tick activity cards */}
        <div className="mt-4 space-y-2.5 flex-1">
          {set.activities.map((activity) => {
            const checked = Boolean(ticks[activity.id]);
            const burstKey = bursts[activity.id] || 0;

            return (
              <div key={activity.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => handleToggle(activity.id)}
                  className={`group w-full text-left flex items-start gap-3.5 min-h-[60px] p-3.5 sm:p-4 rounded-2xl border transition-all duration-200 cursor-pointer active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                    checked
                      ? `${theme.rowDoneBg}`
                      : `bg-white/90 border-stone-200/80 ${theme.rowHoverBg}`
                  }`}
                >
                  {/* Animated tactile check circle with sparkle burst */}
                  <span className="relative mt-0.5 flex items-center justify-center w-7 h-7 shrink-0">
                    <SparkleBurst burstKey={burstKey} />
                    <motion.span
                      animate={checked ? { scale: [0.85, 1.12, 1] } : { scale: 1 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex items-center justify-center w-7 h-7 rounded-full border-2 transition-colors duration-200 ${
                        checked
                          ? theme.checkBg
                          : 'bg-white border-stone-300 group-hover:border-stone-400'
                      }`}
                    >
                      {checked && (
                        <motion.span
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Check className="w-4 h-4 stroke-[3]" />
                        </motion.span>
                      )}
                    </motion.span>
                  </span>

                  <span className="flex-1 min-w-0 pt-0.5">
                    <span
                      className={`block text-[15px] leading-snug font-medium transition-colors ${
                        checked ? 'text-stone-900 font-semibold' : 'text-stone-700'
                      }`}
                    >
                      {activity.label}
                    </span>
                  </span>
                </button>

                {/* Guided box-breathing trigger right under Set 2's breathing activity */}
                {activity.hasBoxBreathing && (
                  <div className="mt-2 pl-2">
                    <button
                      type="button"
                      onClick={() => setBreathingOpen((prev) => !prev)}
                      aria-expanded={breathingOpen}
                      className="inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-sky-800 bg-sky-100/70 hover:bg-sky-100 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                    >
                      <Wind className="w-3.5 h-3.5 text-sky-600" />
                      <span>
                        {breathingOpen ? 'Hide box-breathing guide' : 'Open 4-4-4-4 box-breathing guide'}
                      </span>
                      {breathingOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {breathingOpen && (
                      <BoxBreathingHelper
                        isHabitTicked={checked}
                        onCompleteHabit={() => handleCompleteFromBreathing(activity.id)}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
