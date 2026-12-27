// Hiểu nhau cỡ nào. Lượt i hỏi về ghế i%2: người đó ghi a là câu trả lời thật, người kia ghi a là câu đoán. Hai bên chốt xong mới lật.
import { lines, mix, type Duo, type Rules } from './base.ts'; import { HIEU_TXT } from './words.ts';
export const OWNQ = 10; let all: string[][] | null = null; export const bank = () => all ??= lines(HIEU_TXT).map(s => s.split('|').map(x => x.trim()));
/** Câu tự soạn: câu hỏi và 2 đến 4 lựa chọn khác nhau. */
export function okOwn(v: unknown): string[] | null { if (!Array.isArray(v)) return null; const a = v.slice(0, 5).map(x => typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) : '').filter(Boolean); return a.length >= 3 && new Set(a.slice(1).map(x => x.toLowerCase())).size === a.length - 1 ? a : null; }
/** Câu tự soạn chiếm tối đa một nửa số lượt, còn lại lấy trong kho. */
export const asks = (d: Duo) => { const n = rules.n(d), own = mix(d.q, d.seed + 'ho').slice(0, n / 2); return mix([...own, ...mix(bank(), d.seed + 'hb').slice(0, n - own.length)], d.seed + 'hx'); };
export const ask = (d: Duo, i: number) => { const n = d.ps[i % 2].n; return asks(d)[i].map(s => s.replaceAll('{t}', n)); };
/** Độ ăn ý, phần trăm số lần đoán trúng. */
export const match = (sc: [number, number], n: number) => Math.round((sc[0] + sc[1]) / n * 100);
export const rules: Rules = { n: d => [10, 16, 20][d.lv],
  view(d, r) { const n = rules.n(d), sc: [number, number] = [0, 0]; let i = 0; for (; i < n; i++) { const a = r[i % 2][i], b = r[1 - i % 2][i], both = a?.a !== undefined && b?.a !== undefined; if (both && a!.a === b!.a) sc[1 - i % 2]++; if (!both || !a!.n || !b!.n) return { i, n, st: both ? 'show' : 'play', own: -1, ms: 0, sc, wait: [0, 1].filter(k => both ? !r[k][i]?.n : r[k][i]?.a === undefined) }; } return { i: n, n, st: 'end', own: -1, ms: 0, sc, wait: [] }; },
  late: () => ({}) };
