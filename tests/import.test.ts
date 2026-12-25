import test from 'node:test'; import assert from 'node:assert/strict'; import { cells, questions } from '../src/import.ts'; import { parse } from '../src/bank.ts';
const row = (o: Record<number, unknown> = {}) => Object.assign(['lich su', 'Dễ', 'Câu?', 'một', 'hai', 'ba', 'bốn', 'b', 'vì'], o);
test('dán từ Excel: dòng tiêu đề, số, ô xuống dòng, tên chủ đề không dấu', () => {
  const r = questions(cells('Chủ đề\tĐộ khó\tCâu hỏi\tA\tB\tC\tD\tĐáp án\tGiải thích\r\nlich su\tkho\t"Dòng 1\nnói ""này"""\t1\t2\t3\t4\tC\t\r\n\r\n')); assert.deepEqual(r.errors, []); assert.equal(r.qs.length, 1); assert.deepEqual([r.qs[0].t, r.qs[0].l, r.qs[0].q, r.qs[0].a, r.qs[0].w], ['Lịch sử', 3, 'Dòng 1 nói "này"', '3', ['1', '2', '4']]);
});
test('lỗi báo đúng dòng', () => { const r = questions([row(), row({ 7: 'E' }), row({ 1: 'xx' }), row({ 4: '' }), row({ 4: 'MỘT' }), row(), [], row({ 2: '' }), row({ 2: 'x'.repeat(241) }), row({ 2: 'Khác', 7: 'ba' })]); assert.equal(r.qs.length, 2); assert.equal(r.qs[1].a, 'ba'); assert.deepEqual(r.errors.map(e => e.split(':')[0]), ['Dòng 2', 'Dòng 3', 'Dòng 4', 'Dòng 5', 'Dòng 6', 'Dòng 8', 'Dòng 9']); });
test('bộ câu hỏi: dòng hỏng thì báo', () => { const r = parse('# Lịch sử\n1|a?|b|c|d|e|f\n4|a|b|c|d|e|f\n1|a?|b|b|d|e|f\n'); assert.equal(r.qs.length, 1); assert.equal(r.bad.length, 2); });
