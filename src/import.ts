// Đọc câu hỏi từ Excel: dán các ô đã copy, hoặc chọn file .xlsx. Cột: chủ đề, độ khó, câu hỏi, A, B, C, D, đáp án, giải thích.
import { okQ, qid } from './sync.ts';
import { TOPICS, type Q } from './rules.ts';
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const MOST = 500;
/** Tách bảng dán từ Excel (tab giữa các ô, ô có xuống dòng thì nằm trong dấu nháy kép). */
export function cells(s: string): string[][] {
  const out: string[][] = [[]]; let c = '', q = false, fresh = true; const end = () => { out.at(-1)!.push(c); c = ''; fresh = true; };
  for (let i = 0; i < s.length; i++) { const x = s[i]; if (q) { if (x !== '"') c += x; else if (s[i + 1] === '"') { c += x; i++; } else q = false; } else if (x === '"' && fresh) { q = true; fresh = false; } else if (x === '\t') end(); else if (x === '\n') { end(); out.push([]); } else if (x !== '\r') { c += x; fresh = false; } }
  end(); return out;
}
export function questions(rows: unknown[][]): { qs: Q[]; errors: string[] } {
  const qs: Q[] = [], errors: string[] = [], ids = new Set<string>(), S = (v: unknown) => v == null ? '' : String(v).trim();
  rows.forEach((r, i) => {
    const [t, l, q, a, b, c, d, k, e] = [...Array(9)].map((_, j) => S(r[j])), at = 'Dòng ' + (i + 1) + ': '; if (![t, l, q, a, b, c, d, k, e].some(Boolean) || (i === 0 && plain(q) === 'cau hoi')) return;
    if (qs.length >= MOST) { if (qs.length === MOST && !errors.some(x => x.includes('chỉ nhận'))) errors.push(at + `chỉ nhận tối đa ${MOST} câu, phần sau bị bỏ`); return; }
    if (!q) return void errors.push(at + 'thiếu câu hỏi'); const o = [a, b, c, d]; if (o.some(x => !x)) return void errors.push(at + 'thiếu đáp án ' + 'ABCD'[o.findIndex(x => !x)]);
    const lv = { de: 1, '1': 1, vua: 2, 'trung binh': 2, '2': 2, kho: 3, '3': 3 }[plain(l)]; if (!lv) return void errors.push(at + 'độ khó phải là Dễ, Vừa hoặc Khó');
    let n = /^[a-d]$/i.test(k) ? 'abcd'.indexOf(k.toLowerCase()) : o.findIndex(x => x.toLowerCase() === k.toLowerCase()); if (n < 0) return void errors.push(at + 'cột đáp án phải là A, B, C hoặc D');
    if (q.length > 240) return void errors.push(at + 'câu hỏi dài quá 240 ký tự'); if (o.some(x => x.length > 90)) return void errors.push(at + 'có đáp án dài quá 90 ký tự');
    const x = okQ({ id: qid(q), t: TOPICS.find(p => plain(p) === plain(t)) ?? t, l: lv, q, a: o[n], w: o.filter((_, j) => j !== n), e }); if (!x) return void errors.push(at + 'có hai đáp án giống nhau'); if (ids.has(x.id)) return void errors.push(at + 'trùng câu hỏi ở trên'); ids.add(x.id); qs.push(x);
  });
  return { qs, errors };
}
export async function fromFile(f: File) { const { readSheet } = await import('read-excel-file/browser'); return questions(await readSheet(f) as unknown[][]); }
