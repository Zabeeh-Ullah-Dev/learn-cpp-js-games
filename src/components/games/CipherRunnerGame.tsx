import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GameTier, Language } from '../../types';
import {
  computeRunnerScoreGain,
  getChallengesFor,
  validateOneLineCode,
  type OneLineChallenge,
} from '../../games/codingGameChallenges';
import {
  isSoundMuted,
  playCrash,
  playNitro,
  playTick,
  setSoundMuted,
} from '../../utils/sound';

interface CipherRunnerGameProps {
  bestScore: number;
  onScoreUpdate: (score: number) => void;
  onExit: () => void;
  autoStart?: boolean;
}

type GameState = 'title' | 'playing' | 'paused' | 'gameover';
type HazardKind = 'chasm' | 'arch' | 'gate';

interface TempleHazard {
  id: number;
  kind: HazardKind;
  z: number; // 0 (horizon) -> 1.05 (past runner)
  cleared: boolean;
  hit: boolean;
}

interface RelicCoin {
  id: number;
  lane: number;
  z: number;
  collected: boolean;
}

interface DustParticle {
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

function hazardActionLabel(kind: HazardKind): string {
  if (kind === 'chasm') return 'JUMP CHASM';
  if (kind === 'arch') return 'SLIDE ARCH';
  return 'DASH RUNE GATE';
}

function shuffleOptions(chips: string[], seed: number): string[] {
  const arr = [...chips];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 29 + i * 13) % (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const CipherRunnerGame: React.FC<CipherRunnerGameProps> = ({
  bestScore,
  onScoreUpdate,
  onExit,
  autoStart = false,
}) => {
  const [gameState, setGameState] = useState<GameState>('title');
  const [language, setLanguage] = useState<Language>('javascript');
  const [tier, setTier] = useState<GameTier>('beginner');
  const [muted, setMuted] = useState(isSoundMuted());

  const [score, setScore] = useState(0);
  const [distanceM, setDistanceM] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [relics, setRelics] = useState(0);
  const [activeHazardKind, setActiveHazardKind] = useState<HazardKind>('chasm');

  const [challengeIdx, setChallengeIdx] = useState(0);
  const [codeInput, setCodeInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const challenges = getChallengesFor(language, tier);
  const activeChallenge: OneLineChallenge =
    challenges[challengeIdx % challenges.length] ?? getChallengesFor('javascript', 'beginner')[0];
  const displayChips = shuffleOptions(activeChallenge.quickChips, challengeIdx + 7);

  const simRef = useRef({
    lane: 1,
    visualLane: 1,
    runPhase: 0,
    bridgeOffset: 0,
    speed: 0.25, // z units/sec for temple hazards
    distance: 0,
    score: 0,
    lives: 3,
    streak: 0,
    relics: 0,
    actionAnim: 'run' as 'run' | 'jump' | 'slide' | 'dash',
    actionTimer: 0,
    shakeTimer: 0,
    nextId: 1,
    hazard: { id: 1, kind: 'chasm' as HazardKind, z: 0.14, cleared: false, hit: false } as TempleHazard,
    coins: [] as RelicCoin[],
    coinCooldown: 0.7,
    particles: Array.from({ length: 64 }, (): DustParticle => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      color: '#F59E0B',
      size: 3,
    })),
    hudAccum: 0,
  });

  useEffect(() => {
    document.body.dataset.state = gameState;
    return () => {
      delete document.body.dataset.state;
    };
  }, [gameState]);

  const spawnBurst = useCallback((x: number, y: number, count: number, color: string) => {
    const pool = simRef.current.particles;
    let n = 0;
    for (let i = 0; i < pool.length && n < count; i++) {
      if (!pool[i].active) {
        pool[i].active = true;
        pool[i].x = x + (Math.random() - 0.5) * 32;
        pool[i].y = y + (Math.random() - 0.5) * 16;
        pool[i].vx = (Math.random() - 0.5) * 180;
        pool[i].vy = -60 - Math.random() * 140;
        pool[i].life = 0.4 + Math.random() * 0.35;
        pool[i].maxLife = pool[i].life;
        pool[i].color = color;
        pool[i].size = 2.5 + Math.random() * 3.5;
        n++;
      }
    }
  }, []);

  const pickNextHazardKind = (idx: number): HazardKind => {
    const kinds: HazardKind[] = ['chasm', 'arch', 'gate'];
    return kinds[idx % kinds.length];
  };

  const startRun = useCallback(() => {
    const firstKind: HazardKind = 'chasm';
    simRef.current = {
      ...simRef.current,
      lane: 1,
      visualLane: 1,
      runPhase: 0,
      bridgeOffset: 0,
      speed: 0.145,
      distance: 0,
      score: 0,
      lives: 3,
      streak: 0,
      relics: 0,
      actionAnim: 'run',
      actionTimer: 0,
      shakeTimer: 0,
      nextId: 2,
      hazard: { id: 1, kind: firstKind, z: 0.08, cleared: false, hit: false },
      coins: [
        { id: 101, lane: 0, z: 0.32, collected: false },
        { id: 102, lane: 2, z: 0.56, collected: false },
      ],
      coinCooldown: 0.9,
      hudAccum: 0,
    };
    setScore(0);
    setDistanceM(0);
    setLives(3);
    setStreak(0);
    setRelics(0);
    setActiveHazardKind(firstKind);
    setChallengeIdx(0);
    setCodeInput('');
    setFeedback(null);
    setGameState('playing');
    playTick();
    setTimeout(() => inputRef.current?.focus(), 40);
  }, []);

  useEffect(() => {
    if (autoStart) startRun();
  }, [autoStart, startRun]);

  const moveLane = useCallback(
    (delta: -1 | 1) => {
      if (gameState !== 'playing') return;
      simRef.current.lane = Math.max(0, Math.min(2, simRef.current.lane + delta));
      playTick();
    },
    [gameState]
  );

  const submitCode = useCallback(
    (rawCode: string) => {
      if (gameState !== 'playing') return;
      const valid = validateOneLineCode(rawCode, activeChallenge);
      const sim = simRef.current;

      if (valid) {
        sim.streak += 1;
        const kind = sim.hazard.kind;
        sim.hazard.cleared = true;
        sim.actionAnim = kind === 'chasm' ? 'jump' : kind === 'arch' ? 'slide' : 'dash';
        sim.actionTimer = 0.85;
        const pts = computeRunnerScoreGain(sim.streak, true);
        sim.score += pts;
        sim.speed = Math.min(0.24, sim.speed + 0.004);
        setScore(Math.round(sim.score));
        setStreak(sim.streak);
        setFeedback({
          ok: true,
          text: `${hazardActionLabel(kind)} CLEARED +${pts} pts · ${activeChallenge.conceptNote}`,
        });
        setCodeInput('');
        setChallengeIdx((i) => i + 1);
        playNitro();
        const canvas = canvasRef.current;
        if (canvas) {
          spawnBurst(canvas.width * 0.5, canvas.height * 0.76, 18, '#F59E0B');
          spawnBurst(canvas.width * 0.5, canvas.height * 0.76, 10, '#22D3EE');
        }
      } else {
        sim.streak = 0;
        sim.shakeTimer = 0.25;
        setStreak(0);
        setFeedback({
          ok: false,
          text: `Rune rejected! Try: ${activeChallenge.exampleAnswer}`,
        });
        playCrash();
      }
      inputRef.current?.focus();
    },
    [activeChallenge, gameState, spawnBurst]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (gameState === 'playing') setGameState('paused');
        else if (gameState === 'paused') setGameState('playing');
        return;
      }
      if (gameState !== 'playing') return;
      const focused = document.activeElement === inputRef.current;
      if (e.key === 'ArrowLeft' && (!focused || codeInput.length === 0)) {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowRight' && (!focused || codeInput.length === 0)) {
        e.preventDefault();
        moveLane(1);
      } else if (!focused && (e.key === 'a' || e.key === 'A')) {
        moveLane(-1);
      } else if (!focused && (e.key === 'd' || e.key === 'D')) {
        moveLane(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, codeInput.length, moveLane]);

  // 60fps Temple Bridge Renderer & Simulation
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(frame);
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
        rafId = requestAnimationFrame(frame);
        return;
      }

      const sim = simRef.current;

      if (gameState === 'playing') {
        sim.runPhase += dt * 11;
        sim.bridgeOffset = (sim.bridgeOffset + dt * sim.speed * 4.5) % 1;
        sim.visualLane += (sim.lane - sim.visualLane) * Math.min(1, dt * 14);
        sim.distance += dt * (sim.speed * 130);
        sim.score += dt * 14;
        if (sim.shakeTimer > 0) sim.shakeTimer = Math.max(0, sim.shakeTimer - dt);
        if (sim.actionTimer > 0) {
          sim.actionTimer = Math.max(0, sim.actionTimer - dt);
          if (sim.actionTimer === 0) sim.actionAnim = 'run';
        }

        // Advance active temple hazard
        const hz = sim.hazard;
        hz.z += sim.speed * dt;
        if (hz.z >= 0.8 && !hz.cleared && !hz.hit) {
          hz.hit = true;
          sim.lives -= 1;
          sim.streak = 0;
          sim.shakeTimer = 0.4;
          setLives(sim.lives);
          setStreak(0);
          playCrash();
          spawnBurst(canvas.width * 0.5, canvas.height * 0.78, 16, '#F43F5E');

          if (sim.lives <= 0) {
            const finalScore = Math.round(sim.score);
            setScore(finalScore);
            onScoreUpdate(finalScore);
            setGameState('gameover');
          }
        }
        if (hz.z >= 1.08) {
          const nextKind = pickNextHazardKind(sim.nextId);
          sim.hazard = {
            id: sim.nextId++,
            kind: nextKind,
            z: 0.04,
            cleared: false,
            hit: false,
          };
          setActiveHazardKind(nextKind);
          if (hz.hit) {
            setChallengeIdx((i) => i + 1);
            setCodeInput('');
          }
        }

        // Spawn & collect golden temple relics
        sim.coinCooldown -= dt;
        if (sim.coinCooldown <= 0) {
          sim.coins.push({
            id: sim.nextId++,
            lane: Math.floor(Math.random() * 3),
            z: 0.05,
            collected: false,
          });
          sim.coinCooldown = 1.15;
        }
        for (const c of sim.coins) {
          c.z += sim.speed * 1.45 * dt;
          if (!c.collected && c.z >= 0.76 && c.z <= 0.88 && Math.abs(c.lane - sim.visualLane) < 0.48) {
            c.collected = true;
            sim.relics += 1;
            sim.score += 50;
            playTick();
            spawnBurst(canvas.width * 0.5, canvas.height * 0.78, 8, '#FBBF24');
          }
        }
        sim.coins = sim.coins.filter((c) => !c.collected && c.z < 1.1);

        sim.hudAccum += dt;
        if (sim.hudAccum >= 0.1) {
          sim.hudAccum = 0;
          setScore(Math.round(sim.score));
          setDistanceM(Math.round(sim.distance));
          setRelics(sim.relics);
          setStreak(sim.streak);
        }
      } else if (gameState === 'title') {
        sim.runPhase += dt * 7;
        sim.bridgeOffset = (sim.bridgeOffset + dt * 0.65) % 1;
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
        p.vy += 320 * dt;
      }

      // ===== DRAW TEMPLE RUN SCENE =====
      const W = canvas.width;
      const H = canvas.height;
      const horizonY = H * 0.36;
      const cx = W * 0.5;
      const topHalfW = W * 0.095;
      const botHalfW = W * 0.42;

      ctx.save();
      if (sim.shakeTimer > 0) {
        const mag = sim.shakeTimer * 18;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      // Ancient Twilight Sky (Deep Indigo -> Golden Amber Horizon)
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#070B1E');
      sky.addColorStop(0.55, '#191339');
      sky.addColorStop(1, '#582C2E');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, horizonY + 4);

      // Golden Temple Sun
      const sun = ctx.createRadialGradient(cx, horizonY, 6, cx, horizonY, W * 0.25);
      sun.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
      sun.addColorStop(0.42, 'rgba(245, 158, 11, 0.25)');
      sun.addColorStop(1, 'rgba(7, 11, 30, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, horizonY + 40);

      // Distant Pyramid & Temple Ruin Silhouettes
      ctx.fillStyle = '#0F1329';
      ctx.beginPath();
      ctx.moveTo(W * 0.12, horizonY);
      ctx.lineTo(W * 0.24, horizonY - 68);
      ctx.lineTo(W * 0.36, horizonY);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(W * 0.65, horizonY);
      ctx.lineTo(W * 0.79, horizonY - 82);
      ctx.lineTo(W * 0.92, horizonY);
      ctx.fill();

      // Canyon Abyss Below Bridge
      const abyss = ctx.createLinearGradient(0, horizonY, 0, H);
      abyss.addColorStop(0, '#120F26');
      abyss.addColorStop(1, '#050712');
      ctx.fillStyle = abyss;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      // Stone Temple Causeway
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, horizonY);
      ctx.lineTo(cx + topHalfW, horizonY);
      ctx.lineTo(cx + botHalfW, H);
      ctx.lineTo(cx - botHalfW, H);
      ctx.closePath();
      const stoneGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      stoneGrad.addColorStop(0, '#27293D');
      stoneGrad.addColorStop(1, '#15192B');
      ctx.fillStyle = stoneGrad;
      ctx.fill();

      // Golden edge rails
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, horizonY);
      ctx.lineTo(cx - botHalfW, H);
      ctx.moveTo(cx + topHalfW, horizonY);
      ctx.lineTo(cx + botHalfW, H);
      ctx.stroke();

      // Flagstone horizontal seams & glowing torch pillars
      const rows = 12;
      for (let i = 0; i < rows; i++) {
        const t = ((i / rows) + sim.bridgeOffset) % 1;
        const p = t * t;
        const y = horizonY + p * (H - horizonY);
        const half = topHalfW + p * (botHalfW - topHalfW);

        ctx.strokeStyle = `rgba(251, 191, 36, ${0.12 + p * 0.25})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - half, y);
        ctx.lineTo(cx + half, y);
        ctx.stroke();

        // Stone pillars flanking bridge with turquoise flame brazier
        if (i % 2 === 0) {
          const pw = 5 + p * 16;
          const ph = 18 + p * 92;
          ctx.fillStyle = '#1E243B';
          ctx.fillRect(cx - half - pw * 1.4, y - ph, pw, ph);
          ctx.fillRect(cx + half + pw * 0.4, y - ph, pw, ph);
          ctx.fillStyle = '#22D3EE';
          ctx.beginPath();
          ctx.arc(cx - half - pw * 0.9, y - ph - 3, 2 + p * 5, 0, Math.PI * 2);
          ctx.arc(cx + half + pw * 0.9, y - ph - 3, 2 + p * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Golden Relic Coins
      for (const c of sim.coins) {
        const p = c.z * c.z;
        const y = horizonY + p * (H - horizonY);
        const half = topHalfW + p * (botHalfW - topHalfW);
        const rx = cx + (c.lane - 1) * (half * 0.6);
        const r = 4 + p * 13;
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(rx, y - r * 1.6, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(rx - r * 0.25, y - r * 1.85, r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Approaching Temple Hazard across the bridge
      const hz = sim.hazard;
      if (hz.z > 0.03 && hz.z < 1.05) {
        const p = hz.z * hz.z;
        const y = horizonY + p * (H - horizonY);
        const half = topHalfW + p * (botHalfW - topHalfW);
        const alpha = hz.cleared ? 0.28 : 0.95;

        ctx.save();
        ctx.globalAlpha = alpha;
        if (hz.kind === 'chasm') {
          // Glowing magma/abyss chasm across bridge
          const gapH = 8 + p * 36;
          ctx.fillStyle = '#090714';
          ctx.fillRect(cx - half, y - gapH * 0.5, half * 2, gapH);
          ctx.strokeStyle = hz.cleared ? '#10B981' : '#FB923C';
          ctx.lineWidth = 3;
          ctx.strokeRect(cx - half, y - gapH * 0.5, half * 2, gapH);
        } else if (hz.kind === 'arch') {
          // Low stone lintel requiring SLIDE
          const beamH = 12 + p * 34;
          const clearance = 10 + p * 26;
          ctx.fillStyle = '#334155';
          ctx.fillRect(cx - half * 1.05, y - clearance - beamH, half * 2.1, beamH);
          ctx.fillStyle = hz.cleared ? '#10B981' : '#F59E0B';
          ctx.fillRect(cx - half * 1.05, y - clearance - 4, half * 2.1, 4);
        } else {
          // Sealed cyan-violet energy rune gate requiring DASH
          const gateH = 24 + p * 86;
          ctx.fillStyle = hz.cleared ? 'rgba(16,185,129,0.22)' : 'rgba(168,85,247,0.45)';
          ctx.fillRect(cx - half, y - gateH, half * 2, gateH);
          ctx.strokeStyle = hz.cleared ? '#10B981' : '#22D3EE';
          ctx.lineWidth = 3;
          ctx.strokeRect(cx - half, y - gateH, half * 2, gateH);
        }

        // Crisp action callout label above obstacle
        if (!hz.cleared && hz.z > 0.12) {
          const label = hazardActionLabel(hz.kind);
          ctx.font = `700 ${Math.round(11 + p * 5)}px ui-monospace, SFMono-Regular, monospace`;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(label, cx, y - (24 + p * 74));
        }
        ctx.restore();
      }

      // Draw Runner Explorer Character
      const runnerBaseY = H * 0.85;
      const runnerRoadHalf = topHalfW + 0.85 * (botHalfW - topHalfW);
      const rx = cx + (sim.visualLane - 1) * (runnerRoadHalf * 0.58);
      const jumpLift =
        sim.actionAnim === 'jump'
          ? Math.sin((sim.actionTimer / 0.85) * Math.PI) * 76
          : 0;
      const isSlide = sim.actionAnim === 'slide';
      const isDash = sim.actionAnim === 'dash';
      const ry = runnerBaseY - jumpLift;
      const bob = Math.sin(sim.runPhase) * 3.5;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(rx, runnerBaseY + 6, 22 - jumpLift * 0.1, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dash aura
      if (isDash) {
        const aura = ctx.createRadialGradient(rx, ry - 26, 6, rx, ry - 26, 56);
        aura.addColorStop(0, 'rgba(34, 211, 238, 0.72)');
        aura.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(rx, ry - 26, 56, 0, Math.PI * 2);
        ctx.fill();
      }

      // Torso & Cloak
      const torsoH = isSlide ? 18 : 34;
      const torsoY = ry - (isSlide ? 16 : 38) + bob;
      ctx.fillStyle = '#0EA5E9';
      ctx.beginPath();
      ctx.roundRect(rx - 13, torsoY, 26, torsoH, 7);
      ctx.fill();

      // Golden scarf/trim
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(rx - 11, torsoY + 4, 22, 5);

      // Head / Visor Helmet
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(rx, torsoY - 10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22D3EE';
      ctx.fillRect(rx - 7, torsoY - 12, 14, 4);

      // Animated Legs
      if (!isSlide) {
        const legSwing = Math.sin(sim.runPhase) * 7;
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rx - 5, torsoY + torsoH);
        ctx.lineTo(rx - 7, ry + legSwing);
        ctx.moveTo(rx + 5, torsoY + torsoH);
        ctx.lineTo(rx + 7, ry - legSwing);
        ctx.stroke();
      }

      // Pooled dust / golden spark particles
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

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [gameState, onScoreUpdate, spawnBurst]);

  return (
    <div className="space-y-4">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0E152B] px-3 py-1.5 text-sm font-medium text-slate-200 hover:border-amber-400/50 hover:text-white transition"
          >
            <ArrowLeft className="h-4 w-4" />
            All Games
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">Cipher Runner</h1>
            <p className="text-xs text-slate-400">
              Temple Run coding adventure · Write 1 line of{' '}
              {language === 'cpp' ? 'C++' : 'JavaScript'} ({tier}) to survive obstacles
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

      {/* Temple Runner Canvas Viewport */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-[#070B1E] shadow-2xl">
        <canvas
          ref={canvasRef}
          className="block h-[420px] w-full sm:h-[460px]"
          aria-label="Cipher Runner temple run canvas"
        />

        {/* Minimal Floating HUD (no backdrop-blur over live canvas) */}
        {gameState === 'playing' && (
          <div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3.5 rounded-xl border border-amber-500/30 bg-[#070B1E]/90 px-4 py-2 text-xs tabular-nums">
              <div className="flex items-center gap-1" aria-label={`Lives remaining: ${lives}`}>
                {[0, 1, 2].map((idx) => (
                  <Heart
                    key={idx}
                    className={`h-4 w-4 ${
                      idx < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>
              <div className="h-3.5 w-px bg-slate-700" />
              <div>
                <span className="text-slate-400">DIST </span>
                <span className="font-mono text-sm font-bold text-white">{distanceM}m</span>
              </div>
              <div className="h-3.5 w-px bg-slate-700" />
              <div className="flex items-center gap-1 text-amber-300 font-bold">
                <Sparkles className="h-3.5 w-3.5" />
                {relics}
              </div>
            </div>

            <div className="flex items-center gap-3.5 rounded-xl border border-cyan-500/30 bg-[#070B1E]/90 px-4 py-2 text-xs tabular-nums">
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

        {/* TITLE OVERLAY */}
        {gameState === 'title' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B1E]/84 p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
              Temple Run · Beginner · Fundamentals · OOP
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Cipher Runner
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-300">
              Sprint across the illuminated temple bridge. Write 1 line of code to Jump chasms,
              Slide under stone arches, and Dash through rune gates while collecting relics.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <div className="inline-flex rounded-xl border border-slate-700/80 bg-[#0E152B] p-1 text-xs font-semibold">
                {(['cpp', 'javascript'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`rounded-lg px-3.5 py-1.5 transition ${
                      language === lang
                        ? 'bg-amber-400 text-slate-950'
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
                        ? 'bg-cyan-400 text-slate-950'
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
              onClick={startRun}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-7 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 hover:brightness-110 transition"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Temple Run
            </button>

            <p className="mt-4 text-xs text-slate-400">
              Best Score: <span className="font-mono font-semibold text-white">{bestScore}</span> ·
              Left/Right to grab relics · 1-line code clears every obstacle
            </p>
          </div>
        )}

        {/* PAUSED OVERLAY */}
        {gameState === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B1E]/88 p-6 text-center">
            <h2 className="text-2xl font-bold text-white">Run Paused</h2>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGameState('playing')}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 transition"
              >
                <Play className="h-4 w-4 fill-current" />
                Resume
              </button>
              <button
                type="button"
                onClick={startRun}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0E152B] px-5 py-2.5 text-sm font-semibold text-slate-200 hover:text-white transition"
              >
                <RotateCcw className="h-4 w-4" />
                Restart
              </button>
            </div>
          </div>
        )}

        {/* GAME OVER OVERLAY */}
        {gameState === 'gameover' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070B1E]/90 p-6 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-rose-400">
              Temple Run Ended
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-white tabular-nums">{score} pts</h2>
            <p className="mt-2 text-sm text-slate-300">
              Distance {distanceM}m · Relics {relics} · Best {Math.max(bestScore, score)} pts
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={startRun}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition"
              >
                <RotateCcw className="h-4 w-4" />
                Run Again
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

      {/* 1-Line Temple Rune Console */}
      <div className="rounded-2xl border border-slate-800 bg-[#0E152B] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Shield className="h-3.5 w-3.5" />
              Approaching Obstacle: {hazardActionLabel(activeHazardKind)} ·{' '}
              {language === 'cpp' ? 'C++' : 'JavaScript'} · {tier === 'oop' ? 'OOP' : tier}
            </div>
            <p className="mt-1 text-base font-semibold text-white">{activeChallenge.prompt}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => moveLane(-1)}
              disabled={gameState !== 'playing'}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#060918] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/50 disabled:opacity-40 transition"
            >
              <ChevronLeft className="h-4 w-4" />
              Left
            </button>
            <button
              type="button"
              onClick={() => moveLane(1)}
              disabled={gameState !== 'playing'}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#060918] px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/50 disabled:opacity-40 transition"
            >
              Right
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
            placeholder={`Type 1 line to clear: ${activeChallenge.placeholder}`}
            spellCheck={false}
            autoComplete="off"
            className="flex-1 rounded-xl border border-slate-700 bg-[#060918] px-4 py-2.5 font-mono text-sm text-amber-200 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={gameState !== 'playing'}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 disabled:opacity-40 transition"
          >
            Execute Move
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Or choose the valid line:</span>
          {displayChips.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={gameState !== 'playing'}
              onClick={() => submitCode(chip)}
              className="rounded-lg border border-slate-700/80 bg-[#060918] px-3 py-1.5 font-mono text-xs text-slate-200 hover:border-amber-400/60 hover:text-amber-200 disabled:opacity-40 transition"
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
