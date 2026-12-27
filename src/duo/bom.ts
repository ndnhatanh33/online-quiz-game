// Gỡ bom qua lời nói. Lượt i ghế i%2 cầm bom, ghế kia cầm sách. Cả bom lẫn sách đều sinh từ hạt giống của trận nên không học thuộc được.
// Người cầm bom ghi s (mô-đun nào xong, mỗi ký tự một cái), v (chỗ đang dở của từng mô-đun, cách nhau bằng dấu gạch đứng), x (số lần sai), l, e (1 gỡ được, 0 nổ).
import { hash } from '../rules.ts'; import { mix, type Duo, type Rec, type Rules } from './base.ts';
export const LIMIT = [300000, 300000, 330000], COUNT = [3, 4, 6], STRIKES = 3, TYPES = ['day', 'nut', 'hinh', 'mau', 'chu', 'so', 'mor', 'me'] as const; export type Type = typeof TYPES[number];
export const NAME: Record<Type, string> = { day: 'Dây điện', nut: 'Nút to', hinh: 'Bốn hình', mau: 'Đèn màu', chu: 'Chữ dễ lộn', so: 'Số nhớ', mor: 'Đèn chớp', me: 'Mê cung' };
export const COLOR = ['đỏ', 'xanh dương', 'vàng', 'trắng', 'đen'], WORD = ['NỔ', 'GIỮ', 'BẤM', 'DỪNG'], PAD = ['đỏ', 'xanh dương', 'xanh lá', 'vàng'], TONE = ['ma', 'má', 'mà', 'mả', 'mã', 'mạ', 'la', 'lá', 'là', 'lả', 'lã', 'lạ'];
/** Hình trừu tượng trong bộ icon, khó gọi tên bằng một chữ. */
export const SIGN = ['spiral', 'infinity', 'yin-yang', 'asterisk', 'planet', 'wind', 'command', 'intersect', 'unite', 'exclude', 'radical', 'sigma', 'tree-structure', 'fediverse-logo', 'shuffle', 'recycle', 'circles-three', 'diamonds-four', 'atom', 'waves'];
export const MORSE: Record<string, string> = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', G: '--.', H: '....', I: '..', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', S: '...', T: '-', U: '..-', V: '...-', X: '-..-' }, MWORD = ['MEO', 'CHO', 'BOM', 'SEN', 'MUA', 'TET', 'PHO', 'VOI', 'KEO', 'LAN', 'GAO', 'XOI', 'BAN', 'DEN', 'TIM', 'HOA'];
const n = (s: string, k: number) => Math.floor(hash(s) * k), some = <T,>(a: readonly T[], k: number, s: string) => mix(a, s).slice(0, k);

/* ---------- Sách hướng dẫn: chung cho cả trận ---------- */
export type WRule = { q: 'co' | 'khong' | 'cuoi' | 'hon' | 'le'; c: number; k: number; /** cắt dây thứ mấy, 0 là dây cuối */ cut: number };
export interface Maze { /** hai dấu tròn để nhận ra mê cung */ m: [number, number]; /** các cặp ô thông nhau */ open: Set<string> }
export interface Manual { day: WRule[]; /** chữ, màu: -1 là chạm rồi thả, 0 đến 9 là giữ và thả khi đồng hồ có số đó */ nut: number[][]; hinh: number[][]; /** theo số lần sai: màu chớp thành màu phải bấm */ mau: number[][]; chu: { at: number[]; list: number[][] }; /** bước, số hiện: [kiểu, giá trị]; kiểu 0 vị trí, 1 con số, 2 cùng vị trí như bước, 3 cùng số như bước */ so: [number, number][][]; mor: number[]; me: Maze[] }
export const ME = 6; const edge = (a: number, b: number) => a < b ? a + '-' + b : b + '-' + a;
function maze(s: string): Set<string> { const o = new Set<string>(), seen = new Set([0]), st = [0]; let k = 0; while (st.length) { const c = st.at(-1)!, x = c % ME, y = Math.floor(c / ME), nx = [x > 0 ? c - 1 : -1, x < ME - 1 ? c + 1 : -1, y > 0 ? c - ME : -1, y < ME - 1 ? c + ME : -1].filter(q => q >= 0 && !seen.has(q)); if (!nx.length) { st.pop(); continue; } const q = nx[n(s + k++, nx.length)]; o.add(edge(c, q)); seen.add(q); st.push(q); } return o; }
export function path(m: Maze, a: number, b: number): number[] { const from = new Map([[a, -1]]), q = [a]; for (const c of q) { if (c === b) break; for (const d of [-1, 1, -ME, ME]) if (canGo(m, c, d) && !from.has(c + d)) { from.set(c + d, c); q.push(c + d); } } const out: number[] = []; for (let c = b; c !== -1; c = from.get(c)!) out.unshift(c); return out; }
export const canGo = (m: Maze, c: number, d: number) => c + d >= 0 && c + d < ME * ME && (Math.abs(d) !== 1 || Math.floor(c / ME) === Math.floor((c + d) / ME)) && m.open.has(edge(c, c + d));
const memo = new Map<string, Manual>();
export function manual(d: Duo): Manual {
  const s = d.seed, old = memo.get(s); if (old) return old; if (memo.size > 4) memo.clear();
  const qs = mix(['co', 'khong', 'cuoi', 'hon', 'le'] as const, s + 'dq').slice(0, 4), day = qs.map((q, i) => ({ q, c: n(s + 'dc' + i, 5), k: 1 + n(s + 'dk' + i, 2), cut: n(s + 'dx' + i, 4) })); day.push({ q: 'co', c: -1, k: 0, cut: n(s + 'dz', 4) });
  const spots = mix([...Array(ME * ME).keys()], s + 'mm'), m: Manual = { day, nut: WORD.map((_, w) => PAD.map((_, c) => hash(s + 'n' + w + c) < .45 ? -1 : n(s + 'nn' + w + c, 10))), hinh: [0, 1, 2, 3].map(k => some([...SIGN.keys()], 6, s + 'h' + k)), mau: [0, 1, 2].map(k => mix([0, 1, 2, 3], s + 'm' + k)), chu: { at: TONE.map((_, i) => n(s + 'ca' + i, 6)), list: TONE.map((_, i) => some([...TONE.keys()], 8, s + 'cl' + i)) }, so: [0, 1, 2, 3].map(b => [0, 1, 2, 3].map(x => { const k = n(s + 's' + b + x, b ? 4 : 2); return [k, k < 2 ? 1 + n(s + 'sv' + b + x, 4) : 1 + n(s + 'sw' + b + x, b)] as [number, number]; })), mor: MWORD.map((_, i) => i), me: [0, 1, 2, 3].map(k => ({ m: [spots[k * 2], spots[k * 2 + 1]] as [number, number], open: maze(s + 'me' + k) })) };
  const f = mix(MWORD.map((_, i) => 100 + i * 7 + n(s + 'mo' + i, 6)), s + 'mf'); m.mor = f; memo.set(s, m); return m;
}

/* ---------- Quả bom của từng lượt ---------- */
export interface Mod { t: Type; day?: number[]; nut?: [number, number]; hinh?: number[]; mau?: number[]; chu?: { s: number; b: number[] }; so?: { d: number; b: number[] }[]; mor?: { w: number; o: number[] }; me?: { k: number; a: number; b: number } }
export interface Bomb { sn: string; mods: Mod[] }
export const types = (d: Duo, i: number): Type[] => { const a = mix(TYPES, d.seed + 'ty'), c = COUNT[d.lv]; return [...Array(c)].map((_, k) => a[(i * c + k) % TYPES.length]); };
export function bomb(d: Duo, i: number): Bomb {
  const s = d.seed + 'b' + i, M = manual(d); const L = 'ABCDEGHKLMNPQRSTUVX', sn = [...Array(5)].map((_, k) => k % 2 ? n(s + 'q' + k, 10) : L[n(s + 'q' + k, L.length)]).join('') + n(s + 'qz', 10);
  return { sn, mods: types(d, i).map((t, j): Mod => { const k = s + j; switch (t) {
    case 'day': return { t, day: [...Array(3 + n(k + 'n', 3))].map((_, x) => n(k + 'c' + x, 5)) };
    case 'nut': return { t, nut: [n(k + 'w', 4), n(k + 'c', 4)] };
    case 'hinh': for (let q = 0; ; q++) { const col = n(k + 'k' + q, 4), a = some(M.hinh[col], 4, k + 'h' + q); if (M.hinh.filter(c => a.every(x => c.includes(x))).length === 1) return { t, hinh: a }; }
    case 'mau': return { t, mau: [...Array(4)].map((_, x) => n(k + 'm' + x, 4)) };
    case 'chu': return { t, chu: { s: n(k + 's', 12), b: some([...TONE.keys()], 6, k + 'b') } };
    case 'so': return { t, so: [0, 1, 2, 3].map(x => ({ d: 1 + n(k + 'd' + x, 4), b: mix([1, 2, 3, 4], k + 'b' + x) })) };
    case 'mor': { const w = n(k + 'w', 16); return { t, mor: { w, o: mix([w, ...some([...Array(16).keys()].filter(x => x !== w), 5, k + 'o')], k + 'p') } }; }
    case 'me': { const z = n(k + 'z', 4); let a = 0, b = 0; for (let q = 0; q < 60; q++) { a = n(k + 'a' + q, 36); b = n(k + 'e' + q, 36); const l = path(M.me[z], a, b).length; if (l >= 7 && l <= 15) break; } return { t, me: { k: z, a, b } }; }
  } }) };
}

/* ---------- Lời giải, tính từ sách ---------- */
export const holds = (r: WRule, w: number[], sn: string) => r.c < 0 || (r.q === 'co' ? w.filter(c => c === r.c).length === r.k : r.q === 'khong' ? !w.includes(r.c) : r.q === 'cuoi' ? w.at(-1) === r.c : r.q === 'hon' ? w.filter(c => c === r.c).length > 1 : +sn.at(-1)! % 2 === 1);
/** Dây cần cắt, đếm từ 0. Sách bảo cắt dây thứ mấy mà bom không đủ dây thì cắt dây cuối. */
export const wire = (M: Manual, w: number[], sn: string) => { const r = M.day.find(r => holds(r, w, sn))!; return r.cut && r.cut <= w.length ? r.cut - 1 : w.length - 1; };
export const order = (M: Manual, a: number[]) => M.hinh.find(c => a.every(x => c.includes(x)))!.filter(x => a.includes(x));
export const label = (M: Manual, c: { s: number; b: number[] }) => { const read = c.b[M.chu.at[c.s]]; return M.chu.list[read].find(x => c.b.includes(x))!; };
/** Bốn bước số nhớ: vị trí phải bấm ở từng bước. */
export function steps(M: Manual, so: { d: number; b: number[] }[]): number[] { const pos: number[] = []; so.forEach((x, i) => { const [k, v] = M.so[i][x.d - 1]; pos.push(k === 0 ? v - 1 : k === 1 ? x.b.indexOf(v) : k === 2 ? pos[v - 1] : x.b.indexOf(so[v - 1].b[pos[v - 1]])); }); return pos; }

export const state = (d: Duo, i: number, r: Rec | undefined) => { const c = COUNT[d.lv], v = (r?.v ?? '').split('|'); return { done: [...Array(c)].map((_, k) => r?.s?.[k] === '1'), at: [...Array(c)].map((_, k) => v[k] ?? ''), x: r?.x ?? 0 }; };
/** Người cầm bom làm một thao tác. act: dây thứ mấy, 'cham', số đang hiện khi thả, hình, màu, chữ, vị trí, tần số hay hướng đi. Trả về phần ghi mới, ok là đúng, sai hay đang dở. */
export function press(d: Duo, i: number, r: Rec | undefined, k: number, act: string | number): { r: Rec; ok: 'ok' | 'sai' | 'tiep' } {
  const s = state(d, i, r), M = manual(d), B = bomb(d, i), m = B.mods[k]; if (!m || s.done[k] || r?.e !== undefined) return { r: r ?? {}, ok: 'tiep' }; let at = s.at[k], ok: 'ok' | 'sai' | 'tiep' = 'sai'; const a = Number(act);
  if (m.t === 'day') ok = a === wire(M, m.day!, B.sn) ? 'ok' : 'sai';
  else if (m.t === 'nut') { const w = M.nut[m.nut![0]][m.nut![1]]; ok = w < 0 ? act === 'cham' ? 'ok' : 'sai' : act !== 'cham' && String(act).includes(String(w)) ? 'ok' : 'sai'; }
  else if (m.t === 'hinh') { const o = order(M, m.hinh!), j = at.length; if (o[j] === a) { at += 'x'; ok = j === 3 ? 'ok' : 'tiep'; } else at = ''; }
  else if (m.t === 'mau') { const [q, p] = (at || '0,0').split(',').map(Number); if (M.mau[Math.min(2, s.x)][m.mau![p]] === a) { if (p < q + 1) at = `${q},${p + 1}`; else at = `${q + 1},0`; ok = p >= q + 1 && q === 2 ? 'ok' : 'tiep'; } else at = `${q},0`; }
  else if (m.t === 'chu') ok = a === label(M, m.chu!) ? 'ok' : 'sai';
  else if (m.t === 'so') { const j = at.length; if (steps(M, m.so!)[j] === a) { at += 'x'; ok = j === 3 ? 'ok' : 'tiep'; } else at = ''; }
  else if (m.t === 'mor') ok = a === M.mor[m.mor!.w] ? 'ok' : 'sai';
  else { const z = m.me!, c = at === '' ? z.a : +at; if (canGo(M.me[z.k], c, a)) { at = String(c + a); ok = c + a === z.b ? 'ok' : 'tiep'; } }
  const done = s.done.map((x, j) => x || j === k && ok === 'ok'), x = s.x + (ok === 'sai' ? 1 : 0), v = s.at.map((y, j) => j === k ? at : y).join('|');
  return { r: { ...r, s: done.map(y => +y).join(''), v, x, ...(done.every(Boolean) ? { e: 1 } : x >= STRIKES ? { e: 0 } : {}) }, ok };
}
export const points = (d: Duo, r: Rec | undefined) => r?.e === 1 ? 300 + d.lv * 200 + Math.round((r.l ?? 0) / 1000) - (r.x ?? 0) * 50 : 0;
export const rules: Rules = { n: () => 2,
  view(d, r) { const sc: [number, number] = [0, 0]; let i = 0; for (; i < 2; i++) { const p = i % 2, a = r[p][i], b = r[1 - p][i]; sc[p] = points(d, a); if (a?.e === undefined || !a.n || !b?.n) { const st = a?.e !== undefined ? 'show' : a?.a === undefined ? 'pick' : 'play'; return { i, n: 2, st, own: st === 'play' ? p : -1, ms: LIMIT[d.lv], sc, wait: st === 'show' ? [0, 1].filter(k => !r[k][i]?.n) : [p] }; } } return { i: 2, n: 2, st: 'end', own: -1, ms: 0, sc, wait: [] }; },
  late: () => ({ e: 0 }) };
