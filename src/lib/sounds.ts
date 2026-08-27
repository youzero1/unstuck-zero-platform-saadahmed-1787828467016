// SUMMON Sound Effects, Web Audio API synthesized sounds
// No external files needed, works offline, instant playback

const audioCtx = () => {
  if (!(window as any).__summonAudio) {
    (window as any).__summonAudio = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return (window as any).__summonAudio as AudioContext;
};

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.15, ramp?: number) {
  try {
    const ctx = audioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (ramp) osc.frequency.linearRampToValueAtTime(ramp, ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch {}
}

// 🚀 Submit prompt, quick ascending "whoosh" (like sending a message)
export function playSubmitSound() {
  playTone(300, 0.08, 'sine', 0.12, 800);
  setTimeout(() => playTone(500, 0.06, 'sine', 0.1, 1200), 50);
  setTimeout(() => playTone(800, 0.1, 'sine', 0.08, 1400), 90);
}

// Plan received, soft "blip" while Summon is thinking.
export function playPlanSound() {
  playTone(600, 0.1, 'sine', 0.08);
  setTimeout(() => playTone(800, 0.12, 'sine', 0.06), 80);
}

// ✅ Build complete, satisfying "achievement unlocked" chime
export function playCompleteSound() {
  playTone(523, 0.15, 'sine', 0.12); // C5
  setTimeout(() => playTone(659, 0.15, 'sine', 0.12), 120); // E5
  setTimeout(() => playTone(784, 0.15, 'sine', 0.12), 240); // G5
  setTimeout(() => playTone(1047, 0.25, 'sine', 0.15), 360); // C6 (held longer)
}

// ❌ Error, low descending tone
export function playErrorSound() {
  playTone(400, 0.15, 'square', 0.06, 200);
}

// 💬 Choice bubble tap, quick click
export function playClickSound() {
  playTone(1000, 0.04, 'sine', 0.08);
}

// 🟧 Summon a dev, dramatic rising tone
export function playSummonSound() {
  playTone(200, 0.3, 'sawtooth', 0.06, 600);
  setTimeout(() => playTone(400, 0.2, 'sine', 0.1, 900), 200);
  setTimeout(() => playTone(800, 0.3, 'sine', 0.12, 1200), 350);
}

// 🔔 Incoming request, attention-grabbing double chime
export function playIncomingRequestSound() {
  playTone(880, 0.12, 'sine', 0.15);        // A5
  setTimeout(() => playTone(1100, 0.12, 'sine', 0.15), 100); // ~C#6
  setTimeout(() => playTone(880, 0.12, 'sine', 0.12), 300);  // A5 again
  setTimeout(() => playTone(1320, 0.2, 'sine', 0.15), 400);  // E6
}
