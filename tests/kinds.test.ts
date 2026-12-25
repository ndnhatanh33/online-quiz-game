// Hai dạng câu mới của Tỷ phú: đoán emoji (k = 1) và sắp xếp (k = 2).
import test from 'node:test'; import assert from 'node:assert/strict'; import { readdirSync, readFileSync } from 'node:fs';
import { PERMS, build, halved, newPlay, options, permOf, right, view, ways, type Match, type Q } from '../src/rules.ts'; import { okPlay, okQ } from '../src/sync.ts'; import { parse } from '../src/bank.ts';
const ps = [{ u: 'a', n: 'A', z: 0 }, { u: 'b', n: 'B', z: 1 }], sort = (i: number): Q => ({ id: 's' + i, t: 'Sắp xếp', l: 1, q: 'Sắp xếp: ' + i, a: 'một', w: ['hai', 'ba', 'bốn'], e: 'x', k: 2 }), mk = (items: Q[]): Match => ({ id: 'm' + items.length, at: 1, ps, base: items.length, items, dares: [] });
const pool = readdirSync('data').flatMap(f => parse(readFileSync('data/' + f, 'utf8')).qs), set = (o: object) => build({ id: 'x', at: 1, ps, count: 10, topics: [], pool, extra: [], only: false, own: {}, dares: [], seen: new Set(), ...o });
test('sắp xếp: đủ 24 cách, đúng một cách được điểm', () => {
  assert.equal(PERMS.length, 24); assert.equal(new Set(PERMS.map(String)).size, 24); PERMS.forEach((p, i) => assert.equal(permOf(p), i)); assert.equal(permOf([0, 1]), -1);
  const m = mk([...Array(40)].map((_, i) => sort(i))), spots = new Set<number>(); for (let i = 0; i < 40; i++) { const k = right(m, i); spots.add(k); assert.deepEqual(PERMS[k].map(p => options(m, i)[p]), ['một', 'hai', 'ba', 'bốn']); assert.deepEqual(halved(m, i, 'a'), []); assert.equal(ways(m.items[i]), 24); } assert.ok(spots.size > 10, 'thứ tự đúng ít thay đổi');
  const one = mk([sort(1)]); for (let n = 0; n < 24; n++) { const v = view(one, new Map([['a', { ...newPlay(), a: { 0: n } }], ['b', { ...newPlay(), a: { 0: (right(one, 0) + 1) % 24 } }]])); assert.equal(v.stage, 'show'); assert.equal(v.rows[0].score > 0, n === right(one, 0)); assert.equal(v.rows[1].score, 0); }
});
test('ngẫu nhiên thì khoảng 1/4 là câu lạ, tắt thì không có câu nào', () => {
  for (const [count, e, s] of [[10, 1, 2], [15, 2, 2], [20, 3, 2]]) for (let r = 0; r < 20; r++) { const m = set({ count }), n = (k?: number) => m.items.slice(0, m.base).filter(q => q.k === k).length; assert.deepEqual([n(1), n(2)], [e, s], `trận ${count} câu`); assert.ok(m.items.slice(m.base).every(q => !q.k)); }
  for (let r = 0; r < 20; r++) assert.ok(set({ plain: true }).items.every(q => !q.k)); assert.ok(set({ topics: ['Sắp xếp'] }).items.every(q => q.k === 2)); assert.ok(set({ topics: ['Đoán emoji'], plain: true }).items.every(q => q.k === 1));
});
test('dữ liệu lạ: dạng câu và lượt trả lời sai bị bỏ', () => {
  const q = { id: 'a', t: 'Lịch sử', l: 1, q: 'c', a: '1', w: ['2', '3', '4'], e: '' }; assert.equal(okQ({ ...q, k: 1, p: '🦁' })?.p, '🦁'); assert.equal(okQ({ ...q, k: 2 })?.k, 2); assert.ok(!okQ({ ...q, k: 7 })?.k); assert.ok(!okQ({ ...q, k: 1, p: 5 })?.k);
  for (const x of [24, -5, 1.5, 'a', 1e9]) { const p = okPlay({ ...newPlay(), a: { 0: x } }).a[0]; assert.ok(p === undefined || p >= -1 && p < 24 && Number.isInteger(p), String(x)); } assert.equal(okPlay({ ...newPlay(), a: { 0: 23 } }).a[0], 23);
});
test('bộ câu: emoji có dãy hình, sắp xếp có bốn mục khác nhau, không lộ thứ tự trong câu hỏi', () => {
  const e = pool.filter(q => q.k === 1), s = pool.filter(q => q.k === 2); assert.ok(e.length >= 100 && s.length >= 80); assert.ok(e.every(q => q.t === 'Đoán emoji' && /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(q.p!) && !/[a-z]/i.test(q.p!))); assert.ok(e.every(q => !q.p!.includes('\u200d')), 'emoji ghép dễ vỡ trên máy cũ');
  assert.ok(s.every(q => q.t === 'Sắp xếp' && q.q.startsWith('Sắp xếp: ') && new Set([q.a, ...q.w]).size === 4)); assert.equal(new Set(e.map(q => q.p)).size, e.length); assert.equal(parse('# Đoán emoji\n1|🦁 // Gì đây?|a|b|c|d|e').qs[0].q, 'Gì đây?');
});
