// Cấm từ. Lượt i do ghế i%2 tả. Người tả ghi s (kết quả từng thẻ: y đúng, b bỏ qua, x lỡ nói từ cấm), w (gợi ý gõ), l, e. Người đoán ghi w (các lần gõ đoán, dạng "số thẻ:chữ").
import { lines, mix, type Duo, type Rec, type Rules } from './base.ts'; import { plain, same } from './ve.ts'; import { CAM_TXT } from './words.ts';
export const LIMIT = [75000, 60000, 45000], PER = 40; let all: string[][] | null = null; export const cards = () => all ??= lines(CAM_TXT).map(s => s.split('|').map(x => x.trim()));
/** Thẻ thứ c của lượt i. Mỗi lượt có 40 thẻ riêng nên không trùng trong một trận. */
export const card = (d: Duo, i: number, c: number) => mix(cards(), d.seed + 'cam')[(i * PER + c) % cards().length];
/** Câu gợi ý có chứa từ cấm hoặc chính từ cần đoán thì trả về chữ đó. */
export const banned = (s: string, c: string[]) => { const t = ` ${plain(s)} `; return c.find(x => t.includes(` ${plain(x)} `)) ?? ''; };
/** Lần gõ đoán nào đúng với thẻ đang tả. */
export const hit = (d: Duo, i: number, c: number, g: Rec | undefined) => (g?.w ?? []).some(x => { const k = x.indexOf(':'); return +x.slice(0, k) === c && same(x.slice(k + 1), card(d, i, c)[0]); });
export const points = (s = '') => [...s].reduce((n, x) => n + (x === 'y' ? 1 : x === 'x' ? -1 : 0), 0);
export const rules: Rules = { n: () => 6,
  view(d, r) { const n = 6, sc: [number, number] = [0, 0]; let i = 0; for (; i < n; i++) { const p = i % 2, a = r[p][i], b = r[1 - p][i]; sc[p] += points(a?.s); if (a?.e === undefined || !a.n || !b?.n) { const st = a?.e !== undefined ? 'show' : a?.s === undefined ? 'pick' : 'play'; return { i, n, st, own: st === 'play' ? p : -1, ms: LIMIT[d.lv], sc, wait: st === 'show' ? [0, 1].filter(k => !r[k][i]?.n) : [p] }; } } return { i: n, n, st: 'end', own: -1, ms: 0, sc, wait: [] }; },
  late: () => ({ e: 1 }) };
