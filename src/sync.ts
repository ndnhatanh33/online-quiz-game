// Gộp trạng thái của mọi người trong phòng. Mỗi máy chỉ sửa và phát trạng thái CỦA MÌNH; gói nào rơi thì gói sau bù.
// Dữ liệu từ máy khác là dữ liệu không tin được: chỉ nhận đúng kiểu, cắt đúng độ dài.
import { GAP, LAST, LIMIT, NUDGES, build, hash, newPlay, view, MAX, OWN_MAX, COUNTS, TOPICS, type Item, type Match, type Play, type Q, type Seat, type View } from './rules.ts';
import type { RoomLike } from './p2p.ts';

export interface Cfg { /** chỉ số chủ đề */ t: number[]; c: number }
export type Ev = [id: number, kind: 'e' | 'n', val: string];
export interface State { u: string; n: string; z: number; /** bản số mấy, chỉ tăng */ t: number; /** giờ vào phòng */ jo: number; /** người tạo phòng */ h: boolean; /** trận đã đóng gần nhất */ x: number; cfg: Cfg; /** số câu import */ xn: number; own: Q[]; dr: string[]; /** trận đang biết */ mat: number; mid: string; p: Play; ch: [number, string][]; ev: Ev[] }
export interface Line { u: string; n: string; id: number; s: string }
export interface Store { get(k: string): unknown; set(k: string, v: unknown): void }
export const ZOO = 12, AWAY = 30000, /** máy khác chỉ tuyên hết giờ thay sau chừng này, để người đó tự tuyên trước */ GRACE = 4000, EMO = ['😂', '😱', '🔥', '👏', '😭', '❤️', '😎', '👋'];

/* ---------- Kiểm tra dữ liệu ---------- */
type Any = Record<string, any>; const obj = (v: unknown): Any | null => v && typeof v === 'object' && !Array.isArray(v) ? v as Any : null, arr = (v: unknown): any[] => Array.isArray(v) ? v : [];
export const text = (v: unknown, n: number) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200c\u200e-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const num = (v: unknown, a = 0, b = 9e15) => typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a, int = (v: unknown, a: number, b: number) => Math.floor(num(v, a, b)), idOf = (v: unknown) => typeof v === 'string' && /^[\w-]{1,24}$/.test(v) ? v : '';
export function okQ(v: unknown): Q | null {
  const o = obj(v); if (!o) return null; const q = text(o.q, 240), a = text(o.a, 90), w = arr(o.w).slice(0, 3).map(x => text(x, 90)); if (!q || !a || w.length < 3 || w.some(x => !x) || new Set([a, ...w].map(x => x.toLowerCase())).size < 4) return null;
  return { id: idOf(o.id) || qid(q), t: text(o.t, 24) || 'Khác', l: int(o.l, 1, 3) as Q['l'], q, a, w: w as Q['w'], e: text(o.e, 300) };
}
export const qid = (q: string) => Math.floor(hash(q) * 4294967296).toString(36) + Math.floor(hash(q + '#') * 46656).toString(36);
export function okMatch(v: unknown): Match | null {
  const o = obj(v); if (!o || !idOf(o.id)) return null; const ps: Seat[] = arr(o.ps).slice(0, MAX).map(p => ({ u: idOf(p?.u), n: text(p?.n, 14) || 'Người chơi', z: int(p?.z, 0, ZOO - 1) })).filter(p => p.u), items: Item[] = [];
  for (const x of arr(o.items).slice(0, 40)) { const q = okQ(x); if (!q) return null; const by = idOf(x.by); items.push(by ? { ...q, by } : q); }
  const base = int(o.base, 0, items.length); if (ps.length < 2 || new Set(ps.map(p => p.u)).size < ps.length || !base) return null; return { id: o.id, at: num(o.at), ps, base, items, dares: arr(o.dares).slice(0, 40).map(d => text(d, 90)).filter(Boolean) };
}
function okPlay(v: unknown): Play {
  const o = obj(v), p = newPlay(); if (!o) return p; for (const [k, x] of Object.entries(obj(o.a) ?? {}).slice(0, 40)) { const i = Number(k); if (Number.isInteger(i) && i >= 0 && i < 40 && Number.isInteger(x) && x >= 0 && x < 4) p.a[i] = x; }
  p.r = int(o.r, 0, 40); p.sk = arr(o.sk).slice(0, 400).filter(s => Array.isArray(s) && Number.isInteger(s[0]) && idOf(s[1]) && (s[2] === 0 || s[2] === 1 || s[2] === 2)).map(s => [s[0], s[1], s[2]]); p.n = [int(arr(o.n)[0], -1, 40), int(arr(o.n)[1], 0, NUDGES)]; p.f = int(o.f, -1, 40); p.d = int(o.d, -1, 40); p.sp = int(o.sp, 0, 2); return p;
}
export const okCfg = (v: unknown): Cfg => { const o = obj(v); return { t: [...new Set(arr(o?.t).filter(i => Number.isInteger(i) && i >= 0 && i < TOPICS.length))], c: COUNTS.includes(o?.c) ? o!.c : COUNTS[0] }; };
export function okState(v: unknown): State | null {
  const o = obj(v), u = idOf(o?.u); if (!o || !u) return null;
  return { u, n: text(o.n, 14) || 'Người chơi', z: int(o.z, 0, ZOO - 1), t: num(o.t), jo: num(o.jo), h: o.h === true, x: num(o.x), cfg: okCfg(o.cfg), xn: int(o.xn, 0, 500), own: arr(o.own).slice(0, OWN_MAX).map(okQ).filter(q => !!q), dr: arr(o.dr).slice(0, 12).map(d => text(d, 90)).filter(Boolean), mat: num(o.mat), mid: idOf(o.mid), p: okPlay(o.p),
    ch: arr(o.ch).slice(-12).filter(c => Array.isArray(c) && Number.isFinite(c[0])).map(c => [c[0], text(c[1], 140)] as [number, string]).filter(c => c[1]), ev: arr(o.ev).slice(-6).filter(e => Array.isArray(e) && Number.isFinite(e[0]) && (e[1] === 'n' || e[1] === 'e' && EMO.includes(e[2]))).map(e => [e[0], e[1], text(e[2], 24)] as Ev) };
}

/* ---------- Phòng chơi ---------- */
export class Game {
  me: State; match: Match | null = null; log: Line[] = []; readonly others = new Map<string, { s: State; /** lần cuối thấy */ at: number; ev: number; /** đang có mặt */ on: boolean }>();
  onEvent = (_u: string, _e: Ev) => {}; onLine = (_l: Line) => {}; onNote = (_s: string) => {};
  private room: RoomLike; private store: Store; private clock: () => number; private born: number; private sent = ''; private saved = ''; private clk = { k: '', at: 0, n: 0, last: 0, full: 0 }; private v: View | null = null; private vk = '';
  constructor(room: RoomLike, store: Store, who: { u: string; n: string; z: number; h: boolean; cfg: Cfg; own: Q[]; dr: string[] }, clock: () => number = Date.now) {
    this.room = room; this.store = store; this.clock = clock; this.born = clock(); const old = obj(store.get('game')), was = okState(old?.me);
    this.me = was?.u === who.u ? { ...was, n: who.n, z: who.z, h: was.h || who.h } : { u: who.u, n: who.n, z: who.z, t: 0, jo: this.born, h: who.h, x: 0, cfg: who.cfg, xn: 0, own: [], dr: [], mat: 0, mid: '', p: newPlay(), ch: [], ev: [] };
    this.me.own = who.own; this.me.dr = who.dr;
    if (was?.u === who.u) { for (const x of arr(old!.others)) { const s = okState(x); if (s && s.u !== who.u) this.others.set(s.u, { s, at: this.born, ev: Math.max(0, ...s.ev.map(e => e[0])), on: false }); } this.match = okMatch(old!.match); this.log = arr(old!.log).map(l => ({ u: idOf(l?.u), n: text(l?.n, 14), id: num(l?.id), s: text(l?.s, 140) })).filter(l => l.u && l.s); if (this.match && this.match.at <= this.closed) this.match = null; const c = obj(old!.clk); if (c) this.clk = { k: String(c.k), at: num(c.at), n: num(c.n), last: num(c.last), full: num(c.full) }; }
    this.touch();
  }
  get now() { return this.clock(); }
  get closed() { let x = this.me.x; for (const o of this.others.values()) x = Math.max(x, o.s.x); return x; }
  /** Mọi người đang có mặt, kể cả mình, theo thứ tự vào phòng. */
  here() { return [this.me, ...[...this.others.values()].filter(o => o.on).map(o => o.s)].sort((a, b) => a.jo - b.jo || (a.u < b.u ? -1 : 1)); }
  online(u: string) { return u === this.me.u || !!this.others.get(u)?.on; }
  /** Vắng bao lâu (ms), 0 nếu đang có mặt. */
  away(u: string) { if (this.online(u)) return 0; return this.now - (this.others.get(u)?.at ?? this.born); }
  /** Người điều khiển phòng: người tạo; người tạo vắng quá 30 giây thì người vào sớm nhất. */
  boss(): string { const h = this.here(), c = h.find(s => s.h); if (c) return c.u; const gone = [...this.others.values()].filter(o => o.s.h), since = gone.length ? Math.max(...gone.map(o => o.at)) : this.born; return this.now - since > AWAY ? h[0].u : ''; }
  get mine() { return this.boss() === this.me.u; }
  cfg() { const b = this.boss(); return (b === this.me.u ? this.me : this.others.get(b)?.s ?? [...this.others.values()].find(o => o.s.h)?.s ?? this.me).cfg; }
  touch() { this.me.t = Math.max(this.me.t + 1, this.now); this.vk = ''; }
  get playing() { return !!this.match?.ps.some(p => p.u === this.me.u); }

  plays() { const m = new Map<string, Play>(); if (!this.match) return m; if (this.me.mid === this.match.id) m.set(this.me.u, this.me.p); for (const o of this.others.values()) if (o.s.mid === this.match.id) m.set(o.s.u, o.s.p); return m; }
  view(): View | null { if (!this.match) return null; const k = this.match.id + this.me.t + [...this.others.values()].map(o => o.s.u + o.s.t).join(); if (k !== this.vk) { this.vk = k; this.v = view(this.match, this.plays()); } return this.v; }

  /* ----- Việc người chơi làm ----- */
  start(pool: Q[], extra: Q[], only: boolean, seen: ReadonlySet<string>, fallback: string[]) {
    const ps = this.here().slice(0, MAX); if (!this.mine || ps.length < 2 || this.match) return false; const cfg = this.cfg(), dares = [...new Set(ps.flatMap(p => p.dr))];
    const m = build({ id: 'm' + this.now.toString(36) + Math.random().toString(36).slice(2, 7), at: Math.max(this.now, this.closed + 1), ps: ps.map(({ u, n, z }) => ({ u, n, z })), count: cfg.c, topics: cfg.t.map(i => TOPICS[i]), pool, extra, only, own: Object.fromEntries(ps.map(p => [p.u, p.own])), dares: dares.length ? dares : fallback, seen });
    if (!m.base) return false; this.adopt(m); this.tick(); return true;
  }
  private adopt(m: Match) { this.match = m; if (this.me.mid !== m.id) { this.me.mid = m.id; this.me.p = newPlay(); } this.me.mat = m.at; this.touch(); }
  close() { if (this.match) { this.me.x = this.match.at; this.match = null; this.touch(); this.tick(); } }
  answer(pick: number, dbl: boolean) { const v = this.view(), p = this.me.p; if (v?.stage !== 'ask' || !v.wait.includes(this.me.u) || pick < 0 || pick > 3) return false; p.a[v.i] = pick; if (dbl && p.d < 0 && !v.tie) p.d = v.i; this.touch(); this.tick(); return true; }
  half() { const v = this.view(); if (v?.stage !== 'ask' || v.tie || !v.wait.includes(this.me.u) || this.me.p.f >= 0) return; this.me.p.f = v.i; this.touch(); this.tick(); }
  /* Đồng hồ: mỗi máy tự đếm từ lúc câu hiện ra trên máy mình, không so giờ giữa các máy. Ai chưa chốt thì chính máy người đó tự tuyên hết giờ. */
  /** Câu này đã nhắc mấy lần. */
  nudges() { const i = this.view()?.i; let n = 0; for (const p of this.plays().values()) if (p.n[0] === i) n += p.n[1]; return Math.min(NUDGES, n); }
  private due() { return Math.min(this.clk.at + LIMIT, this.clk.full ? this.clk.full + LAST : Infinity); }
  /** Còn bao nhiêu ms để chốt câu này. */
  left() { return this.view()?.stage === 'ask' && this.clk.at ? Math.max(0, this.due() - this.now) : 0; }
  /** Còn bao nhiêu ms mới được nhắc tiếp. */
  cool() { return this.clk.last ? Math.max(0, this.clk.last + GAP - this.now) : 0; }
  canNudge() { const v = this.view(); return !!v && this.playing && v.stage === 'ask' && !v.wait.includes(this.me.u) && v.wait.some(u => this.online(u)) && this.nudges() < NUDGES && !this.cool(); }
  nudge() { const v = this.view(); if (!v || !this.canNudge()) return false; const p = this.me.p; p.n = [v.i, (p.n[0] === v.i ? p.n[1] : 0) + 1]; this.event('n', ''); return true; }
  private time() {
    const v = this.view(), c = this.clk, now = this.now; if (v?.stage !== 'ask') return; const k = this.match!.id + '/' + v.i; if (c.k !== k) Object.assign(c, { k, at: now, n: 0, last: 0, full: 0 });
    const n = this.nudges(); if (n > c.n) { c.n = n; c.last = now; if (n >= NUDGES) c.full = now; } if (!this.playing) return;
    const due = this.due(), nudged = !!c.full && due - c.full >= LAST - 1500; let hit = false;
    for (const u of v.wait) { const me = u === this.me.u; if (now < due + (me ? 0 : GRACE)) continue; const late = nudged && (me || this.online(u)); if (!me && nudged && !late && now < c.at + LIMIT + GRACE) continue; this.me.p.sk.push([v.i, u, late ? 2 : 0]); if (!this.online(u)) this.me.p.sk.push([v.i, u, 1]); hit = true; }
    if (hit) this.touch();
  }
  ready() { const v = this.view(); if (v?.stage !== 'show') return; this.me.p.r = v.i + 1; this.touch(); this.tick(); }
  canSkip(u: string) { return this.playing && !!this.view()?.wait.includes(u) && this.away(u) > AWAY; }
  skip(u: string) { const v = this.view(); if (!v || !this.canSkip(u)) return; if (v.stage === 'ask') this.me.p.sk.push([v.i, u, 0]); this.me.p.sk.push([v.i, u, 1]); this.touch(); this.tick(); }
  spin() { if (this.view()?.stage === 'end' && this.me.p.sp < 2) { this.me.p.sp++; this.touch(); this.tick(); } }
  private nid(a: [number, ...unknown[]][]) { return Math.max(this.now, (a.at(-1)?.[0] ?? 0) + 1); }
  chat(s: string) { s = text(s, 140); if (!s) return; const id = this.nid(this.me.ch); this.me.ch = [...this.me.ch, [id, s] as [number, string]].slice(-12); this.line({ u: this.me.u, n: this.me.n, id, s }); this.touch(); this.tick(); }
  event(k: 'e' | 'n', val: string) { this.me.ev = [...this.me.ev, [this.nid(this.me.ev), k, val] as Ev].slice(-6); this.touch(); this.tick(); }
  private line(l: Line) { this.log = [...this.log, l].slice(-80); this.onLine(l); }

  /* ----- Gửi và nhận: gọi khoảng 100 ms một lần ----- */
  tick() {
    const now = this.now, seen = new Set<string>(); let best: Match | null = null, lack = false;
    for (const p of this.room.peers()) {
      const s = okState(p.presence.s); if (!s || s.u === this.me.u) continue; seen.add(s.u); let o = this.others.get(s.u);
      if (!o) { if (this.others.size > 30) continue; this.others.set(s.u, o = { s, at: now, ev: Math.max(0, ...s.ev.map(e => e[0])), on: true }); this.lines(s); this.vk = ''; }
      else if (s.t > o.s.t) { o.s = s; this.vk = ''; this.lines(s); for (const e of s.ev) if (e[0] > o.ev) { o.ev = e[0]; this.onEvent(s.u, e); } }
      const m = p.presence.m as Any | null; if (m && num(m.at) > Math.max(this.match?.at ?? 0, this.closed, best?.at ?? 0)) best = okMatch(m) ?? best;
      if (this.match && o.s.mat < this.match.at) lack = true;
    }
    for (const [u, o] of this.others) { const on = seen.has(u); if (on) o.at = now; if (on !== o.on) { o.on = on; this.vk = ''; this.onNote(on ? o.s.n + ' đã vào lại' : o.s.n + ' mất kết nối'); } }
    if (best) this.adopt(best); if (this.match && this.match.at <= this.closed) { this.match = null; this.vk = ''; }
    this.time();
    // trùng con giáp: người vào sau đổi sang con còn trống
    if (!this.match) { const h = this.here(), i = h.indexOf(this.me); if (h.some((s, k) => k < i && s.z === this.me.z)) { for (let k = 1; k < ZOO; k++) { const z = (this.me.z + k) % ZOO; if (!h.some(s => s !== this.me && s.z === z)) { this.me.z = z; this.touch(); this.onNote('Con giáp đó có người chọn rồi, mình đổi giúp bạn'); break; } } } }
    const key = this.me.t + '/' + lack + '/' + (this.match?.id ?? ''); if (key !== this.sent) { this.sent = key; this.room.presence({ s: this.match ? { ...this.me, own: [], dr: [] } : { ...this.me }, m: lack ? this.match : null }); }
    const sk = this.me.t + '/' + (this.match?.id ?? '') + '/' + this.log.length + '/' + (this.log.at(-1)?.id ?? 0) + '/' + this.clk.k + this.clk.n + [...this.others.values()].map(o => o.s.t).join(); if (sk !== this.saved) { this.saved = sk; this.store.set('game', { me: this.me, others: [...this.others.values()].map(o => o.s), match: this.match, log: this.log, clk: this.clk }); }
  }
  private lines(s: State) { for (const [id, t] of s.ch) if (!this.log.some(l => l.u === s.u && l.id === id)) this.line({ u: s.u, n: s.n, id, s: t }); }
}
