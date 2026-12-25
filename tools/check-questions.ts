// Kiểm tra bộ câu hỏi: npm run questions
import { readdirSync, readFileSync } from 'node:fs'; import { parse } from '../src/bank.ts'; import { TOPICS } from '../src/rules.ts';
let err = 0, sum = 0; const fail = (s: string) => { err++; console.error('LỖI ' + s); }, ids = new Map<string, string>(), topics = new Set<string>();
for (const f of readdirSync('data').filter(f => f.endsWith('.txt'))) {
  const { qs, bad } = parse(readFileSync('data/' + f, 'utf8')); for (const b of bad) fail(f + ' ' + b); const n = [1, 2, 3].map(l => qs.filter(q => q.l === l).length); sum += qs.length;
  if (!qs.length || !TOPICS.includes(qs[0].t)) fail(`${f}: dòng đầu phải là "# Tên chủ đề", một trong: ${TOPICS.join(', ')}`); else topics.add(qs[0].t); if (n.some(x => x < 10)) fail(`${f}: cần ít nhất 10 câu mỗi độ khó, đang có ${n.join('/')}`);
  for (const q of qs) { if (ids.has(q.id)) fail(`${f}: trùng câu "${q.q}" (${ids.get(q.id)})`); ids.set(q.id, f); if (!q.e) fail(`${f}: thiếu giải thích "${q.q}"`); } console.log(`${(qs[0]?.t ?? f).padEnd(16)} ${qs.length} câu (dễ ${n[0]}, vừa ${n[1]}, khó ${n[2]})`);
}
for (const t of TOPICS) if (!topics.has(t)) fail('chưa có câu nào cho chủ đề ' + t); console.log(`Tổng ${sum} câu, ${err} lỗi`); process.exit(err ? 1 : 0);
