import { useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw } from 'lucide-react';

interface BoxBreathingHelperProps {
  isHabitTicked: boolean;
  onCompleteHabit: () => void;
}

const PHASES = [
  { key: 'in', label: 'Breathe in', hint: 'Slowly through your nose', durationMs: 4000 },
  { key: 'hold1', label: 'Hold', hint: 'Rest softly at the top', durationMs: 4000 },
  { key: 'out', label: 'Breathe out', hint: 'Release gently through your mouth', durationMs: 4000 },
  { key: 'hold2', label: 'Hold', hint: 'Quiet pause before the next breath', durationMs: 4000 },
] as const;

const CYCLE_DURATION_MS = 16000;

export function BoxBreathingHelper({
  isHabitTicked,
  onCompleteHabit,
}: BoxBreathingHelperProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const lastTimestampRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      lastTimestampRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastTimestampRef.current !== null) {
        const delta = Math.min(120, now - lastTimestampRef.current);
        setElapsedMs((prev) => prev + delta);
      }
      lastTimestampRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning]);

  const completedRounds = Math.floor(elapsedMs / CYCLE_DURATION_MS);
  const cycleMs = elapsedMs % CYCLE_DURATION_MS;
  const phaseIndex = Math.min(3, Math.floor(cycleMs / 4000));
  const phase = PHASES[phaseIndex];
  const phaseProgress = (cycleMs % 4000) / 4000;
  const secondsLeft = Math.max(1, Math.ceil((4000 - (cycleMs % 4000)) / 1000));

  // Smooth cosine easing for organic lung movement
  const smoothStep = 0.5 - 0.5 * Math.cos(phaseProgress * Math.PI);
  let circleScale = 0.62;
  if (phaseIndex === 0) {
    circleScale = 0.62 + 0.38 * smoothStep; // grow 4s
  } else if (phaseIndex === 1) {
    circleScale = 1.0; // hold full 4s
  } else if (phaseIndex === 2) {
    circleScale = 1.0 - 0.38 * smoothStep; // shrink 4s
  } else {
    circleScale = 0.62; // hold empty 4s
  }

  const handleReset = () => {
    setIsRunning(false);
    setElapsedMs(0);
  };

  return (
    <div className="mt-3 rounded-2xl bg-sky-50/75 border border-sky-200/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <p className="font-display text-sm font-bold text-stone-800">
            Guided box breathing
          </p>
          <p className="text-xs text-stone-500 tabular-nums">
            4s in · 4s hold · 4s out · 4s hold
            {completedRounds > 0 ? ` · ${completedRounds} ${completedRounds === 1 ? 'round' : 'rounds'} done` : ''}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? 'Pause' : elapsedMs > 0 ? 'Resume' : 'Start breathing'}
          </button>

          {elapsedMs > 0 && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset breathing timer"
              className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl bg-white/90 text-stone-600 border border-sky-200 hover:bg-white hover:text-stone-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Breathing circle + phase cues */}
      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative flex items-center justify-center w-36 h-36 shrink-0">
          {/* Outer guide ring */}
          <div className="absolute inset-1 rounded-full border-2 border-dashed border-sky-300/70" />

          {/* Expanding / shrinking breathing orb */}
          <div
            className="w-32 h-32 rounded-full flex items-center justify-center shadow-sm"
            style={{
              transform: `scale(${isRunning || elapsedMs > 0 ? circleScale : 0.72})`,
              background:
                phaseIndex === 1
                  ? 'radial-gradient(circle at 35% 30%, #FEF08A 0%, #BAE6FD 55%, #38BDF8 100%)'
                  : 'radial-gradient(circle at 35% 30%, #E0F2FE 0%, #7DD3FC 60%, #0EA5E9 100%)',
              transition: isRunning ? 'none' : 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div className="text-center px-2 select-none">
              <div className="font-display text-2xl font-extrabold text-sky-950 tabular-nums leading-none">
                {isRunning || elapsedMs > 0 ? secondsLeft : '4'}
              </div>
              <div className="text-[11px] font-semibold text-sky-950/80 mt-0.5">
                {isRunning || elapsedMs > 0 ? phase.label : 'Ready'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full text-center sm:text-left space-y-3">
          <div>
            <p className="font-display text-lg font-bold text-stone-800">
              {isRunning || elapsedMs > 0 ? phase.label : 'Take a calm 1-minute pause'}
            </p>
            <p className="text-sm text-stone-600 mt-0.5">
              {isRunning || elapsedMs > 0
                ? phase.hint
                : 'Follow the gentle circle for 4 counts in, 4 hold, 4 out, and 4 hold.'}
            </p>
          </div>

          {/* 4-step box indicator */}
          <div className="grid grid-cols-4 gap-1.5">
            {PHASES.map((step, idx) => {
              const active = (isRunning || elapsedMs > 0) && idx === phaseIndex;
              return (
                <div
                  key={step.key}
                  className={`rounded-lg px-2 py-1.5 text-center text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'bg-white/80 text-stone-500 border border-sky-100'
                  }`}
                >
                  {step.label}
                </div>
              );
            })}
          </div>

          {!isHabitTicked && completedRounds >= 1 && (
            <button
              type="button"
              onClick={onCompleteHabit}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-500 text-stone-950 text-xs font-bold hover:bg-amber-400 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              Mark meditation &amp; breathing done
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
