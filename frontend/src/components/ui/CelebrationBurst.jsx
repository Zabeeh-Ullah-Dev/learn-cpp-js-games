import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Award, Flame, Sparkles } from 'lucide-react';
import { AnimatedCounter } from './MotionPrimitives';

const EVENT_NAME = 'codeverse:celebration';

/**
 * Triggers a subtle milestone celebration burst and XP roll-up toast anywhere in the app.
 */
export function triggerCelebration({ title, xp = 0, type = 'xp' }) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(EVENT_NAME, {
      detail: {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        xp,
        type,
      },
    })
  );
}

const SPARKS = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx / 12) * Math.PI * 2;
  return {
    id: idx,
    x: Math.cos(angle) * (44 + (idx % 3) * 14),
    y: Math.sin(angle) * (36 + (idx % 2) * 14),
    color: idx % 3 === 0 ? '#38BDF8' : idx % 3 === 1 ? '#34D399' : '#FBBF24',
  };
});

export const CelebrationBurst = () => {
  const [active, setActive] = useState(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    let timer = null;
    const onCelebrate = (e) => {
      setActive(e.detail);
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setActive(null), 3200);
    };
    window.addEventListener(EVENT_NAME, onCelebrate);
    return () => {
      window.removeEventListener(EVENT_NAME, onCelebrate);
      if (timer) clearTimeout(timer);
    };
  }, []);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-20 right-4 sm:right-6 z-50 flex flex-col items-end"
    >
      <AnimatePresence>
        {active && (
          <motion.div
            key={active.id}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative cv-surface-elevated rounded-2xl px-4 py-3 border border-emerald-400/35 shadow-[0_16px_40px_-12px_rgba(16,185,129,0.45)] flex items-center gap-3"
          >
            {/* Subtle radial particle burst */}
            {!prefersReduced && (
              <div aria-hidden="true" className="absolute left-6 top-1/2 -translate-y-1/2">
                {SPARKS.map((sp) => (
                  <motion.span
                    key={sp.id}
                    initial={{ x: 0, y: 0, scale: 1, opacity: 0.95 }}
                    animate={{ x: sp.x, y: sp.y, scale: 0, opacity: 0 }}
                    transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: sp.color }}
                  />
                ))}
              </div>
            )}

            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shrink-0">
              {active.type === 'streak' ? (
                <Flame className="w-4 h-4 text-amber-400" />
              ) : active.type === 'badge' ? (
                <Award className="w-4 h-4 text-sky-400" />
              ) : (
                <Sparkles className="w-4 h-4 text-emerald-400" />
              )}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{active.title}</p>
              {active.xp > 0 && (
                <p className="font-mono text-xs font-bold text-emerald-300">
                  +<AnimatedCounter value={active.xp} duration={0.55} /> XP
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
