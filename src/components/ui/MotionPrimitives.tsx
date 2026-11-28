import React, { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { computeCardTilt, type CardTiltTransform } from '../../utils/webgl';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * Restrained scroll-triggered reveal using compositor-only transform + opacity.
 * Automatically respects prefers-reduced-motion and renders immediately on screen.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 18,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.48,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxDeg?: number;
}

/**
 * Interactive subtle 3D perspective card with pointer-tracking cyan/blue specular edge sheen.
 * Disabled gracefully under prefers-reduced-motion or coarse touch pointers.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxDeg = 4.5,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState<CardTiltTransform>({
    rotateX: 0,
    rotateY: 0,
    glowX: 50,
    glowY: 50,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setTilt(computeCardTilt(e.clientX, e.clientY, rect, maxDeg));
    setHovered(true);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        perspective: '1000px',
      }}
      className={className}
    >
      <div
        style={{
          transform:
            hovered && !prefersReduced
              ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateZ(0)`
              : 'rotateX(0deg) rotateY(0deg) translateZ(0)',
          transition: hovered
            ? 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative h-full rounded-xl overflow-hidden will-change-transform"
      >
        {/* Subtle cyan/blue hover sheen overlay */}
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
            style={{
              opacity: hovered ? 1 : 0,
              background: `radial-gradient(320px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(56, 189, 248, 0.12), transparent 65%)`,
            }}
          />
        )}
        <div className="relative z-0 h-full">{children}</div>
      </div>
    </div>
  );
};

interface ParallaxLayerProps {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}

/**
 * Subtle scroll-linked parallax wrapper for the Hero 3D showcase.
 */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  className = '',
  offset = 24,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
};
