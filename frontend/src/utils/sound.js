const SOUND_STORAGE_KEY = 'codeverse-sound-muted';

let audioCtx = null;
let muted = true;

try {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (saved === 'false') {
      muted = false;
    }
  }
} catch {
  muted = true;
}

function getCtx() {
  if (muted || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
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

export function setSoundMuted(nextMuted) {
  muted = Boolean(nextMuted);
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(muted));
    }
  } catch {
    // Ignore storage errors
  }
}

export function isSoundMuted() {
  return muted;
}

export function toggleSoundMuted() {
  setSoundMuted(!muted);
  return muted;
}

function playTone(freq, durationSec, type = 'sine', gainPeak = 0.08, endFreq) {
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
  swap: () => playTone(280, 0.06, 'triangle', 0.045, 410),
  visit: () => playTone(460, 0.055, 'sine', 0.035, 540),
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

export function playTick() {
  soundFx.move();
}
export function playSwapCue() {
  soundFx.swap();
}
export function playVisitCue() {
  soundFx.visit();
}
export function playNitro() {
  playTone(440, 0.14, 'sawtooth', 0.06, 980);
  setTimeout(() => playTone(740, 0.16, 'triangle', 0.07, 1320), 55);
}
export function playCrash() {
  soundFx.hit();
}
export function playVictory() {
  soundFx.victory();
}
