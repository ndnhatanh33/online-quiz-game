// Kiểm tra bộ câu hỏi và viết lại docs/nguon-cau-hoi.md: npm run questions
// docs/nguon/<chủ đề>.txt: dòng thứ N là nguồn của câu thứ N trong data/<chủ đề>.txt, dạng "link" hoặc "link | ghi chú"; câu không cần link thì ghi một trong các từ ở WORD.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { parse } from '../src/bank.ts'; import { TOPICS } from '../src/rules.ts';
const WORD: Record<string, string> = { 'tính': 'Tự tính hoặc đếm được', 'ghép': 'Emoji tự ghép từ đáp án', 'phổ thông': 'Kiến thức phổ thông', 'bộ câu hỏi': 'Mốc năm đã có nguồn ở câu khác trong bộ' };
let err = 0, sum = 0; const fail = (s: string) => { err++; console.error('LỖI ' + s); }, ids = new Map<string, string>(), topics = new Set<string>(); let doc = '# Nguồn của từng câu hỏi\n\nFile này do `npm run questions` viết ra, đừng sửa tay. Sửa ở `docs/nguon/`.\n';
for (const f of readdirSync('data').filter(f => f.endsWith('.txt'))) {
  const { qs, bad } = parse(readFileSync('data/' + f, 'utf8')); for (const b of bad) fail(f + ' ' + b); const n = [1, 2, 3].map(l => qs.filter(q => q.l === l).length); sum += qs.length;
  if (!qs.length || !TOPICS.includes(qs[0].t)) fail(`${f}: dòng đầu phải là "# Tên chủ đề", một trong: ${TOPICS.join(', ')}`); else topics.add(qs[0].t); if (n.some(x => x < 10)) fail(`${f}: cần ít nhất 10 câu mỗi độ khó, đang có ${n.join('/')}`);
  const s = 'docs/nguon/' + f, src = existsSync(s) ? readFileSync(s, 'utf8').trim().split(/\r?\n/) : []; if (src.length !== qs.length) fail(`${s}: có ${src.length} nguồn cho ${qs.length} câu`); doc += `\n## ${qs[0]?.t ?? f}\n\n| # | Câu hỏi | Đáp án | Nguồn | Ghi chú |\n|---|---|---|---|---|\n`;
  qs.forEach((q, i) => { const [u = '', note = ''] = (src[i] ?? '').split(' | '), calc = WORD[u]; if (!calc && !/^https?:\/\/[^\s|]+\.[^\s|]+$/.test(u)) fail(`${s} dòng ${i + 1}: chưa có nguồn cho "${q.q}"`); doc += `| ${i + 1} | ${q.p ? q.p + ' ' : ''}${q.q} | ${q.k === 2 ? [q.a, ...q.w].join(' → ') : q.a} | ${calc ? calc : `[${new URL(u).hostname.replace(/^www\./, '')}](<${u}>)`} | ${note} |\n`; });
  for (const q of qs) { if (ids.has(q.id)) fail(`${f}: trùng câu "${q.q}" (${ids.get(q.id)})`); ids.set(q.id, f); if (!q.e) fail(`${f}: thiếu giải thích "${q.q}"`); } console.log(`${(qs[0]?.t ?? f).padEnd(16)} ${qs.length} câu (dễ ${n[0]}, vừa ${n[1]}, khó ${n[2]})`);
}
for (const t of TOPICS) if (!topics.has(t)) fail('chưa có câu nào cho chủ đề ' + t); console.log(`Tổng ${sum} câu, ${err} lỗi`); if (!err) writeFileSync('docs/nguon-cau-hoi.md', doc); process.exit(err ? 1 : 0);
