// Tiny WebAudio synth – no audio files needed
let ctx: AudioContext | null = null;
let muted = localStorage.getItem('svivon-muted') === '1';

const ac = () => {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};

const tone = (freq: number, start: number, dur: number, type: OscillatorType = 'sine', vol = 0.15, slideTo?: number) => {
  const a = ac();
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
};

const vibrate = (pattern: number | number[]) => {
  if (!muted && 'vibrate' in navigator) navigator.vibrate(pattern);
};

export const sound = {
  isMuted: () => muted,
  setMuted(m: boolean) {
    muted = m;
    localStorage.setItem('svivon-muted', m ? '1' : '0');
  },
  spin() {
    if (muted) return;
    // Decelerating ticks, like a dreidel winding down
    let t = 0;
    for (let i = 0; i < 26; i++) {
      tone(900 + Math.random() * 200, t, 0.03, 'square', 0.04);
      t += 0.04 + i * i * 0.0011;
    }
    vibrate(20);
  },
  turn() {
    if (muted) return;
    tone(587, 0, 0.12, 'triangle', 0.09);
    tone(880, 0.1, 0.22, 'triangle', 0.09);
  },
  steal() {
    if (muted) return;
    tone(140, 0.4, 0.3, 'sine', 0.3, 45); // impact
    tone(90, 0.42, 0.25, 'square', 0.05, 40);
    tone(300, 0.62, 0.55, 'triangle', 0.07, 1400); // whoosh as the coin flies
    tone(1319, 1.42, 0.1, 'square', 0.06); // clink
    tone(1760, 1.5, 0.3, 'square', 0.06);
    [1047, 1319, 1568].forEach((f, i) => tone(f, 1.6 + i * 0.06, 0.15, 'triangle', 0.06));
    setTimeout(() => vibrate([60, 40, 30]), 400);
    setTimeout(() => vibrate(25), 1420);
  },
  click() {
    if (!muted) tone(660, 0, 0.06, 'triangle', 0.08);
  },
  step() {
    if (muted) return;
    tone(220, 0, 0.12, 'sine', 0.2, 140);
    vibrate(15);
  },
  coin() {
    if (muted) return;
    tone(988, 0, 0.08, 'square', 0.06);
    tone(1319, 0.08, 0.25, 'square', 0.06);
    vibrate([10, 40, 10]);
  },
  bonus() {
    if (muted) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.18, 'triangle', 0.1));
    vibrate([15, 30, 15, 30, 15]);
  },
  fail() {
    if (muted) return;
    tone(300, 0, 0.18, 'sawtooth', 0.05, 200);
    tone(200, 0.18, 0.3, 'sawtooth', 0.05, 120);
    vibrate(80);
  },
  win() {
    if (muted) return;
    const notes = [523, 659, 784, 1047, 784, 1047, 1319];
    notes.forEach((f, i) => tone(f, i * 0.13, 0.35, 'triangle', 0.12));
    vibrate([40, 60, 40, 60, 120]);
  },
};
