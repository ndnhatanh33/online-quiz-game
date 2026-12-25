// Âm thanh tổng hợp bằng Web Audio, không dùng file nào.
let ctx: AudioContext | null = null; export const snd = { on: true };
function tone(f: number, at: number, len: number, type: OscillatorType = 'triangle', vol = .16, to = f) { if (!ctx) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02); }
const S = {
  tap: () => tone(520, 0, .08, 'sine', .1), lock: () => { tone(196, 0, .3, 'triangle', .2); tone(392, .07, .3); }, drum: () => { for (let i = 0; i < 9; i++) tone(95 + i * 4, i * .075, .09, 'triangle', .1 + i * .012); },
  yes: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .35)), no: () => { tone(247, 0, .3, 'sawtooth', .06, 220); tone(185, .2, .5, 'sawtooth', .06, 130); },
  next: () => { tone(330, 0, .15); tone(494, .1, .25); }, nudge: () => { tone(880, 0, .12, 'square', .05); tone(880, .18, .12, 'square', .05); }, msg: () => tone(740, 0, .12, 'sine', .1, 980),
  win: () => [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => tone(f, i * .13, .4)),
};
export function play(k: keyof typeof S) { if (snd.on && ctx) { if (ctx.state === 'suspended') void ctx.resume(); S[k](); } }
/** Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên. */
addEventListener('pointerdown', () => { try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); } catch { /* máy không có âm thanh */ } }, true);
