// Tiny WebAudio plucks and splashes - no audio files, no network.
let ctx = null;
export function ensureAudio() {
  if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.06, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), now + dur);
  g.gain.setValueAtTime(gain, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(ctx.destination); o.start(now); o.stop(now + dur);
}
export const sfx = {
  cast: () => tone(520, 0.28, 'sine', 0.05, -320),
  plip: () => tone(240, 0.16, 'sine', 0.07, -120),
  bite: () => { tone(880, 0.12, 'triangle', 0.09); setTimeout(() => tone(1174, 0.16, 'triangle', 0.09), 90); },
  reel: () => tone(140, 0.07, 'square', 0.02, 30),
  catch: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.08), i * 110)),
  snap: () => tone(1200, 0.2, 'sawtooth', 0.05, -1000),
  buy: () => { tone(988, 0.14, 'triangle', 0.07); setTimeout(() => tone(1318, 0.2, 'triangle', 0.07), 100); },
};
