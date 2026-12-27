// Gộp trạng thái của mọi người trong phòng. Mỗi máy chỉ sửa và phát trạng thái CỦA MÌNH; gói nào rơi thì gói sau bù.
// Dữ liệu từ máy khác là dữ liệu không tin được: chỉ nhận đúng kiểu, cắt đúng độ dài.
import { ways, VER, GAP, LAST, LIMIT, NUDGES, build, hash, newPlay, view, MAX, OWN_MAX, COUNTS, TOPICS, type Item, type Match, type Play, type Q, type Seat, type View } from './rules.ts';
import { roomOf } from './rooms/data.ts'; import { HOLD, TIPS, answerOf, bag, can, fresh, eview, lone, TWIN, newE, nextStep, okE, okRun, sideOf, step, type EPlay, type EView, type Run } from './escape.ts';
import { RULES, KINDS, newD, okD, okDuo, okOwn, OWNQ, type DPlay, type DView, type Duo, type Kind, type Rec } from './duo/core.ts'; import type { RoomLike } from './p2p.ts';

export interface Cfg { /** chỉ số chủ đề */ t: number[]; c: number; /** 1 là chơi escape room, 2 là trò hai người */ g?: number; /** trò hai người nào */ k?: Kind; /** 1 là không xen câu emoji và sắp xếp */ m?: number; /** mã phòng, không có là Thoát tàu */ r?: string; /** mức của escape room, 0 đến 2 */ d?: number }
export type Ev = [id: number, kind: 'e' | 'n', val: string];
export interface State { /** mã bản game của máy này */ b?: string; u: string; n: string; z: number; /** bản số mấy, chỉ tăng */ t: number; /** giờ vào phòng */ jo: number; /** người tạo phòng */ h: boolean; /** trận đã đóng gần nhất */ x: number; cfg: Cfg; /** số câu import */ xn: number; own: Q[]; dr: string[]; /** trận đang biết */ mat: number; mid: string; p: Play; /** phần của mình trong Thoát tàu */ e: EPlay; /** phần của mình trong trò hai người */ d: DPlay; /** câu Hiểu nhau cỡ nào tự soạn */ hq?: string[][]; ch: [number, string][]; ev: Ev[]; /** đang bật mic */ vo?: boolean; /** không nghe được đường thẳng, nhờ gửi tiếng qua MQTT */ vw?: boolean; /** đếm số lần nghe tiếng mình dội về */ ve?: number; /** những câu có sẵn đã gặp, mỗi ký tự 6 câu; chỉ gửi khi ở phòng chờ */ sn?: string }
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const pack = (pool: readonly Q[], seen: ReadonlySet<string>) => { let s = ''; for (let i = 0; i < pool.length; i += 6) { let n = 0; for (let k = 0; k < 6; k++) if (pool[i + k] && seen.has(pool[i + k].id)) n |= 1 << k; s += B64[n]; } return s.replace(/A+$/, ''); };
export const unpack = (pool: readonly Q[], s: string) => pool.filter((_, i) => B64.indexOf(s[Math.floor(i / 6)] ?? 'A') >> i % 6 & 1).map(q => q.id);
export interface Line { u: string; n: string; id: number; s: string }
export interface Store { get(k: string): unknown; set(k: string, v: unknown): void }
export const ZOO = 12, AWAY = 30000, /** máy khác chỉ tuyên hết giờ thay sau chừng này, để người đó tự tuyên trước */ GRACE = 4000, EMO = ['😂', '😱', '🔥', '👏', '😭', '❤️', '😎', '👋'];

/* ---------- Kiểm tra dữ liệu ---------- */
type Any = Record<string, any>; const obj = (v: unknown): Any | null => v && typeof v === 'object' && !Array.isArray(v) ? v as Any : null, arr = (v: unknown): any[] => Array.isArray(v) ? v : [];
export const text = (v: unknown, n: number) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200c\u200e-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const num = (v: unknown, a = 0, b = 9e15) => typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a, int = (v: unknown, a: number, b: number) => Math.floor(num(v, a, b)), idOf = (v: unknown) => typeof v === 'string' && /^[\w-]{1,24}$/.test(v) ? v : '';
export function okQ(v: unknown): Q | null {
  const o = obj(v); if (!o) return null; const q = text(o.q, 240), a = text(o.a, 90), w = arr(o.w).slice(0, 3).map(x => text(x, 90)); if (!q || !a || w.length < 3 || w.some(x => !x) || new Set([a, ...w].map(x => x.toLowerCase())).size < 4) return null;
  return { id: idOf(o.id) || qid(q), t: text(o.t, 24) || 'Khác', l: int(o.l, 1, 3) as Q['l'], q, a, w: w as Q['w'], e: text(o.e, 300), ...(o.k === 2 ? { k: 2 as const } : o.k === 1 && text(o.p, 40) ? { k: 1 as const, p: text(o.p, 40) } : {}) };
}
export const qid = (q: string) => Math.floor(hash(q) * 4294967296).toString(36) + Math.floor(hash(q + '#') * 46656).toString(36);
const okSeat = (p: any): Seat | null => { const u = idOf(p?.u); return u ? { u, n: text(p?.n, 14) || 'Người chơi', z: int(p?.z, 0, ZOO - 1) } : null; };
export function okMatch(v: unknown): Match | null {
  const o = obj(v); if (!o || !idOf(o.id)) return null; const ps: Seat[] = arr(o.ps).slice(0, MAX).map(p => ({ u: idOf(p?.u), n: text(p?.n, 14) || 'Người chơi', z: int(p?.z, 0, ZOO - 1) })).filter(p => p.u), items: Item[] = [];
  for (const x of arr(o.items).slice(0, 40)) { const q = okQ(x); if (!q) return null; const by = idOf(x.by); items.push(by ? { ...q, by } : q); }
  const base = int(o.base, 0, items.length); if (ps.length < 2 || new Set(ps.map(p => p.u)).size < ps.length || !base) return null; return { id: o.id, at: num(o.at), ps, base, items, dares: arr(o.dares).slice(0, 40).map(d => text(d, 90)).filter(Boolean) };
}
export function okPlay(v: unknown): Play {
  const o = obj(v), p = newPlay(); if (!o) return p; for (const [k, x] of Object.entries(obj(o.a) ?? {}).slice(0, 40)) { const i = Number(k); if (Number.isInteger(i) && i >= 0 && i < 40 && Number.isInteger(x) && x >= 0 && x < 24) p.a[i] = x; }
  p.r = int(o.r, 0, 40); p.sk = arr(o.sk).slice(0, 400).filter(s => Array.isArray(s) && Number.isInteger(s[0]) && idOf(s[1]) && (s[2] === 0 || s[2] === 1 || s[2] === 2)).map(s => [s[0], s[1], s[2]]); p.n = [int(arr(o.n)[0], -1, 40), int(arr(o.n)[1], 0, NUDGES)]; p.f = int(o.f, -1, 40); p.d = int(o.d, -1, 40); p.sp = int(o.sp, 0, 2); for (const [k, x] of Object.entries(obj(o.ms) ?? {}).slice(0, 40)) { const i = Number(k); if (Number.isInteger(i) && i >= 0 && i < 40 && Number.isFinite(x)) p.ms[i] = int(x, 0, 10 * LIMIT); } return p;
}
export const okHq = (v: unknown) => arr(v).slice(0, OWNQ).map(okOwn).filter((q): q is string[] => !!q);
export const okCfg = (v: unknown): Cfg => { const o = obj(v); return { t: [...new Set(arr(o?.t).filter(i => Number.isInteger(i) && i >= 0 && i < TOPICS.length))], c: COUNTS.includes(o?.c) ? o!.c : COUNTS[0], ...(o?.g === 1 ? { g: 1 } : o?.g === 2 ? { g: 2 } : {}), ...(KINDS.includes(o?.k) ? { k: o!.k } : {}), ...(o?.m === 1 ? { m: 1 } : {}), ...([0, 1, 2].includes(o?.d) ? { d: o!.d } : {}), ...(typeof o?.r === 'string' && roomOf(o.r) ? { r: o.r } : {}) }; };
export function okState(v: unknown): State | null {
  const o = obj(v), u = idOf(o?.u); if (!o || !u) return null;
  return { b: idOf(o.b), u, n: text(o.n, 14) || 'Người chơi', z: int(o.z, 0, ZOO - 1), t: num(o.t), jo: num(o.jo), h: o.h === true, x: num(o.x), cfg: okCfg(o.cfg), xn: int(o.xn, 0, 500), own: arr(o.own).slice(0, OWN_MAX).map(okQ).filter(q => !!q), dr: arr(o.dr).slice(0, 12).map(d => text(d, 90)).filter(Boolean), mat: num(o.mat), mid: idOf(o.mid), p: okPlay(o.p), e: okE(o.e), d: okD(o.d), hq: okHq(o.hq), vo: o.vo === true, vw: o.vw === true, ve: int(o.ve, 0, 1e6), sn: typeof o.sn === 'string' && /^[\w-]{1,600}$/.test(o.sn) ? o.sn : '',
    ch: arr(o.ch).slice(-12).filter(c => Array.isArray(c) && Number.isFinite(c[0])).map(c => [c[0], text(c[1], 140)] as [number, string]).filter(c => c[1]), ev: arr(o.ev).slice(-6).filter(e => Array.isArray(e) && Number.isFinite(e[0]) && (e[1] === 'n' || e[1] === 'e' && EMO.includes(e[2]))).map(e => [e[0], e[1], text(e[2], 24)] as Ev) };
}

/* ---------- Phòng chơi ---------- */
export class Game {
  me: State; match: Match | null = null; /** chuyến Thoát tàu đang chơi; phòng chỉ có match hoặc run, không bao giờ cả hai */ run: Run | null = null; /** trò hai người đang chơi */ duo: Duo | null = null; log: Line[] = []; readonly others = new Map<string, { s: State; /** lần cuối thấy */ at: number; ev: number; /** đang có mặt */ on: boolean; /** mã trong lớp kết nối */ pid: string; /** rớt lúc chính mình cũng mất mạng */ quiet: boolean }>();
  onEvent = (_u: string, _e: Ev) => {}; onLine = (_l: Line) => {}; onNote = (_s: string) => {};
  private room: RoomLike; private store: Store; private clock: () => number; private born: number; private sent = ''; private saved = ''; private clk = { k: '', at: 0, n: 0, last: 0, full: 0 }; private v: View | null = null; private vk = '';
  constructor(room: RoomLike, store: Store, who: { u: string; n: string; z: number; h: boolean; cfg: Cfg; own: Q[]; dr: string[] }, clock: () => number = Date.now) {
    this.room = room; this.store = store; this.clock = clock; this.born = clock(); const old = obj(store.get('game')), was = okState(old?.me);
    this.me = was?.u === who.u ? { ...was, n: who.n, z: who.z, h: was.h || who.h } : { u: who.u, n: who.n, z: who.z, t: 0, jo: this.born, h: who.h, x: 0, cfg: who.cfg, xn: 0, own: [], dr: [], mat: 0, mid: '', p: newPlay(), e: newE(), d: newD(), ch: [], ev: [] };
    this.me.own = who.own; this.me.dr = who.dr; this.me.b = VER; this.lost = !!old?.run && !okRun(old.run, okSeat);
    if (was?.u === who.u) { for (const x of arr(old!.others)) { const s = okState(x); if (s && s.u !== who.u) this.others.set(s.u, { s, pid: '', quiet: false, at: this.born, ev: Math.max(0, ...s.ev.map(e => e[0])), on: false }); } this.match = okMatch(old!.match); this.log = arr(old!.log).map(l => ({ u: idOf(l?.u), n: text(l?.n, 14), id: num(l?.id), s: text(l?.s, 140) })).filter(l => l.u && l.s); this.run = this.match ? null : okRun(old!.run, okSeat); this.duo = this.match || this.run ? null : okDuo(old!.duo, okSeat, VER); if (this.match && this.match.at <= this.closed) this.match = null; if (this.run && this.run.at <= this.closed) this.run = null; if (this.duo && this.duo.at <= this.closed) this.duo = null; const dk = obj(old!.dk); if (dk) this.dk = { k: String(dk.k), left: num(dk.left), last: 0, seen: num(dk.seen) }; const c = obj(old!.clk); if (c) this.clk = { k: String(c.k), at: num(c.at), n: num(c.n), last: num(c.last), full: num(c.full) }; }
    this.touch();
  }
  /** Báo cho phòng biết mình đã gặp những câu nào, để chủ phòng tránh ra lại. */
  recall(sn: string) { if ((this.me.sn ?? '') !== sn) { this.me.sn = sn; this.touch(); } }
  /** Bật hoặc tắt mic: báo cho cả phòng biết để mở loa. */
  /** on: mic đang bật. want: cần bạn gửi tiếng qua MQTT vì không nghe được đường thẳng. echo: số lần nghe tiếng mình dội về. */
  speak(on: boolean, want = false, echo = 0) { const m = this.me; if (!!m.vo !== on || !!m.vw !== want || (m.ve ?? 0) !== echo) { m.vo = on; m.vw = want; m.ve = echo; this.touch(); } }
  get now() { return this.clock(); }
  get closed() { let x = this.me.x; for (const o of this.others.values()) x = Math.max(x, o.s.x); return x; }
  /** Mọi người đang có mặt, kể cả mình, theo thứ tự vào phòng. */
  here() { return [this.me, ...[...this.others.values()].filter(o => o.on).map(o => o.s)].sort((a, b) => a.jo - b.jo || (a.u < b.u ? -1 : 1)); }
  online(u: string) { return u === this.me.u || u === TWIN || !!this.others.get(u)?.on; }
  /** Đường truyền tới một người. st: 0 tốt, 1 chập chờn, 2 mất. */
  link(u: string): { st: 0 | 1 | 2; ms: number; direct: boolean; left: boolean } { const o = this.others.get(u), l = o?.on ? this.room.link?.of(o.pid) : null; return { st: u !== this.me.u && !this.online(u) ? 2 : l?.st ?? 0, ms: l?.ms ?? 0, direct: !!l?.direct, left: !!o && !o.on && !!this.room.link?.left(o.pid) }; }
  /** Chính máy này đang rớt mạng. */
  get down() { return !!this.room.link?.down(); }
  /** Vắng bao lâu (ms), 0 nếu đang có mặt. */
  away(u: string) { if (this.online(u)) return 0; return this.now - (this.others.get(u)?.at ?? this.born); }
  /** Người điều khiển phòng: người tạo; người tạo vắng quá 30 giây thì người vào sớm nhất. */
  boss(): string { const h = this.here(), c = h.find(s => s.h); if (c) return c.u; const gone = [...this.others.values()].filter(o => o.s.h), since = gone.length ? Math.max(...gone.map(o => o.at)) : this.born; return this.now - since > AWAY ? h[0].u : ''; }
  get mine() { return this.boss() === this.me.u; }
  cfg() { const b = this.boss(); return (b === this.me.u ? this.me : this.others.get(b)?.s ?? [...this.others.values()].find(o => o.s.h)?.s ?? this.me).cfg; }
  touch() { this.me.t = Math.max(this.me.t + 1, this.now); this.vk = ''; }
  /** Những người đang mở bản game khác với máy này. */
  odd() { return this.here().filter(s => (s.b ?? '') !== VER); }
  /** Chuyến đang dở thuộc bản game cũ nên không chơi tiếp được. */ readonly lost: boolean;
  /** Trận, chuyến hoặc trò đang chơi. */
  get busy(): { id: string; at: number } | null { return this.match ?? this.run ?? this.duo; }

  /* ----- Trò hai người ----- */
  private dk = { k: '', left: 0, last: 0, seen: -1 };
  duet(k: Kind) { const ps = this.here(); if (!this.mine || ps.length !== 2 || this.busy || this.odd().length) return false; this.seat2({ b: VER, id: 'd' + this.now.toString(36) + Math.random().toString(36).slice(2, 7), at: Math.max(this.now, this.closed + 1), k, lv: this.cfg().d ?? 1, seed: Math.random().toString(36).slice(2, 12) || 'x', ps: ps.map(({ u, n, z }) => ({ u, n, z })) as Duo['ps'], q: k === 'hieu' ? ps.flatMap(p => p.hq ?? []) : [] }); this.tick(); return true; }
  private seat2(d: Duo) { this.match = this.run = null; this.duo = d; if (this.me.mid !== d.id) { this.me.mid = d.id; this.me.d = newD(); } this.me.mat = d.at; this.touch(); }
  /** Ghế của mình, -1 là không ngồi trong ván này. */
  get seat() { return this.duo?.ps.findIndex(p => p.u === this.me.u) ?? -1; }
  part(p: number): DPlay { const u = this.duo!.ps[p].u, s = u === this.me.u ? this.me : this.others.get(u)?.s; return s?.mid === this.duo!.id ? s.d : newD(); }
  recs(): [Rec[], Rec[]] { return [this.part(0).r, this.part(1).r]; }
  dview(): DView | null { return this.duo ? RULES[this.duo.k].view(this.duo, this.recs()) : null; }
  /** Số mili giây còn lại của lượt. */
  dleft() { return Math.max(0, this.dk.left); }
  /** Ghi phần của mình vào lượt i. */
  put(i: number, p: Rec) { if (!this.duo || this.seat < 0) return; const r = this.me.d.r, v = this.dview()!; while (r.length <= i) r.push({}); r[i] = { ...r[i], ...p, ...(v.own === this.seat && v.i === i ? { l: Math.round(this.dleft()) } : {}) }; this.touch(); this.tick(); }
  ink(k: string) { if (this.duo && this.me.d.k !== k) { this.me.d.k = k; this.touch(); } }
  /** Đồng hồ của trò hai người: chỉ người giữ đồng hồ tuyên hết giờ, và chỉ chạy khi cả hai có mặt. */
  private duel() {
    const v = this.dview(), now = this.now, c = this.dk, dt = c.last ? Math.min(3000, now - c.last) : 0; c.last = now; if (!v || v.st !== 'play' || v.own < 0) { if (v) c.k = ''; return; } const k = this.duo!.id + '/' + v.i + '/' + (v.tk ?? ''), mine = v.own === this.seat, l = this.part(v.own).r[v.i]?.l;
    if (c.k !== k) { c.k = k; c.left = v.ms; c.seen = l ?? -1; if (!v.tk && l !== undefined) c.left = Math.min(v.ms, l); this.vk = ''; }
    const o = this.duo!.ps[1 - this.seat]; if (o && this.online(o.u) && !this.down) c.left -= dt; if (this.seat < 0) return;
    if (!mine) { if (l !== undefined && l !== c.seen) { c.seen = l; c.left = Math.min(v.ms, l); } return; }
    if (c.left <= 0) { c.left = 0; const p = RULES[this.duo!.k].late(this.duo!, this.recs(), v), r = this.me.d.r; while (r.length <= v.i) r.push({}); r[v.i] = { ...r[v.i], ...p, l: 0 }; this.touch(); }
    else { const s = Math.ceil(c.left / 5000) * 5000; if (s < v.ms && s !== c.seen) { c.seen = s; const r = this.me.d.r; while (r.length <= v.i) r.push({}); r[v.i] = { ...r[v.i], l: Math.round(c.left) }; this.touch(); } }
  }
  get playing() { return !!this.match?.ps.some(p => p.u === this.me.u); }

  plays() { const m = new Map<string, Play>(); if (!this.match) return m; if (this.me.mid === this.match.id) m.set(this.me.u, this.me.p); for (const o of this.others.values()) if (o.s.mid === this.match.id) m.set(o.s.u, o.s.p); return m; }
  view(): View | null { if (!this.match) return null; const k = this.match.id + this.me.t + [...this.others.values()].map(o => o.s.u + o.s.t).join(); if (k !== this.vk) { this.vk = k; this.v = view(this.match, this.plays()); } return this.v; }

  /* ----- Việc người chơi làm ----- */
  start(pool: Q[], extra: Q[], only: boolean, seen: ReadonlySet<string>, fallback: string[]) {
    const ps = this.here().slice(0, MAX); if (!this.mine || ps.length < 2 || this.busy || this.odd().length) return false; const cfg = this.cfg(), dares = [...new Set(ps.flatMap(p => p.dr))];
    const m = build({ id: 'm' + this.now.toString(36) + Math.random().toString(36).slice(2, 7), at: Math.max(this.now, this.closed + 1), ps: ps.map(({ u, n, z }) => ({ u, n, z })), count: cfg.c, topics: cfg.t.map(i => TOPICS[i]), plain: cfg.m === 1, pool, extra, only, own: Object.fromEntries(ps.map(p => [p.u, p.own])), dares: dares.length ? dares : fallback, seen: new Set([...seen, ...ps.flatMap(p => p.u === this.me.u ? [] : unpack(pool, p.sn ?? ''))]) });
    if (!m.base) return false; this.adopt(m); this.tick(); return true;
  }
  private adopt(m: Match) { this.run = this.duo = null; this.match = m; if (this.me.mid !== m.id) { this.me.mid = m.id; this.me.p = newPlay(); } this.me.sn = ''; this.me.mat = m.at; this.touch(); }
  /* ----- Thoát tàu ----- */
  private hold = 0; private last = 0;
  /** one: chơi một mình, điều khiển cả hai nhân vật. */
  embark(one = false, old: string[][] = []) { const ps = one ? [this.me, { u: TWIN, n: 'Nhân vật 2', z: (this.me.z + 6) % ZOO }] : this.here(); if (!this.mine || ps.length !== 2 || this.busy || this.odd().length) return false; this.board({ b: VER, id: 'e' + this.now.toString(36) + Math.random().toString(36).slice(2, 7), at: Math.max(this.now, this.closed + 1), seed: fresh(this.cfg().r ?? 'tau', old), d: this.cfg().d ?? 1, k: this.cfg().r ?? 'tau', ps: ps.map(({ u, n, z }) => ({ u, n, z })) }); this.tick(); return true; }
  private board(r: Run) { this.match = this.duo = null; this.run = r; this.last = 0; if (this.me.mid !== r.id) { this.me.mid = r.id; this.me.e = newE(); } this.me.mat = r.at; this.touch(); }
  get aboard() { return !!this.run?.ps.some(p => p.u === this.me.u); }
  eplays() { const m = new Map<string, EPlay>(); if (this.run) for (const s of [this.me, ...[...this.others.values()].map(o => o.s)]) if (s.mid === this.run.id) m.set(s.u, s.e); return m; }
  ev(): EView | null { return this.run ? eview(this.run, this.eplays(), this.covering ? this.me.u : '') : null; }
  /** Mình đang ở phía nào: 0 trái, 1 phải. */
  side() { const v = this.ev(); return v ? sideOf(this.run!, v.w, this.alter ? this.other()!.u : this.me.u) : 0; }
  /** Đang chơi một mình. */
  get alone() { return !!this.run && lone(this.run); }
  /** Người thứ hai của chuyến này, không kể mình đang điều khiển ai. */
  other() { return this.run?.ps.find(p => p.u !== this.me.u) ?? null; }
  /** Bạn kia mất mạng và mình đang làm luôn phần của bạn. */
  get covering() { return !!this.run && !this.alone && this.me.mid === this.run.id && this.me.e.cv; }
  /** Đang điều khiển cả hai nhân vật. */
  get one() { return this.alone || this.covering; }
  get canCover() { const o = this.other(); return !!o && this.aboard && !this.one && this.away(o.u) > AWAY; }
  cover() { const v = this.ev(); if (!v || v.won || v.lost || !this.canCover) return false; const e = this.me.e; e.cv = true; e.sw = false; e.h = e.kp = ''; if (v.nav) e.pos = v.pos; this.hold = 0; this.touch(); this.tick(); return true; }
  private get alter() { return this.one && this.me.mid === this.run!.id && this.me.e.sw; }
  /** Một mình: đổi sang điều khiển nhân vật kia. */
  swap() { if (!this.one || !this.aboard) return; const e = this.me.e; e.sw = !e.sw; e.h = ''; e.v = 0; e.xy = null; this.touch(); this.tick(); }
  /** Nhân vật mình đang điều khiển, và nhân vật còn lại. */
  self() { return this.run?.ps.find(p => p.u === (this.alter ? this.other()!.u : this.me.u)) ?? null; }
  mate() { const s = this.self()?.u ?? this.me.u; return this.run?.ps.find(p => p.u !== s) ?? null; }
  private flag(k: string) { this.me.e.f[k] = (this.me.e.f[k] ?? 0) + 1; this.touch(); this.tick(); }
  /** Làm một việc. 'ok' là xong, 'bad' là sai mã và bị trừ giờ, 'no' là chưa làm được. */
  act(id: string, input?: string): 'ok' | 'bad' | 'no' { const v = this.ev(); if (!v || !this.aboard || id in HOLD || id === v.nav?.id || !can(v, id, this.side())) return 'no'; const want = answerOf(id, v); if (want !== undefined && input !== want) { this.me.e.bad++; this.touch(); this.tick(); return 'bad'; } this.flag(id); return 'ok'; }
  /** Gửi đồ qua ống sang khoang bên kia. */
  send(item: string) { const v = this.ev(); if (!v || v.lost || !this.aboard || !v.d.stages[v.st]?.tube || !bag(v, this.side()).some(i => i.id === item)) return false; this.flag('to-' + item); return true; }
  /** Lái tàu một ô. Đụng thiên thạch thì về lại chỗ đầu và trừ giờ. */
  fly(dir: number): 'ok' | 'bad' | 'no' { const v = this.ev(); if (!v?.nav || !this.aboard || !can(v, v.nav.id, this.side())) return 'no'; const n = step(v.pos, dir), won = n === v.nav.goal; if (n < 0) return 'no'; const hit = v.nav.rock.includes(n); this.me.e.pos = hit || won ? -1 : n; if (hit) this.me.e.bad++; if (won) this.flag(v.nav.id); else { this.touch(); this.tick(); } return hit ? 'bad' : 'ok'; }
  grip(h: string) { if (this.me.e.h === h) return; this.me.e.h = h; this.hold = 0; this.touch(); this.tick(); }
  /** Chọn lối ở ngã rẽ. Đi một mình thì đi luôn, hai người thì phải chọn giống nhau. */
  vote(n: number) { const v = this.ev(); if (!v?.fork || !this.aboard || n !== 1 && n !== 2) return; if (this.one) return this.flag('w' + n); if (this.me.e.w !== n) { this.me.e.w = n; this.touch(); this.tick(); } }
  /** Chỗ đứng trong bản 3D. */
  stand(xy: EPlay['xy']) { if (this.me.e.xy?.join() !== xy?.join()) { this.me.e.xy = xy; this.touch(); } }
  look(n: number) { if (this.me.e.v !== n) { this.me.e.v = n; this.touch(); } }
  /** Lấy gợi ý mới, trừ giờ. */
  tip() { const v = this.ev(), s = v && nextStep(v); if (!v || !s || v.lost || v.won || !this.aboard || v.tips.length >= TIPS) return false; this.me.e.tip.push(s.id); this.touch(); this.tick(); return true; }
  more() { const v = this.ev(); if (v?.lost && this.aboard) { this.me.e.ag = v.ag + 1; this.touch(); this.tick(); } }
  /** Cả hai có đang cùng giữ cần không. */
  both() { const v = this.ev(), m = this.mate(); if (!v || !m || !this.one && !this.online(m.u)) return ''; const a = this.me.e.h; if (this.one) return a === 'go' ? can(v, 'go', 0) ? 'go' : '' : a && a !== this.me.e.kp && can(v, 'pow', 0) ? 'pow' : ''; const b = this.eplays().get(m.u)?.h ?? ''; if (a === 'go' && b === 'go' && can(v, 'go', 0)) return 'go'; return a && b && a !== b && a !== 'go' && b !== 'go' && can(v, 'pow', 0) ? 'pow' : ''; }
  private voyage() {
    const v = this.ev(), now = this.now, m = this.mate(); if (!v || !m || !this.aboard || v.won || v.lost) { /* báo số mili giây chót, để hai máy hiện cùng một kết quả */ if (this.last && this.aboard) this.touch(); this.last = 0; return; }
    // đồng hồ chỉ chạy khi cả hai cùng có mặt; máy nào đếm nhiều hơn thì theo máy đó
    if (this.one || this.online(m.u)) { if (this.last) { const e = this.me.e, was = Math.floor(e.ms / 1000); e.ms = Math.max(e.ms, this.eplays().get(m.u)?.ms ?? 0) + Math.min(3000, Math.max(0, now - this.last)); if (Math.floor(e.ms / 1000) !== was) this.touch(); } this.last = now; } else this.last = 0;
    // chỉ người ngồi ghế đầu chốt lối, để hai máy không bao giờ chốt hai lối khác nhau
    if (v.fork && !this.one && this.online(m.u)) { const w = this.me.e.w; if (w && this.run!.ps[0].u === this.me.u && this.eplays().get(m.u)?.w === w) { this.flag('w' + w); return; } }
    const b = this.both(); if (!b) this.hold = 0; else if (!this.hold) this.hold = now; else if (now - this.hold >= HOLD[b]) { const e = this.me.e; this.hold = 0; if (this.one && b === 'pow' && !e.kp) e.kp = e.h; else e.f[b] = 1; e.h = ''; this.touch(); }
  }
  close() { if (this.duo) { this.me.x = this.duo.at; this.duo = null; this.touch(); this.tick(); } if (this.run) { this.me.x = this.run.at; this.run = null; this.touch(); this.tick(); } if (this.match) { this.me.x = this.match.at; this.match = null; this.touch(); this.tick(); } }
  answer(pick: number, dbl: boolean) { const v = this.view(), p = this.me.p; if (v?.stage !== 'ask' || !v.wait.includes(this.me.u) || !Number.isInteger(pick) || pick < 0 || pick >= ways(this.match!.items[v.i])) return false; p.a[v.i] = pick; p.ms[v.i] = this.clk.at ? Math.max(0, this.now - this.clk.at) : LIMIT; if (dbl && p.d < 0 && !v.tie) p.d = v.i; this.touch(); this.tick(); return true; }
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
    const now = this.now, seen = new Set<string>(); let best: Match | null = null, trip: Run | null = null, pair: Duo | null = null, lack = false;
    for (const p of this.room.peers()) {
      const s = okState(p.presence.s); if (!s || s.u === this.me.u) continue; seen.add(s.u); let o = this.others.get(s.u);
      if (!o) { if (this.others.size > 30) continue; this.others.set(s.u, o = { s, pid: p.peer, quiet: false, at: now, ev: Math.max(0, ...s.ev.map(e => e[0])), on: true }); this.lines(s); this.vk = ''; }
      else if (o.pid = p.peer, s.t > o.s.t) { o.s = s; this.vk = ''; this.lines(s); for (const e of s.ev) if (e[0] > o.ev) { o.ev = e[0]; this.onEvent(s.u, e); } }
      const m = p.presence.m as Any | null; if (m && num(m.at) > Math.max(this.busy?.at ?? 0, this.closed, best?.at ?? 0)) best = okMatch(m) ?? best;
      const r = p.presence.r as Any | null; if (r && num(r.at) > Math.max(this.busy?.at ?? 0, this.closed, trip?.at ?? 0)) trip = okRun(r, okSeat) ?? trip;
      const w = p.presence.o as Any | null; if (w && num(w.at) > Math.max(this.busy?.at ?? 0, this.closed, pair?.at ?? 0)) pair = okDuo(w, okSeat, VER) ?? pair;
      if (o.s.mat < (this.busy?.at ?? 0)) lack = true;
    }
    for (const [u, o] of this.others) { const on = seen.has(u); if (on) o.at = now; if (on !== o.on) { o.on = on; this.vk = ''; const back = on && this.covering && this.other()?.u === u;
      // mạng của mình rớt thì đừng đổ cho bạn kia
      if (!on) o.quiet = this.down; if (!o.quiet || back) this.onNote(back ? o.s.n + ' đã vào lại và nhận phần của mình' : on ? o.s.n + ' đã vào lại' : o.s.n + (this.room.link?.left(o.pid) ? ' đã thoát game' : ' mất kết nối')); if (back) { const e = this.me.e; if (e.sw) { e.xy = null; e.v = 0; } e.cv = e.sw = false; e.h = e.kp = ''; this.hold = 0; this.touch(); } } }
    if (pair && pair.at > Math.max(best?.at ?? 0, trip?.at ?? 0)) this.seat2(pair); else if (trip && trip.at > (best?.at ?? 0)) this.board(trip); else if (best) this.adopt(best); if (this.duo && this.duo.at <= this.closed) this.duo = null; if (this.run && this.run.at <= this.closed) this.run = null; if (this.match && this.match.at <= this.closed) { this.match = null; this.vk = ''; }
    this.time(); this.voyage(); this.duel();
    // trùng con giáp: người vào sau đổi sang con còn trống
    if (!this.busy) { const h = this.here(), i = h.indexOf(this.me); if (h.some((s, k) => k < i && s.z === this.me.z)) { for (let k = 1; k < ZOO; k++) { const z = (this.me.z + k) % ZOO; if (!h.some(s => s !== this.me && s.z === z)) { this.me.z = z; this.touch(); this.onNote('Con giáp đó có người chọn rồi, mình đổi giúp bạn'); break; } } } }
    const key = this.me.t + '/' + lack + '/' + (this.busy?.id ?? ''); if (key !== this.sent) { this.sent = key; this.room.presence({ s: this.busy ? { ...this.me, own: [], dr: [], hq: [] } : { ...this.me }, m: lack ? this.match : null, r: lack ? this.run : null, o: lack ? this.duo : null }); }
    const sk = this.me.t + '/' + (this.busy?.id ?? '') + '/' + this.log.length + '/' + (this.log.at(-1)?.id ?? 0) + '/' + this.clk.k + this.clk.n + [...this.others.values()].map(o => o.s.t).join(); if (sk !== this.saved) { this.saved = sk; this.store.set('game', { me: this.me, others: [...this.others.values()].map(o => o.s), match: this.match, run: this.run, duo: this.duo, dk: this.dk, log: this.log, clk: this.clk }); }
  }
  private lines(s: State) { for (const [id, t] of s.ch) if (!this.log.some(l => l.u === s.u && l.id === id)) this.line({ u: s.u, n: s.n, id, s: t }); }
}
