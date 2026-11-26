import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flag,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { GameTier, Language } from '../../types';
import {
  computeNitroSpeed,
  getChallengesFor,
  validateOneLineCode,
  type OneLineChallenge,
} from '../../games/codingGameChallenges';
import {
  isSoundMuted,
  playCrash,
  playNitro,
  playTick,
  playVictory,
  setSoundMuted,
} from '../../utils/sound';

interface TurboRacerGameProps {
  bestScore: number;
  onScoreUpdate: (score: number) => void;
  onExit: () => void;
  autoStart?: boolean;
}

type GameState = 'title' | 'playing' | 'paused' | 'gameover' | 'victory';

interface RivalCar {
  id: number;
  lane: number; // 0, 1, 2
  z: number; // 0 (horizon) -> 1.15 (past player)
  speed: number;
  color: string;
  passed: boolean;
}

interface SparkParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const RACE_DISTANCE_M = 2800;
const RACE_TIME_SEC = 75;
const RIVAL_COLORS = ['#F43F5E', '#A855F7', '#F59E0B', '#EC4899'];

function shuffleChips(chips: string[], seed: number): string[] {
  const arr = [...chips];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 31 + i * 17) % (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const TurboRacerGame: React.FC<TurboRacerGameProps> = ({
  bestScore,
  onScoreUpdate,
  onExit,
  autoStart = false,
}) => {
  const [gameState, setGameState] = useState<GameState>('title');
  const [language, setLanguage] = useState<Language>('cpp');
  const [tier, setTier] = useState<GameTier>('beginner');
  const [muted, setMuted] = useState(isSoundMuted());

  const [score, setScore] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(140);
  const [distanceM, setDistanceM] = useState(0);
  const [timeLeft, setTimeLeft] = useState(RACE_TIME_SEC);
  const [streak, setStreak] = useState(0);
  const [overtakes, setOvertakes] = useState(0);

  const [challengeIdx, setChallengeIdx] = useState(0);
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const challenges = getChallengesFor(language, tier);
  const activeChallenge: OneLineChallenge =
    challenges[challengeIdx % challenges.length] ?? getChallengesFor('cpp', 'beginner')[0];
  const displayChips = shuffleChips(activeChallenge.quickChips, challengeIdx + 3);

  // Mutable simulation ref for smooth 60fps canvas loop
  const simRef = useRef({
    lane: 1,
    visualLane: 1,
    speed: 140,
    nitroTimer: 0,
    distance: 0,
    timeLeft: RACE_TIME_SEC,
    score: 0,
    streak: 0,
    overtakes: 0,
    roadOffset: 0,
    shakeTimer: 0,
    spawnCooldown: 1.1,
    nextRivalId: 1,
    rivals: [] as RivalCar[],
    particles: Array.from({ length: 70 }, (): SparkParticle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      color: '#22D3EE',
      size: 3,
    })),
    hudSyncAccum: 0,
  });

  // Sync game state to body dataset for automated/accessibility state inspection
  useEffect(() => {
    document.body.dataset.state = gameState;
    return () => {
      delete document.body.dataset.state;
    };
  }, [gameState]);

  const spawnParticles = useCallback((x: number, y: number, count: number, color: string) => {
    const pool = simRef.current.particles;
    let spawned = 0;
    for (let i = 0; i < pool.length && spawned < count; i++) {
      if (!pool[i].active) {
        pool[i].active = true;
        pool[i].x = x + (Math.random() - 0.5) * 26;
        pool[i].y = y + (Math.random() - 0.5) * 10;
        pool[i].vx = (Math.random() - 0.5) * 130;
        pool[i].vy = 60 + Math.random() * 160;
        pool[i].life = 0.35 + Math.random() * 0.35;
        pool[i].maxLife = pool[i].life;
        pool[i].color = color;
        pool[i].size = 2.5 + Math.random() * 3.5;
        spawned++;
      }
    }
  }, []);

  const startRace = useCallback(() => {
    simRef.current = {
      ...simRef.current,
      lane: 1,
      visualLane: 1,
      speed: 145,
      nitroTimer: 0,
      distance: 0,
      timeLeft: RACE_TIME_SEC,
      score: 0,
      streak: 0,
      overtakes: 0,
      roadOffset: 0,
      shakeTimer: 0,
      spawnCooldown: 1.0,
      rivals: [
        { id: 1, lane: 0, z: 0.28, speed: 0.24, color: RIVAL_COLORS[0], passed: false },
        { id: 2, lane: 2, z: 0.55, speed: 0.22, color: RIVAL_COLORS[1], passed: false },
      ],
      nextRivalId: 3,
      hudSyncAccum: 0,
    };
    setScore(0);
    setSpeedKmh(145);
    setDistanceM(0);
    setTimeLeft(RACE_TIME_SEC);
    setStreak(0);
    setOvertakes(0);
    setChallengeIdx(0);
    setCodeInput('');
    setFeedback(null);
    setGameState('playing');
    playTick();
    setTimeout(() => inputRef.current?.focus(), 40);
  }, []);

  useEffect(() => {
    if (autoStart) {
      startRace();
    }
  }, [autoStart, startRace]);

  const steerLane = useCallback((delta: -1 | 1) => {
    if (gameState !== 'playing') return;
    simRef.current.lane = Math.max(0, Math.min(2, simRef.current.lane + delta));
    playTick();
  }, [gameState]);

  const submitCode = useCallback(
    (rawCode: string) => {
      if (gameState !== 'playing') return;
      const valid = validateOneLineCode(rawCode, activeChallenge);
      const sim = simRef.current;

      if (valid) {
        sim.streak += 1;
        sim.speed = computeNitroSpeed(sim.speed, sim.streak);
        sim.nitroTimer = 2.6;
        const pts = 150 + sim.streak * 35;
        sim.score += pts;
        setScore(Math.round(sim.score));
        setStreak(sim.streak);
        setSpeedKmh(Math.round(sim.speed));
        setFeedback({
          ok: true,
          text: `NITRO FIRED +${pts} pts · ${activeChallenge.conceptNote}`,
        });
        setCodeInput('');
        setChallengeIdx((i) => i + 1);
        playNitro();
        const canvas = canvasRef.current;
        if (canvas) {
          spawnParticles(canvas.width * 0.5, canvas.height * 0.78, 18, '#22D3EE');
          spawnParticles(canvas.width * 0.5, canvas.height * 0.78, 10, '#A855F7');
        }
      } else {
        sim.streak = 0;
        sim.speed = Math.max(105, sim.speed - 24);
        sim.shakeTimer = 0.25;
        setStreak(0);
        setSpeedKmh(Math.round(sim.speed));
        setFeedback({
          ok: false,
          text: `Syntax misfire! Expected e.g. ${activeChallenge.exampleAnswer}`,
        });
        playCrash();
      }
      inputRef.current?.focus();
    },
    [activeChallenge, gameState, spawnParticles]
  );

  // Keyboard controls (Escape pauses, ArrowLeft/ArrowRight steer when not moving cursor inside text)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (gameState === 'playing') setGameState('paused');
        else if (gameState === 'paused') setGameState('playing');
        return;
      }
      if (gameState !== 'playing') return;
      const isInputFocused = document.activeElement === inputRef.current;
      if (e.key === 'ArrowLeft' && (!isInputFocused || codeInput.length === 0)) {
        e.preventDefault();
        steerLane(-1);
      } else if (e.key === 'ArrowRight' && (!isInputFocused || codeInput.length === 0)) {
        e.preventDefault();
        steerLane(1);
      } else if (!isInputFocused && (e.key === 'a' || e.key === 'A')) {
        steerLane(-1);
      } else if (!isInputFocused && (e.key === 'd' || e.key === 'D')) {
        steerLane(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, codeInput.length, steerLane]);

  // 60fps Canvas Render & Simulation Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(640, Math.floor(rect.width));
      const targetH = Math.max(360, Math.floor(rect.height));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const sim = simRef.current;

      if (gameState === 'playing') {
        // Decay nitro back toward cruising speed
        if (sim.nitroTimer > 0) {
          sim.nitroTimer = Math.max(0, sim.nitroTimer - dt);
        } else {
          const cruise = 148;
          sim.speed += (cruise - sim.speed) * Math.min(1, dt * 1.4);
        }

        if (sim.shakeTimer > 0) sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);
        sim.visualLane += (sim.lane - sim.visualLane) * Math.min(1, dt * 14);

        const metersPerSec = sim.speed * 0.24;
        sim.distance += metersPerSec * dt;
        sim.roadOffset = (sim.roadOffset + metersPerSec * dt * 0.08) % 1;
        sim.score += metersPerSec * dt * 0.45;
        sim.timeLeft = Math.max(0, sim.timeLeft - dt);

        // Spawn rival traffic
        sim.spawnCooldown -= dt;
        if (sim.spawnCooldown <= 0) {
          const lane = Math.floor(Math.random() * 3);
          const color = RIVAL_COLORS[sim.nextRivalId % RIVAL_COLORS.length];
          sim.rivals.push({
            id: sim.nextRivalId++,
            lane,
            z: 0.02,
            speed: 0.16 + Math.random() * 0.12,
            color,
            passed: false,
          });
          sim.spawnCooldown = Math.max(0.75, 1.55 - sim.speed / 350);
        }

        // Update rival cars
        const speedFactor = sim.speed / 150;
        for (const r of sim.rivals) {
          r.z += (0.26 * speedFactor - r.speed * 0.4) * dt;
          if (!r.passed && r.z > 0.84) {
            r.passed = true;
            sim.overtakes += 1;
            sim.score += 45;
          }
          // Collision window near player car (z in [0.74, 0.87])
          if (r.z >= 0.74 && r.z <= 0.87 && Math.abs(r.lane - sim.visualLane) < 0.45) {
            r.z = 1.25; // push past
            if (sim.nitroTimer > 0) {
              // Nitro shield blasts rival aside!
              sim.overtakes += 1;
              sim.score += 80;
              spawnParticles(canvas.width * 0.5, canvas.height * 0.75, 14, '#F59E0B');
            } else {
              sim.speed = Math.max(90, sim.speed - 55);
              sim.streak = 0;
              sim.shakeTimer = 0.35;
              playCrash();
              spawnParticles(canvas.width * 0.5, canvas.height * 0.78, 16, '#F43F5E');
            }
          }
        }
        sim.rivals = sim.rivals.filter((r) => r.z < 1.18);

        // Ambient exhaust sparks
        if (sim.nitroTimer > 0 && Math.random() < 0.75) {
          const px = canvas.width * 0.5 + (sim.visualLane - 1) * (canvas.width * 0.17);
          spawnParticles(px, canvas.height * 0.86, 2, '#22D3EE');
        }

        // Check finish / timeout
        if (sim.distance >= RACE_DISTANCE_M) {
          const timeBonus = Math.round(sim.timeLeft * 25);
          sim.score += timeBonus;
          const finalScore = Math.round(sim.score);
          setScore(finalScore);
          setDistanceM(RACE_DISTANCE_M);
          setOvertakes(sim.overtakes);
          onScoreUpdate(finalScore);
          playVictory();
          setGameState('victory');
        } else if (sim.timeLeft <= 0) {
          const finalScore = Math.round(sim.score);
          setScore(finalScore);
          onScoreUpdate(finalScore);
          playCrash();
          setGameState('gameover');
        }

        sim.hudSyncAccum += dt;
        if (sim.hudSyncAccum >= 0.1) {
          sim.hudSyncAccum = 0;
          setScore(Math.round(sim.score));
          setSpeedKmh(Math.round(sim.speed));
          setDistanceM(Math.min(RACE_DISTANCE_M, Math.round(sim.distance)));
          setTimeLeft(Math.ceil(sim.timeLeft));
          setOvertakes(sim.overtakes);
          setStreak(sim.streak);
        }
      } else if (gameState === 'title') {
        // Live animated attract background
        sim.roadOffset = (sim.roadOffset + dt * 0.85) % 1;
      }

      // Update pooled particles
      for (const p of sim.particles) {
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      // ===== DRAW SCENE =====
      const W = canvas.width;
      const H = canvas.height;
      const horizonY = H * 0.37;

      ctx.save();
      if (sim.shakeTimer > 0) {
        const mag = sim.shakeTimer * 18;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      // Sky gradient (vivid synth-obsidian night)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#050817');
      skyGrad.addColorStop(0.55, '#131036');
      skyGrad.addColorStop(1, '#261447');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, horizonY + 4);

      // Glowing horizon sun/orb
      const sunGrad = ctx.createRadialGradient(W * 0.5, horizonY, 8, W * 0.5, horizonY, W * 0.24);
      sunGrad.addColorStop(0, 'rgba(34, 211, 238, 0.55)');
      sunGrad.addColorStop(0.4, 'rgba(168, 85, 247, 0.25)');
      sunGrad.addColorStop(1, 'rgba(6, 9, 24, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, W, horizonY + 40);

      // Distant skyline silhouettes
      ctx.fillStyle = '#0B1026';
      const towers = [0.06, 0.13, 0.21, 0.31, 0.69, 0.78, 0.86, 0.93];
      towers.forEach((tx, idx) => {
        const bw = W * (0.045 + (idx % 3) * 0.015);
        const bh = 28 + ((idx * 23) % 58);
        ctx.fillRect(W * tx - bw / 2, horizonY - bh, bw, bh + 2);
      });

      // Ground plane
      const groundGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      groundGrad.addColorStop(0, '#0B1024');
      groundGrad.addColorStop(1, '#050814');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      // Perspective Highway Trapezoid
      const topHalfW = W * 0.095;
      const botHalfW = W * 0.44;
      const cx = W * 0.5;

      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, horizonY);
      ctx.lineTo(cx + topHalfW, horizonY);
      ctx.lineTo(cx + botHalfW, H);
      ctx.lineTo(cx - botHalfW, H);
      ctx.closePath();
      const roadGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      roadGrad.addColorStop(0, '#101836');
      roadGrad.addColorStop(1, '#0C1226');
      ctx.fillStyle = roadGrad;
      ctx.fill();

      // Glowing neon road borders
      ctx.strokeStyle = sim.nitroTimer > 0 ? '#22D3EE' : '#8B5CF6';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, horizonY);
      ctx.lineTo(cx - botHalfW, H);
      ctx.moveTo(cx + topHalfW, horizonY);
      ctx.lineTo(cx + botHalfW, H);
      ctx.stroke();

      // Animated horizon road bands & lane dividers
      const stripes = 14;
      for (let i = 0; i < stripes; i++) {
        const t = ((i / stripes) + sim.roadOffset) % 1;
        const p = t * t; // perspective curve
        const y = horizonY + p * (H - horizonY);
        const nextT = Math.min(1, t + 0.045);
        const p2 = nextT * nextT;
        const y2 = horizonY + p2 * (H - horizonY);
        const half1 = topHalfW + p * (botHalfW - topHalfW);
        const half2 = topHalfW + p2 * (botHalfW - topHalfW);

        // Two lane divider lines (splitting 3 lanes)
        ctx.strokeStyle = `rgba(34, 211, 238, ${0.15 + p * 0.65})`;
        ctx.lineWidth = Math.max(1, p * 4);
        for (const frac of [-1 / 3, 1 / 3]) {
          ctx.beginPath();
          ctx.moveTo(cx + half1 * frac, y);
          ctx.lineTo(cx + half2 * frac, y2);
          ctx.stroke();
        }

        // Roadside neon pylons
        const pylonH = 6 + p * 44;
        const pylonW = 2 + p * 5;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(34,211,238,0.65)' : 'rgba(244,63,94,0.55)';
        ctx.fillRect(cx - half1 - pylonW * 3, y - pylonH, pylonW, pylonH);
        ctx.fillRect(cx + half1 + pylonW * 2, y - pylonH, pylonW, pylonH);
      }

      // Draw Rival Cars sorted back-to-front
      const sortedRivals = [...sim.rivals].sort((a, b) => a.z - b.z);
      for (const r of sortedRivals) {
        const p = r.z * r.z;
        const y = horizonY + p * (H - horizonY);
        const halfW = topHalfW + p * (botHalfW - topHalfW);
        const laneOffset = (r.lane - 1) * (halfW * 0.64);
        const rx = cx + laneOffset;
        const carW = 14 + p * 74;
        const carH = 8 + p * 42;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(rx - carW * 0.56, y - carH * 0.15, carW * 1.12, carH * 0.25);

        // Body
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.roundRect(rx - carW / 2, y - carH, carW, carH * 0.82, Math.max(3, carW * 0.12));
        ctx.fill();

        // Rear windshield
        ctx.fillStyle = '#090D1F';
        ctx.fillRect(rx - carW * 0.34, y - carH * 0.88, carW * 0.68, carH * 0.34);

        // Taillights
        ctx.fillStyle = '#FFF1F2';
        ctx.fillRect(rx - carW * 0.42, y - carH * 0.42, carW * 0.2, carH * 0.14);
        ctx.fillRect(rx + carW * 0.22, y - carH * 0.42, carW * 0.2, carH * 0.14);
      }

      // Draw Player Car
      const playerY = H * 0.84;
      const playerHalfRoad = topHalfW + 0.84 * (botHalfW - topHalfW);
      const px = cx + (sim.visualLane - 1) * (playerHalfRoad * 0.58);
      const pCarW = Math.min(108, W * 0.115);
      const pCarH = pCarW * 0.56;

      // Nitro underglow
      const glowRadius = sim.nitroTimer > 0 ? pCarW * 0.95 : pCarW * 0.62;
      const glow = ctx.createRadialGradient(px, playerY, 4, px, playerY, glowRadius);
      glow.addColorStop(
        0,
        sim.nitroTimer > 0 ? 'rgba(34, 211, 238, 0.7)' : 'rgba(56, 189, 248, 0.35)'
      );
      glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, playerY, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Nitro twin flame cones
      if (sim.nitroTimer > 0) {
        const flameLen = 22 + Math.random() * 24;
        ctx.fillStyle = '#22D3EE';
        ctx.beginPath();
        ctx.moveTo(px - pCarW * 0.24, playerY + 2);
        ctx.lineTo(px - pCarW * 0.12, playerY + 2);
        ctx.lineTo(px - pCarW * 0.18, playerY + flameLen);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(px + pCarW * 0.12, playerY + 2);
        ctx.lineTo(px + pCarW * 0.24, playerY + 2);
        ctx.lineTo(px + pCarW * 0.18, playerY + flameLen);
        ctx.fill();
      }

      // Player chassis
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(px - pCarW / 2, playerY - pCarH, pCarW, pCarH * 0.95, 10);
      ctx.fill();

      // Cyan aerodynamic stripe & spoiler
      ctx.fillStyle = '#06B6D4';
      ctx.fillRect(px - pCarW * 0.1, playerY - pCarH, pCarW * 0.2, pCarH * 0.92);
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(px - pCarW * 0.34, playerY - pCarH * 0.82, pCarW * 0.68, pCarH * 0.36, 5);
      ctx.fill();
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(px - pCarW * 0.52, playerY - pCarH * 0.42, pCarW * 1.04, 6);

      // Taillight bar
      ctx.fillStyle = sim.nitroTimer > 0 ? '#67E8F9' : '#FB7185';
      ctx.fillRect(px - pCarW * 0.42, playerY - pCarH * 0.22, pCarW * 0.84, 5);

      // Speed lines during nitro
      if (sim.nitroTimer > 0) {
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.32)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const sx = ((i * 173 + now * 0.2) % W);
          const sy = horizonY + ((i * 89 + now * 0.65) % (H - horizonY));
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + (sx - cx) * 0.12, sy + 28);
          ctx.stroke();
        }
      }

      // Render pooled particles
      for (const p of sim.particles) {
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [gameState, onScoreUpdate, spawnParticles]);

  const progressPct = Math.min(100, Math.round((distanceM / RACE_DISTANCE_M) * 100));

  return (
    <div className="space-y-4">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0E152B] px-3 py-1.5 text-sm font-medium text-slate-200 hover:border-cyan-400/50 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            All Games
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">Turbo Code Racer</h1>
            <p className="text-xs text-slate-400">
              Write 1 line of {language === 'cpp' ? 'C++' : 'JavaScript'} ({tier}) code to fire Nitro Boost
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              setSoundMuted(next);
            }}
            aria-label={muted ? 'Unmute game sound' : 'Mute game sound'}
            className="rounded-lg border border-slate-700/80 bg-[#0E152B] p-2 text-slate-300 hover:text-white transition"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          {gameState === 'playing' && (
            <button
              type="button"
              onClick={() => setGameState('paused')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0E152B] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white transition"
            >
              <Pause className="h-3.5 w-3.5" />
              Pause
            </button>
          )}
        </div>
      </div>

      {/* Main Racing Viewport */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/25 bg-[#050817] shadow-2xl">
        {/* Live Canvas */}
        <canvas
          ref={canvasRef}
          className="block h-[420px] w-full sm:h-[460px]"
          aria-label="Turbo Code Racer racing canvas"
        />

        {/* Minimal Floating HUD (no backdrop-blur over live canvas) */}
        {gameState === 'playing' && (
          <div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-4 rounded-xl border border-cyan-500/30 bg-[#060918]/90 px-4 py-2 text-xs tabular-nums">
              <div>
                <span className="text-slate-400">SPEED </span>
                <span className="font-mono text-sm font-bold text-cyan-300">{speedKmh} km/h</span>
              </div>
              <div className="h-3.5 w-px bg-slate-700" />
              <div>
                <span className="text-slate-400">DIST </span>
                <span className="font-mono text-sm font-bold text-white">
                  {distanceM}/{RACE_DISTANCE_M}m
                </span>
              </div>
              <div className="h-3.5 w-px bg-slate-700" />
              <div>
                <span className="text-slate-400">TIME </span>
                <span
                  className={`font-mono text-sm font-bold ${
                    timeLeft <= 12 ? 'text-rose-400' : 'text-amber-300'
                  }`}
                >
                  {timeLeft}s
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-violet-500/30 bg-[#060918]/90 px-4 py-2 text-xs tabular-nums">
              <div className="flex items-center gap-1 text-orange-400 font-bold">
                <Flame className="h-3.5 w-3.5" />
                {streak}x
              </div>
              <div className="h-3.5 w-px bg-slate-700" />
              <div>
                <span className="text-slate-400">SCORE </span>
                <span className="font-mono text-sm font-bold text-emerald-300">{score}</span>
              </div>
            </div>
          </div>
        )}

        {/* Race Progress Bar */}
        {gameState === 'playing' && (
          <div className="pointer-events-none absolute inset-x-4 top-[62px]">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/90">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400 transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* TITLE OVERLAY */}
        {gameState === 'title' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050817]/82 p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400">
              Beginner · Fundamentals · OOP Racing
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Turbo Code Racer
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-300">
              Write a single line of C++ or JavaScript code to ignite Nitro Boost, overtake rivals,
              and cross the 2,800m finish line before time runs out.
            </p>

            {/* Language & Tier Selectors */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex rounded-xl border border-slate-700/80 bg-[#0E152B] p-1 text-xs font-semibold">
                {(['cpp', 'javascript'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`rounded-lg px-3.5 py-1.5 transition ${
                      language === lang
                        ? 'bg-cyan-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {lang === 'cpp' ? 'C++' : 'JavaScript'}
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-xl border border-slate-700/80 bg-[#0E152B] p-1 text-xs font-semibold">
                {(['beginner', 'fundamentals', 'oop'] as GameTier[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTier(t)}
                    className={`rounded-lg px-3 py-1.5 capitalize transition ${
                      tier === t
                        ? 'bg-violet-500 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {t === 'oop' ? 'OOP' : t}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-start="true"
              onClick={startRace}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-7 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 hover:brightness-110 transition"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Race
            </button>

            <p className="mt-4 text-xs text-slate-400">
              Best Score: <span className="font-mono font-semibold text-white">{bestScore}</span> ·
              Steer with Left/Right or buttons · Type 1 line + Enter to Boost
            </p>
          </div>
        )}

        {/* PAUSED OVERLAY */}
        {gameState === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050817]/88 p-6 text-center">
            <h2 className="text-2xl font-bold text-white">Race Paused</h2>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGameState('playing')}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-300 transition"
              >
                <Play className="h-4 w-4 fill-current" />
                Resume
              </button>
              <button
                type="button"
                onClick={startRace}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0E152B] px-5 py-2.5 text-sm font-semibold text-slate-200 hover:text-white transition"
              >
                <RotateCcw className="h-4 w-4" />
                Restart
              </button>
            </div>
          </div>
        )}

        {/* VICTORY / GAMEOVER OVERLAY */}
        {(gameState === 'victory' || gameState === 'gameover') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#050817]/90 p-6 text-center">
            <div
              className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest ${
                gameState === 'victory' ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              <Flag className="h-4 w-4" />
              {gameState === 'victory' ? 'Checkered Flag — Race Complete!' : 'Time Expired'}
            </div>
            <h2 className="mt-2 text-3xl font-extrabold text-white tabular-nums">
              {score} pts
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Distance {distanceM}m · Rivals Overtaken {overtakes} · Best{' '}
              {Math.max(bestScore, score)} pts
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={startRace}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition"
              >
                <RotateCcw className="h-4 w-4" />
                Race Again
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-xl border border-slate-700 bg-[#0E152B] px-5 py-2.5 text-sm font-semibold text-slate-200 hover:text-white transition"
              >
                Back to Games
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 1-Line Code Nitro Console */}
      <div className="rounded-2xl border border-slate-800 bg-[#0E152B] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <Zap className="h-3.5 w-3.5" />
              Nitro Code Challenge · {language === 'cpp' ? 'C++' : 'JavaScript'} ·{' '}
              {tier === 'oop' ? 'OOP' : tier}
            </div>
            <p className="mt-1 text-base font-semibold text-white">{activeChallenge.prompt}</p>
          </div>

          {/* Lane Steer Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => steerLane(-1)}
              disabled={gameState !== 'playing'}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#060918] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 disabled:opacity-40 transition"
            >
              <ChevronLeft className="h-4 w-4" />
              Lane Left
            </button>
            <button
              type="button"
              onClick={() => steerLane(1)}
              disabled={gameState !== 'playing'}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#060918] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 disabled:opacity-40 transition"
            >
              Lane Right
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <form
          className="mt-3 flex flex-col gap-2.5 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            submitCode(codeInput);
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            disabled={gameState !== 'playing'}
            placeholder={`Type 1 line: ${activeChallenge.placeholder}`}
            spellCheck={false}
            autoComplete="off"
            className="flex-1 rounded-xl border border-slate-700 bg-[#060918] px-4 py-2.5 font-mono text-sm text-cyan-200 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={gameState !== 'playing'}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 disabled:opacity-40 transition"
          >
            <Zap className="h-4 w-4" />
            Fire Nitro
          </button>
        </form>

        {/* Quick-Code Selection Chips (Pick the valid line of code) */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Or pick the valid line:</span>
          {displayChips.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={gameState !== 'playing'}
              onClick={() => submitCode(chip)}
              className="rounded-lg border border-slate-700/80 bg-[#060918] px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 disabled:opacity-40 transition"
            >
              {chip}
            </button>
          ))}
        </div>

        {feedback && (
          <p
            className={`mt-2.5 text-xs font-medium ${
              feedback.ok ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>
    </div>
  );
};
