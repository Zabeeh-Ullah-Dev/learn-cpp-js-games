let audioCtx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

export function setSoundMuted(nextMuted: boolean): void {
  muted = nextMuted;
}

export function isSoundMuted(): boolean {
  return muted;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  endFreq?: number
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const jitter = 1 + (Math.random() - 0.5) * 0.06;
  osc.frequency.setValueAtTime(freq * jitter, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export const soundFx = {
  move: () => playTone(320, 0.08, 'triangle', 0.06, 420),
  pickup: () => {
    playTone(587, 0.09, 'sine', 0.08, 880);
    setTimeout(() => playTone(880, 0.12, 'sine', 0.07, 1175), 65);
  },
  laser: () => playTone(760, 0.14, 'sawtooth', 0.06, 220),
  hit: () => playTone(165, 0.18, 'square', 0.07, 75),
  error: () => playTone(210, 0.16, 'sawtooth', 0.06, 130),
  match: () => {
    playTone(523.25, 0.09, 'sine', 0.07);
    setTimeout(() => playTone(659.25, 0.11, 'sine', 0.07), 70);
  },
  victory: () => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.18, 'triangle', 0.08), idx * 95);
    });
  },
};

export function playTick(): void {
  soundFx.move();
}

export function playNitro(): void {
  playTone(440, 0.14, 'sawtooth', 0.06, 980);
  setTimeout(() => playTone(740, 0.16, 'triangle', 0.07, 1320), 55);
}

export function playCrash(): void {
  soundFx.hit();
}

export function playVictory(): void {
  soundFx.victory();
}

