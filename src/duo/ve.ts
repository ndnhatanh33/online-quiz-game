// Vẽ hình đoán chữ. Lượt i do ghế i%2 vẽ. Người vẽ ghi a (chọn từ nào) và nét vẽ; người đoán ghi w (các lần đoán), e (số giây đã dùng, -1 là hết giờ).
import { lines, mix, type Duo, type Rec, type Rules } from './base.ts'; import { VE_TXT } from './words.ts';
/** Nét vẽ dài tối đa bao nhiêu ký tự: vừa đủ một bức chi tiết mà vẫn gửi kịp khi mạng yếu. */
export const INK = 9000, LIMIT = [100000, 90000, 80000], PTS = [100, 150, 200];
let all: string[][] | null = null; export const words = () => all ??= [1, 2, 3].map(l => lines(VE_TXT).filter(s => +s[0] === l).flatMap(s => s.slice(s.indexOf('|') + 1).split(',').map(x => x.trim())));
/** Ba từ để chọn: hai từ đúng mức, một từ khó hơn một bậc nếu còn. */
export const choices = (d: Duo, i: number): { t: string; l: number }[] => { const a = mix(words()[d.lv], d.seed + 've'), hi = Math.min(2, d.lv + 1), b = hi === d.lv ? a.slice(40) : mix(words()[hi], d.seed + 'vk'); return [{ t: a[i * 2 % a.length], l: d.lv }, { t: a[(i * 2 + 1) % a.length], l: d.lv }, { t: b[i % b.length], l: hi }]; };
/** Bỏ dấu, chữ hoa và từ chỉ loại để gõ "meo" hay "Con mèo" đều đúng. */
export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const KIND = /^(con|cai|chiec|qua|trai|cay|ngoi|ngon|doi|cu|to|bat|ly|o|hon|giot|bong|dam|tia|nguoi|dong|chau) (?=\S)/, core = (s: string) => plain(s).replace(KIND, '');
export const same = (guess: string, word: string) => { const g = plain(guess), w = plain(word); return !!g && (g === w || core(g) === core(w) || g === core(w)); };
/** Có một tiếng trùng thì nhắc là gần đúng. */
export const near = (guess: string, word: string) => { const w = new Set(core(word).split(' ')); return core(guess).split(' ').some(x => x.length > 1 && w.has(x)); };
/** Gợi ý mở dần: nửa thời gian thì cho biết số chữ, còn một phần tư thì thêm chữ đầu. */
export const hint = (word: string, left: number, ms: number) => left > ms / 2 ? '' : word.split(' ').map(s => (left < ms / 4 ? s[0] : '_') + ' _'.repeat(s.length - 1)).join('   ');
export const wordOf = (d: Duo, i: number, r: Rec | undefined) => r?.a === undefined ? null : choices(d, i)[r.a] ?? null;
export const points = (d: Duo, i: number, draw: Rec | undefined, g: Rec | undefined) => { const w = wordOf(d, i, draw); return w && g?.e !== undefined && g.e >= 0 ? PTS[w.l] + Math.max(0, Math.round((LIMIT[d.lv] / 1000 - g.e))) : 0; };
export const rules: Rules = { n: d => d.lv ? 8 : 6,
  view(d, r) { const n = rules.n(d), sc: [number, number] = [0, 0]; let i = 0; for (; i < n; i++) { const p = i % 2, a = r[p][i], b = r[1 - p][i], ok = b?.e !== undefined; if (ok) { const x = points(d, i, a, b); sc[0] += x; sc[1] += x; } if (!ok || !a?.n || !b?.n) { const st = a?.a === undefined ? 'pick' : ok ? 'show' : 'play'; return { i, n, st, own: st === 'play' ? 1 - p : -1, ms: LIMIT[d.lv], sc, wait: st === 'pick' ? [p] : st === 'play' ? [1 - p] : [0, 1].filter(k => !r[k][i]?.n) }; } } return { i: n, n, st: 'end', own: -1, ms: 0, sc, wait: [] }; },
  late: () => ({ e: -1 }) };
