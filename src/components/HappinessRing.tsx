import { useEffect, useRef, useState } from 'react';

interface HappinessRingProps {
  score: number; // 0 to 100
  completedSets: number;
}

export function HappinessRing({ score, completedSets }: HappinessRingProps) {
  const [displayScore, setDisplayScore] = useState(score);
  const currentRef = useRef(score);

  useEffect(() => {
    const startVal = currentRef.current;
    const targetVal = score;
    if (startVal === targetVal) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      currentRef.current = targetVal;
      setDisplayScore(targetVal);
      return;
    }

    const duration = 520;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(startVal + (targetVal - startVal) * eased);
      currentRef.current = nextVal;
      setDisplayScore(nextVal);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        currentRef.current = targetVal;
        setDisplayScore(targetVal);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [score]);

  const size = 216;
  const strokeWidth = 15;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;
  const isRadiant = score >= 70;

  return (
    <div
      className="relative flex items-center justify-center select-none shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Happiness score ${score} out of 100`}
    >
      {/* Gentle sunrise glow behind ring when reaching 5-star territory */}
      <div
        className={`pointer-events-none absolute inset-2 rounded-full transition-opacity duration-700 ${
          isRadiant ? 'opacity-100 animate-sun-pulse' : 'opacity-45'
        }`}
        style={{
          background:
            isRadiant
              ? 'radial-gradient(circle, rgba(253, 224, 71, 0.5) 0%, rgba(251, 146, 60, 0.18) 52%, transparent 74%)'
              : 'radial-gradient(circle, rgba(254, 243, 199, 0.45) 0%, transparent 70%)',
        }}
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="relative z-10 -rotate-90 overflow-visible"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sunnyRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FACC15" />
            <stop offset="52%" stopColor="#FB923C" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>

        {/* Subtle outer sun ticks when radiant */}
        {isRadiant &&
          Array.from({ length: 12 }).map((_, idx) => {
            const angle = (idx * 30 * Math.PI) / 180;
            const innerR = radius + 14;
            const outerR = radius + 20;
            const x1 = size / 2 + Math.cos(angle) * innerR;
            const y1 = size / 2 + Math.sin(angle) * innerR;
            const x2 = size / 2 + Math.cos(angle) * outerR;
            const y2 = size / 2 + Math.sin(angle) * outerR;
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#F59E0B"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.48"
              />
            );
          })}

        {/* Warm cream inner disc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius - strokeWidth / 2 - 4}
          fill="#FFFFFF"
          fillOpacity="0.92"
        />

        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#F3E8D2"
          strokeWidth={strokeWidth}
        />

        {/* Animated progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#sunnyRingGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </svg>

      {/* Score text in center */}
      <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
        <span className="font-display text-5xl font-extrabold tracking-tight text-stone-900 tabular-nums leading-none">
          {displayScore}
        </span>
        <span className="mt-1.5 text-xs font-medium text-stone-500 tabular-nums">
          out of 100
        </span>
        <span className="mt-1 text-[11px] font-medium text-amber-700/90 tabular-nums">
          {completedSets} of 4 sets full
        </span>
      </div>
    </div>
  );
}
