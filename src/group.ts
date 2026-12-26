// Sảnh nhóm: các máy nhập cùng một mật khẩu thì thấy nhau đang mở game và thấy phòng vừa tạo, giống bên asphalt-game.
// Máy chỉ lưu khoá sinh từ mật khẩu, không lưu mật khẩu. Tin báo có mặt đi qua MQTT và được mã hoá; trận đấu vẫn dùng phòng riêng như cũ.
import type { Wire } from './code.ts';
export interface Pass { topic: string; key: string; /** ba hình để hai máy so xem có gõ giống nhau không */ mark: string }
/** st: 0 màn đầu, 1 phòng chờ, 2 đang chơi, 3 chơi một mình */
export interface Me { u: string; n: string; z: number; st: number; /** mã dài của phòng */ c: string; /** số người trong phòng */ k: number; /** phòng đã đủ người */ f: boolean; /** là chủ phòng */ h: boolean }
export const MIN_PASS = 10, BEAT = 3000, GONE = 10000;
const MARK = ['🐶', '🐱', '🐸', '🐵', '🐼', '🐧', '🐢', '🐝', '🍉', '🍌', '🍓', '🍇', '🌵', '🌻', '🌈', '⭐'], te = new TextEncoder(), td = new TextDecoder();
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)), raw = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
/** Hai máy gõ hoa thường hay thừa khoảng trắng khác nhau vẫn ra cùng một nhóm. */
export const clean = (s: string) => s.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
export async function passOf(s: string): Promise<Pass | null> {
  const p = clean(s); if ([...p].length < MIN_PASS || p.length > 100) return null;
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('ttp-nhom'), iterations: 600000 }, await crypto.subtle.importKey('raw', te.encode(p), 'PBKDF2', false, ['deriveBits']), 376));
  return { topic: 'nhom-' + [...b.slice(0, 12)].map(v => v.toString(16).padStart(2, '0')).join(''), key: b64(b.slice(12, 44)), mark: [...b.slice(44)].map(v => MARK[v & 15]).join('') };
}
export const okPass = (p: any): p is Pass => !!p && /^nhom-[0-9a-f]{24}$/.test(p.topic) && /^[\w+/]{43}=$/.test(p.key) && typeof p.mark === 'string' && p.mark.length < 20;
const okMe = (m: any): Me | null => m && /^[\w-]{12}$/.test(m.u) && typeof m.n === 'string' && m.n.trim() && [0, 1, 2, 3].includes(m.st) && Number.isInteger(m.z) && m.z >= 0 && m.z < 12 && (m.c === '' || /^[\w-]{22}$/.test(m.c)) ? { u: m.u, n: m.n.trim().slice(0, 14), z: m.z, st: m.st, c: m.c, k: Number.isInteger(m.k) ? Math.min(8, Math.max(0, m.k)) : 0, f: m.f === true, h: m.h === true } : null;

export class Group {
  readonly pass: Pass; private line: ReturnType<Wire>; private key: Promise<CryptoKey>; private all = new Map<string, { me: Me; s: string; q: number; at: number }>(); private dead = new Set<string>(); private sid = b64(crypto.getRandomValues(new Uint8Array(9))); private q = 0; private last = 0; private sent = ''; private me: Me | null = null; private now: () => number; /** đã nối được máy chủ */ up = false; off = false;
  constructor(wire: Wire, pass: Pass, now = Date.now) { this.now = now; this.pass = pass; this.key = crypto.subtle.importKey('raw', raw(pass.key) as BufferSource, 'AES-GCM', false, ['encrypt', 'decrypt']); this.line = wire(pass.topic, p => void this.got(p), () => { this.up = true; this.last = 0; }); }
  private async got(p: Uint8Array) {
    if (this.off || p.length > 900) return; let m: any; try { m = JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: p.slice(0, 12) }, await this.key, p.slice(12)))); } catch { return; }
    if (typeof m?.s !== 'string' || m.s.length > 20 || m.s === this.sid || this.dead.has(m.s) || !Number.isSafeInteger(m.q)) return; const me = okMe(m.m); if (!me || me.u === this.me?.u) return; const o = this.all.get(me.u);
    if (m.bye) { if (this.dead.size > 200) this.dead.clear(); this.dead.add(m.s); if (o?.s === m.s) this.all.delete(me.u); return; }
    if (o && o.s === m.s && m.q <= o.q || !o && this.all.size >= 20) return; if (!o) this.last = 0; /* người mới: báo lại ngay cho họ thấy mình */ this.all.set(me.u, { me, s: m.s, q: m.q, at: this.now() });
  }
  private async cast(bye = false) { const iv = crypto.getRandomValues(new Uint8Array(12)), b = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await this.key, te.encode(JSON.stringify({ s: this.sid, q: ++this.q, m: this.me, ...bye ? { bye: 1 } : {} })))), o = new Uint8Array(12 + b.length); o.set(iv); o.set(b, 12); this.line.send(o); }
  /** Gọi đều đặn. me là null khi chưa đặt tên: chỉ nhìn, chưa hiện ra. */
  tick(me: Me | null) { if (this.off) return; const now = this.now(), k = JSON.stringify(me); for (const [u, o] of this.all) if (now - o.at > GONE) this.all.delete(u); this.me = me; if (me && (k !== this.sent || now - this.last >= BEAT)) { this.sent = k; this.last = now; void this.cast(); } }
  people(): Me[] { return [...this.all.values()].map(o => o.me).sort((a, b) => a.n.localeCompare(b.n, 'vi') || (a.u < b.u ? -1 : 1)); }
  /** Phòng đang chờ người, mỗi phòng một dòng, lấy tên chủ phòng. */
  rooms(): Me[] { const by = new Map<string, Me>(); for (const p of this.people()) if (p.st === 1 && p.c && (!by.has(p.c) || p.h)) by.set(p.c, p); return [...by.values()]; }
  bye() { if (this.me && !this.off) void this.cast(true); }
  close() { this.bye(); this.off = true; this.all.clear(); setTimeout(() => this.line.close(), 300); }
}
