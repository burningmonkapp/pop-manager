// Tiny WebAudio kit: no sample files. Started on the first user gesture.
let ctx: AudioContext | null = null;
export function unlock() { if (!ctx) try { ctx = new AudioContext(); } catch { /* no audio */ } else if (ctx.state === 'suspended') ctx.resume(); }
function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', vol = 0.08) {
  if (!ctx) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  coin() { tone(1320, 0, 0.08, 'square', 0.03); tone(1760, 0.06, 0.12, 'square', 0.03); },
  tannoy() { tone(659, 0, 0.35, 'triangle'); tone(523, 0.3, 0.45, 'triangle'); },
  phone() { for (let i = 0; i < 4; i++) { tone(880, i * 0.12, 0.08, 'square', 0.04); tone(1100, i * 0.12 + 0.06, 0.06, 'square', 0.04); } },
  build() { tone(220, 0, 0.1, 'sawtooth', 0.05); tone(330, 0.08, 0.12, 'sawtooth', 0.04); },
  bad() { tone(200, 0, 0.3, 'sawtooth', 0.05); tone(150, 0.2, 0.4, 'sawtooth', 0.05); },
  cheer() { for (let i = 0; i < 12; i++) tone(400 + Math.random() * 900, Math.random() * 0.6, 0.15, 'triangle', 0.02); },
  click() { tone(900, 0, 0.03, 'square', 0.02); },
};
