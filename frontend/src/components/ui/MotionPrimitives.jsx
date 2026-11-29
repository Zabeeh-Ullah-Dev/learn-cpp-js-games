import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { computeCardTilt } from '../../utils/webgl';
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
/**
 * Restrained scroll-triggered reveal using compositor-only transform + opacity.
 * Automatically respects prefers-reduced-motion and settles crisply.
 */
export const ScrollReveal = ({ children, className = '', delay = 0, yOffset = 16, }) => {
    const prefersReduced = useReducedMotion();
    if (prefersReduced) {
        return <div className={className}>{children}</div>;
    }
    return (<motion.div initial={{ opacity: 0, y: yOffset }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} transition={{
            duration: 0.48,
            delay,
            ease: EASE_OUT_EXPO,
        }} className={className}>
      {children}
    </motion.div>);
};
/**
 * Smooth compositor-only route transition wrapper.
 */
export const PageTransition = ({ children, className = '', }) => {
    const prefersReduced = useReducedMotion();
    if (prefersReduced) {
        return <div className={className}>{children}</div>;
    }
    return (<motion.div initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.24, ease: EASE_OUT_EXPO }} className={className}>
      {children}
    </motion.div>);
};
/**
 * Staggered grid container and item for smooth, choreographed card entrances.
 */
export const StaggerGrid = ({ children, className = '', staggerSec = 0.055 }) => {
    const prefersReduced = useReducedMotion();
    if (prefersReduced) {
        return <div className={className}>{children}</div>;
    }
    return (<motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.06 }} variants={{
            hidden: {},
            visible: {
                transition: { staggerChildren: staggerSec },
            },
        }} className={className}>
      {children}
    </motion.div>);
};
export const StaggerItem = ({ children, className = '', }) => {
    const prefersReduced = useReducedMotion();
    if (prefersReduced) {
        return <div className={className}>{children}</div>;
    }
    return (<motion.div variants={{
            hidden: { opacity: 0, y: 14 },
            visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.44, ease: EASE_OUT_EXPO },
            },
        }} className={className}>
      {children}
    </motion.div>);
};
/**
 * Subtle 2px top-edge reading progress hairline powered by Framer Motion spring scroll tracking.
 */
export const ScrollProgressBar = () => {
    const prefersReduced = useReducedMotion();
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 220,
        damping: 32,
        restDelta: 0.001,
    });
    if (prefersReduced)
        return null;
    return (<motion.div aria-hidden="true" style={{ scaleX }} className="pointer-events-none fixed top-0 left-0 right-0 h-[2px] origin-left z-50 bg-gradient-to-r from-blue-500 via-sky-400 to-cyan-300 opacity-85"/>);
};
/**
 * Linear / Raycast-inspired interactive spotlight card with delicate 3D micro-perspective
 * and cursor-tracking radial edge sheen.
 */
export const TiltCard = ({ children, className = '', maxDeg = 2.0, }) => {
    const cardRef = useRef(null);
    const prefersReduced = useReducedMotion();
    const [hovered, setHovered] = useState(false);
    const [spot, setSpot] = useState({
        rotateX: 0,
        rotateY: 0,
        glowX: 50,
        glowY: 50,
    });
    const handlePointerMove = (e) => {
        if (prefersReduced || e.pointerType === 'touch')
            return;
        const el = cardRef.current;
        if (!el)
            return;
        const rect = el.getBoundingClientRect();
        setSpot(computeCardTilt(e.clientX, e.clientY, rect, maxDeg));
        setHovered(true);
    };
    const handlePointerLeave = () => {
        setHovered(false);
        setSpot({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
    };
    return (<div ref={cardRef} onPointerMove={handlePointerMove} onPointerLeave={handlePointerLeave} className={className}>
      <div style={{
            transform: hovered && !prefersReduced
                ? `perspective(920px) rotateX(${spot.rotateX}deg) rotateY(${spot.rotateY}deg) translateY(-3px)`
                : 'perspective(920px) rotateX(0deg) rotateY(0deg) translateY(0px)',
            transition: 'transform 210ms cubic-bezier(0.16, 1, 0.3, 1)',
        }} className="relative h-full rounded-xl overflow-hidden will-change-transform">
        {/* Magnetic cursor-tracking radial spotlight sheen + border glow */}
        {!prefersReduced && (<>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200" style={{
                opacity: hovered ? 1 : 0,
                background: `radial-gradient(280px circle at ${spot.glowX}% ${spot.glowY}%, rgba(56, 189, 248, 0.12), transparent 68%)`,
            }}/>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 rounded-xl transition-opacity duration-200" style={{
                opacity: hovered ? 1 : 0,
                padding: '1px',
                background: `radial-gradient(240px circle at ${spot.glowX}% ${spot.glowY}%, rgba(56, 189, 248, 0.55), rgba(139, 92, 246, 0.25) 45%, transparent 72%)`,
                WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                WebkitMaskComposite: 'xor',
                maskComposite: 'exclude',
            }}/>
          </>)}
        <div className="relative z-0 h-full">{children}</div>
      </div>
    </div>);
};
/**
 * Smoothly counts up numeric dashboard statistics when entering the viewport.
 */
export const AnimatedCounter = ({ value, prefix = '', suffix = '', decimals = 0, duration = 0.75, className = '', }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.3 });
    const prefersReduced = useReducedMotion();
    const target = Number(value) || 0;
    const [display, setDisplay] = useState(() => (prefersReduced ? target : 0));
    useEffect(() => {
        if (prefersReduced) {
            setDisplay(target);
            return;
        }
        if (!inView)
            return;
        const controls = animate(0, target, {
            duration,
            ease: EASE_OUT_EXPO,
            onUpdate: (latest) => {
                setDisplay(decimals > 0 ? Number(latest.toFixed(decimals)) : Math.round(latest));
            },
        });
        return () => controls.stop();
    }, [inView, target, decimals, duration, prefersReduced]);
    const formatted = decimals > 0 ? display.toFixed(decimals) : display.toLocaleString();
    return (<span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>);
};
/**
 * Animated SVG progress ring for topic mastery and goal completion.
 */
export const AnimatedProgressRing = ({ value, max = 100, size = 56, strokeWidth = 5, color = '#38BDF8', label, }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.2 });
    const prefersReduced = useReducedMotion();
    const pct = Math.max(0, Math.min(100, (Number(value) / Math.max(1, Number(max))) * 100));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (pct / 100) * circumference;
    return (<div ref={ref} className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="transparent" stroke="rgba(148, 163, 184, 0.14)" strokeWidth={strokeWidth}/>
        <motion.circle cx={size / 2} cy={size / 2} r={radius} fill="transparent" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={circumference} initial={{ strokeDashoffset: prefersReduced ? dashOffset : circumference }} animate={{ strokeDashoffset: inView || prefersReduced ? dashOffset : circumference }} transition={{ duration: prefersReduced ? 0 : 0.85, ease: EASE_OUT_EXPO }}/>
      </svg>
      <span className="absolute font-mono text-[10px] font-bold text-slate-200 tabular-nums">
        {label ?? `${Math.round(pct)}%`}
      </span>
    </div>);
};
/**
 * Subtle scroll-linked vertical parallax wrapper.
 */
export const ParallaxLayer = ({ children, className = '', offset = 12, }) => {
    const ref = useRef(null);
    const prefersReduced = useReducedMotion();
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start start', 'end start'],
    });
    const y = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : offset]);
    return (<div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>);
};
