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
 * Automatically respects prefers-reduced-motion and settles crisply.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 14,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.42,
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
 * Linear / Raycast-inspired interactive spotlight card.
 * Tracks pointer position for a delicate radial edge & surface sheen with a
 * clean 2px elevation lift — no exaggerated 3D wobble.
 */
export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxDeg = 1.2,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [spot, setSpot] = useState<CardTiltTransform>({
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
    setSpot(computeCardTilt(e.clientX, e.clientY, rect, maxDeg));
    setHovered(true);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setSpot({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={className}
    >
      <div
        style={{
          transform:
            hovered && !prefersReduced ? 'translateY(-2px)' : 'translateY(0px)',
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="relative h-full rounded-xl overflow-hidden"
      >
        {/* Delicate cursor-tracking radial spotlight sheen */}
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
            style={{
              opacity: hovered ? 1 : 0,
              background: `radial-gradient(280px circle at ${spot.glowX}% ${spot.glowY}%, rgba(56, 189, 248, 0.09), transparent 68%)`,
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
 * Subtle scroll-linked vertical parallax wrapper.
 */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  className = '',
  offset = 12,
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
