import { motion } from 'motion/react';

interface StarDisplayProps {
  stars: number; // 2 to 5
  score: number;
}

export function StarDisplay({ stars, score }: StarDisplayProps) {
  const starLabel =
    stars === 5
      ? '5 stars · Radiant day'
      : stars === 4
        ? '4 stars · Bright progress'
        : stars === 3
          ? '3 stars · Streak safe'
          : '2 stars · Room to brighten';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        className="flex items-center gap-1.5"
        role="img"
        aria-label={`${stars} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((index) => {
          const filled = index <= stars;
          return (
            <motion.div
              key={`${index}-${filled ? 'on' : 'off'}`}
              initial={filled ? { scale: 0.4, opacity: 0, rotate: -18 } : false}
              animate={{
                scale: 1,
                opacity: 1,
                rotate: 0,
              }}
              transition={{
                type: 'spring',
                stiffness: 420,
                damping: 20,
                delay: filled ? (index - 1) * 0.08 : 0,
              }}
              className="relative flex items-center justify-center"
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                className="overflow-visible"
                aria-hidden="true"
              >
                <path
                  d="M12 2.4l2.78 5.63 6.22.9-4.5 4.39 1.06 6.19L12 16.58l-5.56 2.93 1.06-6.19-4.5-4.39 6.22-.9L12 2.4z"
                  fill={filled ? '#FBBF24' : '#EFE7D6'}
                  stroke={filled ? '#D97706' : '#DFD4BE'}
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                {filled && (
                  <path
                    d="M12 4.3l1.75 3.65"
                    stroke="#FEF9C3"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                )}
              </svg>
            </motion.div>
          );
        })}
      </div>

      <span className="text-sm font-semibold text-stone-700 tabular-nums">
        {starLabel}
        {score < 50 ? ' · Goal: 50+ for streak' : ''}
      </span>
    </div>
  );
}
