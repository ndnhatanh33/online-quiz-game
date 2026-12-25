// Âm thanh tổng hợp bằng Web Audio, không dùng file nào.
let ctx: AudioContext | null = null; export const snd = { on: true };
/** Trong lúc xếp nhạc thì nốt đi vào kênh nhạc nền, còn lại đi thẳng ra loa. */
let out: AudioNode | null = null;
function tone(f: number, at: number, len: number, type: OscillatorType = 'triangle', vol = .16, to = f) { if (!ctx) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out ?? ctx.destination); o.start(t); o.stop(t + len + .02); }
const S = {
  tap: () => tone(520, 0, .08, 'sine', .1), lock: () => { tone(196, 0, .3, 'triangle', .2); tone(392, .07, .3); }, drum: () => { for (let i = 0; i < 9; i++) tone(95 + i * 4, i * .075, .09, 'triangle', .1 + i * .012); },
  yes: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .35)), no: () => { tone(247, 0, .3, 'sawtooth', .06, 220); tone(185, .2, .5, 'sawtooth', .06, 130); },
  next: () => { tone(330, 0, .15); tone(494, .1, .25); }, nudge: () => { tone(880, 0, .12, 'square', .05); tone(880, .18, .12, 'square', .05); }, msg: () => tone(740, 0, .12, 'sine', .1, 980),
  win: () => [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => tone(f, i * .13, .4)),
};
export function play(k: keyof typeof S) { if (snd.on && ctx) { if (ctx.state !== 'running') void ctx.resume(); S[k](); } }
/** Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên. */
addEventListener('pointerdown', () => { try { ctx ??= new AudioContext(); if (ctx.state !== 'running') void ctx.resume(); music(); } catch { /* máy không có âm thanh */ } }, true);

/* ---------- Nhạc nền ----------
   Giai điệu tự soạn, ngũ cung Rê, nhịp 2/4 vui: tiếng gảy kiểu đàn tranh, trầm, trống con, phách và chũm choẹ. Mỗi ký tự là một móc đơn: số là bậc trong SCALE, dấu chấm là nghỉ. */
const SCALE = [294, 330, 370, 440, 494, 587, 659, 740, 880, 988], STEP = 60 / 118 / 2,
  A1 = '3556' + '765.' + '6543' + '4.5.', A2 = '3556' + '787.' + '6764' + '5...', B1 = '8.76' + '7.5.' + '6.54' + '3.45', B2 = '8.98' + '765.' + '4564' + '5...',
  TUNE = A1 + A2 + A1 + A2 + B1 + B2 + A1 + A2, BASS = { [A1]: [147, 147, 123, 110], [A2]: [147, 147, 110, 147], [B1]: [147, 123, 110, 110], [B2]: [147, 147, 110, 147] };
let bus: GainNode | null = null, hiss: AudioBuffer | null = null, step = 0, next = 0, timer = 0;
function noise(at: number, len: number, vol: number) { if (!ctx || !out) return; if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; f.type = 'highpass'; f.frequency.value = 6500; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len); }
/** Xếp một móc đơn vào giờ at (giây, tính từ bây giờ). */
function beat(i: number, at: number) {
  const n = i % TUNE.length, c = TUNE[n], bar = Math.floor(n / 4) % 4, part = TUNE.slice(n - n % 16, n - n % 16 + 16);
  if (c !== '.') { const f = SCALE[+c], long = TUNE[n + 1] === '.'; tone(f * 1.02, at, long ? .75 : .38, 'triangle', .2, f); tone(f * 2, at, .16, 'sine', .06); if (i % 256 >= 128) tone(f / 2, at + .015, .3, 'triangle', .07); if (long) tone(f, at + STEP, .2, 'triangle', .06); }
  if (n % 2 === 0) { const r = BASS[part][bar]; tone(n % 4 ? r * 1.5 : r, at, .32, 'triangle', .17); }
  if (n % 4 === 0) tone(150, at, .2, 'sine', .26, 62); if (n % 16 === 14 || n % 16 === 15) tone(190, at, .13, 'sine', .18, 95); if (n % 4 === 2) tone(1750, at, .035, 'square', .03); if (n % 4 !== 0) noise(at, .035, .03); if (n % 32 === 0) noise(at, .7, .07);
}
/** Nhạc trên tàu: chậm, trầm, có tiếng tích tắc như đồng hồ đang chạy. */
function hum(i: number, at: number) { const n = i % 64, root = [73, 73, 87, 65][n >> 4]; if (n % 16 === 0) { tone(root, at, 4.6, 'triangle', .2); tone(root * 1.5, at + .1, 4.2, 'sine', .1); } if (n % 2 === 0) tone(n % 4 ? 1200 : 1500, at, .03, 'square', .014); const m = [0, , , 7, , , 10, , 12, , , 10, , 7, , ][n % 16]; if (m !== undefined && (n >> 4) % 2 === 0 || n % 16 === 8) tone(root * 4 * 2 ** ((m ?? 3) / 12), at, 1.1, 'sine', .07); if (n % 32 === 28) tone(root * 8, at, 1.6, 'sine', .04, root * 6); }
export const bgm = { on: true, /** trong trận thì nhỏ lại */ low: false, /** đang trên tàu thì chơi bài khác */ ship: false, /** có người bật mic thì nhường tiếng */ duck: false };
/** Bật, tắt hoặc chỉnh nhỏ nhạc nền theo bgm; gọi lại bao nhiêu lần cũng được. */
export function music() {
  if (!ctx) return; if (!bus) { bus = ctx.createGain(); bus.gain.value = 0; bus.connect(ctx.destination); } bus.gain.setTargetAtTime(bgm.on ? (bgm.low ? .22 : .4) * (bgm.duck ? .3 : 1) : 0, ctx.currentTime, .25);
  if (!bgm.on) { clearInterval(timer); timer = 0; return; } if (timer) return; step = 0; next = ctx.currentTime + .1;
  timer = window.setInterval(() => { if (!ctx || !bus || ctx.state !== 'running') return; if (next < ctx.currentTime) next = ctx.currentTime + .05; out = bus; while (next < ctx.currentTime + .5) { if (bgm.ship) hum(step++, next - ctx.currentTime); else beat(step++, next - ctx.currentTime); next += bgm.ship ? .32 : STEP; } out = null; }, 120);
}
/** Tạo sẵn một vòng nhạc để nghe thử hoặc đo độ to, không phát ra loa. */
export async function sample(sec: number) { const o = new OfflineAudioContext(1, Math.ceil(sec * 44100), 44100), was = ctx, h = hiss; ctx = o as unknown as AudioContext; hiss = null; const g = o.createGain(); g.gain.value = .4; g.connect(o.destination); out = g; for (let i = 0; i * STEP < sec; i++) beat(i, i * STEP); out = null; ctx = was; hiss = h; return (await o.startRendering()).getChannelData(0); }
// thoát ra ứng dụng khác hoặc khoá máy thì nhạc dừng, quay lại thì chơi tiếp
document.addEventListener('visibilitychange', () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()); });
