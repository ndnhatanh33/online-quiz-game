// Nối từ hai tiếng. Cả trận là một lượt: mỗi người ghi w (các từ của mình, chuỗi rỗng là bỏ lượt), v (duyệt từ lạ của bạn: y hoặc n, dấu - là chưa hỏi tới).
import { lines, pickOf, type Duo, type Rec, type Rules } from './base.ts'; import { NOI_TXT } from './words.ts';
export const LIMIT = [30000, 20000, 12000], LIVES = 3; let map: Map<string, string[]> | null = null;
/** Đưa về một kiểu bỏ dấu, để "hòa" và "hoà" là một. */
export const canon = (s: string) => s.normalize('NFC').toLowerCase().replace(/[^\p{L} ]/gu, ' ').replace(/\s+/g, ' ').trim().split(' ').map(w => { const m = /^(.*?)(o|u)([\u0300\u0301\u0303\u0309\u0323])(a|e|y)$/.exec(w.normalize('NFD').replace(/([aeyou])(\u0302|\u0306|\u031b)([\u0300\u0301\u0303\u0309\u0323])/g, '$1$2$3')); return m && !(m[2] === 'u' && m[4] === 'a') ? (m[1] + m[2] + m[4] + m[3]).normalize('NFC') : w; }).join(' ');
export const dict = () => map ??= new Map(lines(NOI_TXT).map(l => { const [h, t] = l.split(':'); return [canon(h), t.trim().split(' ').map(canon)]; }));
export const known = (w: string) => { const [a, b] = w.split(' '); return !!dict().get(a)?.includes(b); };
/** Từ mở đầu: tiếng sau phải còn nối được nhiều từ. */
let opens: string[] | null = null; const seeds = () => opens ??= [...dict()].flatMap(([h, t]) => t.filter(x => (dict().get(x)?.length ?? 0) >= 5).map(x => h + ' ' + x));
export interface Turn { k: number; p: number; w: string; /** ok hợp lệ, no hỏng (hết giờ hoặc bị bác), hoi đang chờ bạn duyệt */ st: 'ok' | 'no' | 'hoi' }
export interface Chain { turns: Turn[]; lives: [number, number]; /** từ phải nối vào */ from: string; /** lượt thứ mấy, ghế nào */ k: number; p: number; ask: Turn | null }
/** Dựng lại cả chuỗi từ hai phần ghi. */
export function chain(d: Duo, r: [Rec[], Rec[]]): Chain {
  const turns: Turn[] = [], lives: [number, number] = [LIVES, LIVES]; let from = pickOf(seeds(), d.seed + 'noi0'), k = 0; for (; k < 400 && lives[0] && lives[1]; k++) { const p = k % 2, j = k >> 1, w = r[p][0]?.w?.[j]; if (w === undefined) break; const c = canon(w), v = r[1 - p][0]?.v?.[j], st = !c || refuse(turns, from, c) ? 'no' : known(c) || v === 'y' ? 'ok' : v === 'n' ? 'no' : 'hoi', t: Turn = { k, p, w: c, st }; turns.push(t); if (st === 'hoi') return { turns, lives, from, k, p, ask: t }; if (st === 'ok') from = c; else { lives[p]--; from = pickOf(seeds(), d.seed + 'noi' + (k + 1)); } }
  return { turns, lives, from, k, p: k % 2, ask: null };
}
/** Vì sao từ này không dùng được, rỗng là được. */
export function refuse(turns: Turn[], from: string, c: string): string { const s = c.split(' '); return s.length !== 2 ? 'Cần đúng hai tiếng' : s[0] !== from.split(' ')[1] ? `Phải bắt đầu bằng “${from.split(' ')[1]}”` : c === from || turns.some(t => t.st === 'ok' && t.w === c) ? 'Từ này dùng rồi' : ''; }
export const nexts = (turns: Turn[], from: string) => { const h = from.split(' ')[1]; return (dict().get(h) ?? []).map(x => h + ' ' + x).filter(w => !refuse(turns, from, w)); };
export const rules: Rules = { n: () => 1,
  view(d, r) { const c = chain(d, r), end = !c.lives[0] || !c.lives[1], sc = [0, 1].map(p => c.turns.filter(t => t.p === p && t.st === 'ok').length) as [number, number]; return { i: 0, n: 1, st: end ? 'end' : 'play', own: end || c.ask ? -1 : c.p, ms: LIMIT[d.lv], sc, wait: end ? [] : [c.ask ? 1 - c.p : c.p], tk: 'n' + c.k }; },
  late: (d, r) => { const c = chain(d, r); return { w: [...(r[c.p][0]?.w ?? []), ''] }; } };
