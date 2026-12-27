// Phần tính toán của tiếng nói, không đụng tới trình duyệt nên test được bằng node.
// Tiếng đi qua MQTT: 16 kHz một kênh, nén ADPCM 4 bit, mỗi gói 100 ms và tự giải nén được nên mất gói này không hỏng gói sau.
export const RATE = 16000, FRAME = 1600, PACK = 100;

/* ---------- Nén ADPCM (IMA) ---------- */
const STEPS = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], MOVE = [-1, -1, -1, -1, 2, 4, 6, 8];
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const turn = (code: number, pre: number, i: number): [number, number] => { const s = STEPS[i]; let d = s >> 3; if (code & 4) d += s; if (code & 2) d += s >> 1; if (code & 1) d += s >> 2; return [clamp(code & 8 ? pre - d : pre + d, -32768, 32767), clamp(i + MOVE[code & 7], 0, 88)]; };
/** Số thứ tự (4 byte), mẫu đầu (2), bậc (1), rồi mỗi byte hai mẫu. */
export class Packer {
  private i = 20;
  pack(seq: number, x: Float32Array): Uint8Array {
    const o = new Uint8Array(7 + (x.length >> 1)), d = new DataView(o.buffer), at = (k: number) => Math.round(clamp(x[k], -1, 1) * 32767); let pre = at(0); d.setUint32(0, seq); d.setInt16(4, pre); o[6] = this.i;
    for (let k = 0; k < x.length; k++) { const s = STEPS[this.i], diff = at(k) - pre; let n = Math.abs(diff), c = diff < 0 ? 8 : 0; if (n >= s) { c |= 4; n -= s; } if (n >= s >> 1) { c |= 2; n -= s >> 1; } if (n >= s >> 2) c |= 1; [pre, this.i] = turn(c, pre, this.i); o[7 + (k >> 1)] |= k & 1 ? c << 4 : c; } return o;
  }
}
/** Bit cao của byte bậc đánh dấu gói mở đầu một câu nói. */
export const START = 128;
export function unpackVoice(b: Uint8Array): { seq: number; x: Float32Array; start: boolean } | null {
  if (b.length !== 7 + FRAME / 2 || (b[6] & 127) > 88) return null; const d = new DataView(b.buffer, b.byteOffset, b.length), x = new Float32Array(FRAME); let pre = d.getInt16(4), i = b[6] & 127; for (let k = 0; k < FRAME; k++) { [pre, i] = turn(k & 1 ? b[7 + (k >> 1)] >> 4 : b[7 + (k >> 1)] & 15, pre, i); x[k] = pre / 32768; } return { seq: d.getUint32(0), x, start: b[6] >= START };
}

/* ---------- Đổi tần số lấy mẫu ---------- */
/** Từ tần số của máy về 16 kHz bằng trung bình theo diện tích, nối liền giữa các đoạn. */
export class Down {
  private step: number; private sum = 0; private w = 0; constructor(rate: number) { this.step = rate / RATE; }
  push(x: Float32Array): Float32Array { const out: number[] = []; for (const v of x) { let left = 1; while (this.w + left >= this.step) { const u = this.step - this.w; out.push((this.sum + v * u) / this.step); left -= u; this.sum = this.w = 0; } this.sum += v * left; this.w += left; } return Float32Array.from(out); }
}
/** Từ 16 kHz lên tần số của loa. last: mẫu cuối của gói trước, để chỗ nối không kêu lách tách. */
export function up(x: Float32Array, rate: number, last: number): Float32Array { const n = Math.round(x.length * rate / RATE), o = new Float32Array(n), k = x.length / n; for (let i = 0; i < n; i++) { const p = (i + 1) * k - 1, j = Math.floor(p), a = j < 0 ? last : x[j], b = x[Math.min(x.length - 1, j + 1)]; o[i] = a + (b - a) * (p - j); } return o; }
export const rms = (x: Float32Array) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / Math.max(1, x.length)); };

/* ---------- Đệm bên nghe ---------- */
/** Xếp giờ phát cho từng gói. Mạng giật thì tự chờ lâu hơn, êm thì tự rút lại. Mọi thời gian tính bằng ms. */
export class Jitter {
  wait = 160; got = 0; lost = 0; late = 0; private s0 = -1; private t0 = 0; private top = -1; private end = 0; private calm = -1; private seen = new Set<number>();
  /** Trả về giờ phát, null là bỏ (trùng hoặc tới quá trễ). fresh: bắt đầu một câu nói mới. */
  push(seq: number, now: number, start = false): { at: number; fresh: boolean } | null {
    if (this.seen.has(seq)) return null; if (this.top >= 0 && seq < this.top - 600) { this.seen.clear(); this.top = this.s0 = -1; } // máy kia tải lại trang nên đếm lại từ đầu
    this.seen.add(seq); if (this.seen.size > 400) for (const k of this.seen) { if (this.seen.size <= 200) break; this.seen.delete(k); }
    this.got++; if (this.top >= 0 && seq > this.top + 1 && !start && now < this.end + 800) this.lost += seq - this.top - 1; else if (seq < this.top && this.lost) this.lost--; const pause = this.s0 < 0 || (start || now > this.end + 250) && seq > this.top; this.top = Math.max(this.top, seq);
    if (pause) { this.s0 = seq; this.t0 = Math.max(this.end, now + this.wait); this.end = this.t0 + PACK; return { at: this.t0, fresh: true }; }
    let at = this.t0 + (seq - this.s0) * PACK; if (at < now + 5) { this.late++; this.calm = now; const by = now + 5 - at; const was = this.wait; this.wait = clamp(this.wait + Math.max(40, by), 100, 700); if (seq < this.top) { this.t0 += this.wait - was; this.end += this.wait - was; return null; } /* gói lạc tới sau: các gói kế tiếp phát chậm lại một chút */ this.s0 = seq; this.t0 = at = now + this.wait; this.end = at + PACK; return { at, fresh: true }; }
    if (this.calm < 0) this.calm = now; if (now - this.calm > 20000 && this.wait > 120) { this.wait -= 20; this.calm = now; } this.end = Math.max(this.end, at + PACK); return { at, fresh: false };
  }
  get loss() { const n = this.got + this.lost; return n ? (this.lost + this.late) / n : 0; }
}

/* ---------- Cổng mic: chống vọng ---------- */
export type Mode = 'loa' | 'tai' | 'giu'; export const MODES: Mode[] = ['loa', 'tai', 'giu'];
const TAIL = 450;
/** Loa ngoài: bạn kia đang nói thì khép mic, trừ khi mình nói to hơn hẳn phần tiếng dội. leak là tỉ lệ tiếng loa lọt vào mic, tự học lúc mic khép. */
export class Gate {
  open = false; leak = .3; private heard = -1e9; private top: [number, number][] = []; private since = 0; private hist: number[] = []; private n = 0;
  /** mic, far: độ to 0 đến 1. strict: bên kia báo vẫn nghe vọng nên khép hẳn. */
  push(mic: number, far: number, now: number, mode: Mode, held: boolean, strict = false): boolean {
    if (mode === 'giu') return this.open = held; if (mode === 'tai') return this.open = true;
    if (far > .008) this.heard = now; this.top.push([now, far]); while (this.top[0][0] < now - TAIL) this.top.shift(); if (now - this.heard > TAIL) { this.since = 0; return this.open = true; }
    const max = Math.max(...this.top.map(x => x[1])), loud = !strict && mic > Math.max(.025, 2.4 * this.leak * max); if (loud) this.since ||= now; else this.since = 0;
    // tiếng dội có mặt gần như mọi lúc bạn kia nói, còn giọng mình thì không: lấy mức mà 3/4 số mẫu trong 8 giây gần nhất nằm dưới
    if (max > .02) { this.hist.push(Math.min(.5, mic / max)); if (this.hist.length > 400) this.hist.shift(); if (this.hist.length >= 25 && ++this.n % 10 === 0) this.leak = Math.max(.02, [...this.hist].sort((a, b) => a - b)[Math.floor(this.hist.length * .75)]); }
    return this.open = loud && now - this.since >= (this.open ? 0 : 80);
  }
}
/** Chỉ gửi qua MQTT khi có tiếng người. floor là tiếng ồn nền, tự học. */
export class Speech { private floor = .004; private until = 0; push(mic: number, now: number) { const on = mic > Math.max(.006, this.floor * 2.5); this.floor += (mic - this.floor) * (mic < this.floor ? .1 : .002); this.floor = Math.min(this.floor, .03); if (on) this.until = now + 450; return now < this.until; } }
/** Tiếng mình gửi đi có dội về không: so hình dáng độ to đã gửi với độ to nhận được, lệch nhau 100 đến 1500 ms. Mỗi ô 50 ms, xét 5 giây gần nhất. */
export class Echo {
  private a: number[] = []; private b: number[] = [];
  push(sent: number, far: number) { this.a.push(sent); this.b.push(far); if (this.a.length > 130) { this.a.shift(); this.b.shift(); } }
  /** 0 đến 1; trên 0,8 là gần như chắc chắn vọng. */
  score() { const n = 100, T = this.a.length; if (T < 130) return 0; let best = 0; for (let lag = 2; lag <= 30; lag++) { const x = this.a.slice(T - n - lag, T - lag), y = this.b.slice(T - n), mx = x.reduce((s, v) => s + v, 0) / n, my = y.reduce((s, v) => s + v, 0) / n; if (mx < .004 || my < .0015) continue; let xy = 0, xx = 0, yy = 0; for (let i = 0; i < n; i++) { const p = x[i] - mx, q = y[i] - my; xy += p * q; xx += p * p; yy += q * q; } if (xx && yy) best = Math.max(best, xy / Math.sqrt(xx * yy)); } return best; }
  clear() { this.a = []; this.b = []; }
}

/** Đổi giờ máy sang giờ của bộ âm thanh. Bộ âm thanh bị ngắt (có cuộc gọi, máy khựng) thì hai đồng hồ lệch nhau: lệch quá 150 ms là neo lại, nếu không tiếng sẽ trễ mãi hoặc bị bỏ hết. */
export class Clock { private d: number | null = null;
  /** at: giờ máy cần phát, now: giờ máy, cur: giờ bộ âm thanh (giây). */
  place(at: number, now: number, cur: number, fresh = false) { const d = cur - now / 1000; if (this.d === null || fresh || Math.abs(d - this.d) > .15) this.d = d; return this.d + at / 1000; } }
