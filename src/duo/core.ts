// Gom năm trò hai người lại một chỗ và kiểm tra dữ liệu từ máy kia.
import type { Seat } from '../rules.ts'; import { KINDS, type DPlay, type Duo, type Kind, type Rec, type Rules } from './base.ts'; import * as ve from './ve.ts'; import * as bom from './bom.ts'; import * as hieu from './hieu.ts'; import * as cam from './cam.ts'; import * as noi from './noi.ts'; export * from './base.ts'; export { okOwn, OWNQ } from './hieu.ts';
export const RULES: Record<Kind, Rules> = { ve: ve.rules, bom: bom.rules, hieu: hieu.rules, cam: cam.rules, noi: noi.rules };
export const LEVELS: Record<Kind, [string, string, string]> = { ve: ['Dễ, 6 lượt', 'Vừa, 8 lượt', 'Khó, 8 lượt'], bom: ['Dễ, 3 mô-đun', 'Vừa, 4 mô-đun', 'Khó, 6 mô-đun'], hieu: ['10 câu', '16 câu', '20 câu'], cam: ['Dễ, 75 giây', 'Vừa, 60 giây', 'Khó, 45 giây'], noi: ['Dễ, 30 giây', 'Vừa, 20 giây', 'Khó, 12 giây'] };
export const newD = (): DPlay => ({ r: [], k: '' });
const int = (v: unknown, a: number, b: number) => typeof v === 'number' && Number.isFinite(v) ? Math.floor(Math.min(b, Math.max(a, v))) : undefined, str = (v: unknown, n: number) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, ' ').slice(0, n) : undefined;
export const okInk = (v: unknown) => typeof v === 'string' && /^\d{1,2}:[\w;-]*$/.test(v) && v.length <= ve.INK ? v : '';
export function okD(v: unknown): DPlay {
  const o = v && typeof v === 'object' ? v as any : {}, r: Rec[] = []; for (const x of Array.isArray(o.r) ? o.r.slice(0, 24) : []) { const y = x && typeof x === 'object' ? x : {}, z: Rec = {}, f: [keyof Rec, number, number][] = [['a', 0, 99], ['e', -1, 1e6], ['l', 0, 1e6], ['n', 0, 1], ['x', 0, 99]]; for (const [k, a, b] of f) { const q = int(y[k], a, b); if (q !== undefined) (z as any)[k] = q; } const s = str(y.s, 200), t = str(y.v, 400); if (s !== undefined) z.s = s; if (t !== undefined) z.v = t; if (Array.isArray(y.w)) z.w = y.w.slice(0, 200).map((q: unknown) => str(q, 60) ?? ''); r.push(z); }
  return { r, k: okInk(o.k) };
}
export function okDuo(v: unknown, seat: (p: unknown) => Seat | null, ver: string): Duo | null {
  const o = v && typeof v === 'object' ? v as any : null; if (!o || o.b !== ver || !KINDS.includes(o.k) || typeof o.id !== 'string' || !/^[\w-]{1,24}$/.test(o.id) || typeof o.seed !== 'string' || !/^[\w-]{1,40}$/.test(o.seed) || !Number.isFinite(o.at)) return null;
  const ps = (Array.isArray(o.ps) ? o.ps : []).slice(0, 2).map(seat); if (ps.length !== 2 || !ps[0] || !ps[1] || ps[0].u === ps[1].u) return null;
  return { b: o.b, id: o.id, at: o.at, k: o.k, lv: int(o.lv, 0, 2) ?? 1, seed: o.seed, ps: ps as [Seat, Seat], q: (Array.isArray(o.q) ? o.q.slice(0, 40) : []).map((x: unknown) => hieu.okOwn(x)).filter((x: string[] | null): x is string[] => !!x) };
}
