import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DailyQuote } from '../types/happiness';
import { SET_META_BY_ID } from '../data/defaults';
import { SparkleBurst } from './SparkleBurst';

interface DailySurpriseCardProps {
  quote: DailyQuote;
  isOpened: boolean;
  onOpen: () => void;
}

export function DailySurpriseCard({
  quote,
  isOpened,
  onOpen,
}: DailySurpriseCardProps) {
  const [burstKey, setBurstKey] = useState(0);
  const linkedSet = SET_META_BY_ID[quote.setId];

  const handleOpen = () => {
    setBurstKey((k) => k + 1);
    onOpen();
  };

  return (
    <section
      aria-label="Today's surprise motivational quote"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-50 via-orange-50/70 to-yellow-50/80 border border-amber-200/85 shadow-[0_8px_28px_-14px_rgba(217,119,6,0.22)] p-5 sm:p-6 flex flex-col justify-between min-h-[224px]"
    >
      {/* Subtle decorative sunburst arc in corner */}
      <svg
        aria-hidden="true"
        viewBox="0 0 160 160"
        className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 opacity-35"
      >
        <circle cx="80" cy="80" r="68" fill="#FDE68A" />
        <circle cx="80" cy="80" r="46" fill="#FED7AA" />
      </svg>

      <AnimatePresence mode="wait">
        {!isOpened ? (
          <motion.button
            key="closed"
            type="button"
            onClick={handleOpen}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full flex-1 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 rounded-2xl"
          >
            {/* Hand-crafted SVG Gift Box */}
            <div className="relative flex items-center justify-center w-24 h-24 rounded-2xl bg-white/85 border border-amber-200/90 shadow-sm shrink-0 group-hover:scale-105 transition-transform duration-300">
              <svg
                width="62"
                height="62"
                viewBox="0 0 64 64"
                fill="none"
                className="animate-gentle-float"
                aria-hidden="true"
              >
                {/* Gift base */}
                <rect x="10" y="26" width="44" height="30" rx="6" fill="#FDBA74" />
                <rect x="10" y="26" width="44" height="30" rx="6" stroke="#EA580C" strokeWidth="2" />
                {/* Gift lid */}
                <rect x="7" y="18" width="50" height="11" rx="4" fill="#FDE047" stroke="#D97706" strokeWidth="2" />
                {/* Center ribbon */}
                <rect x="28" y="18" width="8" height="38" fill="#FB923C" />
                {/* Bow loops */}
                <path
                  d="M32 18C27 10 18 9 18 14.5C18 18 25 18 32 18Z"
                  fill="#F59E0B"
                  stroke="#B45309"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M32 18C37 10 46 9 46 14.5C46 18 39 18 32 18Z"
                  fill="#F59E0B"
                  stroke="#B45309"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                {/* Little sparkle stars */}
                <path d="M55 9L56.3 12.2L59.5 13.5L56.3 14.8L55 18L53.7 14.8L50.5 13.5L53.7 12.2L55 9Z" fill="#0EA5E9" />
                <path d="M10 8L11 10.5L13.5 11.5L11 12.5L10 15L9 12.5L6.5 11.5L9 10.5L10 8Z" fill="#F59E0B" />
              </svg>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-amber-800/90">
                Daily gift · Fresh every morning
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-stone-900">
                Today’s surprise
              </h2>
              <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
                Tap to unwrap today’s uplifting note connecting your habits to a joyful, purposeful life.
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-amber-800 group-hover:translate-x-0.5 transition-transform">
                Tap to open today’s quote →
              </span>
            </div>
          </motion.button>
        ) : (
          <motion.div
            key="opened"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col justify-between h-full"
          >
            <div className="relative">
              <div className="relative flex items-center justify-between gap-2 text-xs font-medium text-amber-900/80">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <span aria-hidden="true">🎁</span>
                  <span>Today’s surprise</span>
                </span>
                <span className="text-stone-500">
                  {linkedSet.emoji} {linkedSet.title}
                </span>
                <SparkleBurst burstKey={burstKey} />
              </div>

              <blockquote className="mt-3 font-display text-lg sm:text-xl font-bold text-stone-900 leading-snug text-balance">
                “{quote.text}”
              </blockquote>
            </div>

            <div className="mt-4 pt-3.5 border-t border-amber-200/75">
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                <span className="font-semibold text-amber-900">Why this matters: </span>
                {quote.whyItMatters}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
