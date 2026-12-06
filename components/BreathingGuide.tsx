'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BREATHING_PATTERNS, type BreathingPattern } from '@/lib/fluid-presets';
import type { SplashTheme } from '@/components/SplashCursor';

interface BreathingGuideProps {
  active: boolean;
  patternId: BreathingPattern['id'];
  theme: SplashTheme;
  sessionRemainingSec: number | null;
  onPulse?: () => void;
}

function formatTimer(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function BreathingGuide({
  active,
  patternId,
  theme,
  sessionRemainingSec,
  onPulse,
}: BreathingGuideProps) {
  const pattern =
    BREATHING_PATTERNS.find((p) => p.id === patternId) ?? BREATHING_PATTERNS[0];

  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(pattern.phases[0].durationSec);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    if (!active) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        setPhaseIndex((currentIdx) => {
          const nextIdx = (currentIdx + 1) % pattern.phases.length;
          if (nextIdx === 0) {
            setCycles((c) => c + 1);
          }
          const nextPhase = pattern.phases[nextIdx];
          if (nextPhase.key === 'inhale' || nextPhase.key === 'exhale') {
            onPulse?.();
          }
          setSecondsLeft(nextPhase.durationSec);
          return nextIdx;
        });

        return 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [active, pattern, onPulse]);

  const currentPhase = pattern.phases[phaseIndex % pattern.phases.length];
  const isLight = theme === 'light';

  const targetScale =
    currentPhase.key === 'inhale' || currentPhase.key === 'hold' ? 1.24 : 0.72;

  return (
    <>
      {/* Discreet Session Timer Indicator when timer is running without breathing ring */}
      <AnimatePresence>
        {sessionRemainingSec !== null && !active && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none fixed top-[max(1.25rem,calc(env(safe-area-inset-top)+0.5rem))] left-1/2 -translate-x-1/2 z-20 select-none"
          >
            <span
              className={`font-mono text-xs sm:text-sm tabular-nums tracking-wider ${
                isLight ? 'text-stone-700/80' : 'text-slate-300/85'
              }`}
            >
              Sesi Tenang · {formatTimer(sessionRemainingSec)}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center Breathing Ring */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center select-none"
            aria-live="polite"
          >
            <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72">
              <motion.div
                animate={{
                  scale: targetScale,
                  opacity:
                    currentPhase.key === 'inhale' || currentPhase.key === 'hold'
                      ? 0.55
                      : 0.25,
                }}
                transition={{
                  duration: currentPhase.durationSec,
                  ease: 'easeInOut',
                }}
                className={`absolute inset-4 rounded-full border ${
                  isLight
                    ? 'border-stone-800/25 bg-stone-900/[0.03]'
                    : 'border-teal-200/30 bg-teal-300/[0.03]'
                }`}
              />

              <motion.div
                animate={{
                  scale: targetScale * 0.84,
                }}
                transition={{
                  duration: currentPhase.durationSec,
                  ease: 'easeInOut',
                }}
                className={`absolute inset-10 rounded-full border ${
                  isLight ? 'border-stone-700/20' : 'border-white/20'
                }`}
              />

              <div className="relative z-10 flex flex-col items-center text-center px-4">
                <span
                  className={`font-mono text-3xl sm:text-4xl font-medium tabular-nums tracking-tight ${
                    isLight ? 'text-stone-900' : 'text-white/95'
                  }`}
                >
                  {secondsLeft}
                </span>
                <span
                  className={`mt-2 text-sm sm:text-base font-medium tracking-wide ${
                    isLight ? 'text-stone-800/90' : 'text-slate-100/90'
                  }`}
                >
                  {currentPhase.label}
                </span>
                <span
                  className={`mt-1.5 font-mono text-xs tabular-nums ${
                    isLight ? 'text-stone-600' : 'text-slate-400'
                  }`}
                >
                  {sessionRemainingSec !== null
                    ? `${formatTimer(sessionRemainingSec)} · Siklus ${cycles + 1}`
                    : `${pattern.name} · Siklus ${cycles + 1}`}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
