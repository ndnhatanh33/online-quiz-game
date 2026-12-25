// Bộ câu hỏi có sẵn: data/*.txt, mỗi dòng một câu:  độ khó | câu hỏi | đáp án đúng | sai | sai | sai | giải thích
import type { Q } from './rules.ts';
import { okQ, qid } from './sync.ts';
/** "🦁👑 // Phim nào đây?" là câu đoán emoji; "Sắp xếp: ..." là câu sắp xếp, bốn đáp án ghi theo đúng thứ tự. */
const kind = (s: string) => { const [p, q] = s.split(' // '); return q ? { q, p, k: 1 } : s.startsWith('Sắp xếp: ') ? { q: s, k: 2 } : { q: s }; };
/** Dòng đầu file là "# Tên chủ đề". */
export function parse(raw: string): { qs: Q[]; bad: string[] } {
  const qs: Q[] = [], bad: string[] = []; let t = ''; raw.split(/\r?\n/).forEach((s, i) => { s = s.trim(); if (!s) return; if (s[0] === '#') { t ||= s.slice(1).trim(); return; } const c = s.split('|').map(x => x.trim()), q = c.length === 7 && /^[123]$/.test(c[0]) ? okQ({ id: qid(c[1]), t, l: +c[0], ...kind(c[1]), a: c[2], w: c.slice(3, 6), e: c[6] }) : null; if (q) qs.push(q); else bad.push(`dòng ${i + 1}: ${s.slice(0, 60)}`); }); return { qs, bad };
}
