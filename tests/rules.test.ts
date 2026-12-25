import test from 'node:test'; import assert from 'node:assert/strict';
import { alike, TOPICS, build, dare, halved, losers, newPlay, options, right, view, type Match, type Play, type Q } from '../src/rules.ts';
const q = (i: number, l: 1 | 2 | 3 = 1, t = 'Lịch sử'): Q => ({ id: 'q' + i, t, l, q: 'Câu ' + i, a: 'đúng' + i, w: ['s1', 's2', 's3'], e: '' });
const ps = [{ u: 'a', n: 'A', z: 0 }, { u: 'b', n: 'B', z: 1 }], mk = (items: any[], base = items.length, p = ps): Match => ({ id: 'm1', at: 1, ps: p, base, items, dares: ['x', 'y', 'z'] });
const P = (m: Match, a: string, o: Partial<Play> = {}): Play => ({ ...newPlay(), a: Object.fromEntries([...a].map((c, i) => [i, c === '+' ? right(m, i) : (right(m, i) + 1) % 4]).filter((_, i) => a[i] !== '.')), ...o });
const V = (m: Match, a: Play, b: Play) => view(m, new Map([['a', a], ['b', b]]));

test('chỉ lật khi đủ người chốt, chỉ qua câu khi đủ người sẵn sàng', () => {
  const m = mk([q(1), q(2)]); let v = V(m, P(m, '+'), P(m, '')); assert.equal(v.stage, 'ask'); assert.deepEqual(v.wait, ['b']); assert.equal(v.rows[0].score, 0);
  v = V(m, P(m, '+'), P(m, '-')); assert.equal(v.stage, 'show'); assert.equal(v.rows[0].score, 100); assert.equal(v.rows[1].score, 0);
  v = V(m, P(m, '+', { r: 1 }), P(m, '-')); assert.deepEqual([v.stage, v.wait], ['show', ['b']]); v = V(m, P(m, '+', { r: 1 }), P(m, '-', { r: 1 })); assert.deepEqual([v.stage, v.i], ['ask', 1]);
});
test('tiền theo độ khó, chuỗi từ câu đúng thứ 3, nhân đôi chỉ một câu', () => {
  const m = mk([q(1), q(2, 2), q(3, 3), q(4, 3)]), v = V(m, P(m, '++++', { r: 4, d: 1 }), P(m, '+-++', { r: 4 })); assert.equal(v.stage, 'end');
  assert.equal(v.rows[0].score, 100 + 400 + 350 + 350); assert.equal(v.rows[1].score, 100 + 300 + 300); assert.equal(v.rows[0].best, 4); assert.deepEqual(v.rows.map(r => r.rank), [1, 2]); assert.deepEqual(losers(v.rows), ['b']);
});
test('người soạn không trả lời câu của mình, không đứt chuỗi', () => {
  const m = mk([q(1), q(2), { ...q(3), by: 'a' }, q(4)]), v = V(m, P(m, '++.+', { r: 4 }), P(m, '--+-', { r: 4 })); assert.deepEqual(v.turns[2].a, undefined); assert.equal(v.rows[0].score, 350); assert.equal(v.rows[1].score, 200);
});
test('bỏ qua người vắng thắng cả khi họ kịp chốt, và không phải chờ họ sẵn sàng', () => {
  const m = mk([q(1), q(2)]); let v = V(m, P(m, '+', { r: 1, sk: [[0, 'b', 0], [0, 'b', 1]] }), P(m, '+')); assert.deepEqual([v.i, v.stage, v.rows[1].score], [1, 'ask', 0]);
  v = V(m, P(m, '+', { r: 1, sk: [[0, 'b', 1]] }), P(m, '+')); assert.deepEqual([v.i, v.rows[1].score], [1, 100]);
});
test('hoà thì chơi câu phụ, phân thắng bại là dừng', () => {
  const m = mk([q(1), q(2, 3), q(3, 3), q(4, 3)], 1); let v = V(m, P(m, '+', { r: 1 }), P(m, '+', { r: 1 })); assert.deepEqual([v.i, v.stage, v.tie], [1, 'ask', true]);
  v = V(m, P(m, '++', { r: 2 }), P(m, '+-', { r: 2 })); assert.equal(v.stage, 'end'); assert.deepEqual(v.rows.map(r => r.rank), [1, 2]);
  v = V(m, P(m, '++++', { r: 4 }), P(m, '++++', { r: 4 })); assert.equal(v.stage, 'end'); assert.deepEqual(v.rows.map(r => r.rank), [1, 1]); assert.deepEqual(losers(v.rows), []);
});
test('câu phụ chỉ dành cho người đang dẫn đầu', () => {
  const p3 = [...ps, { u: 'c', n: 'C', z: 2 }], m = mk([q(1), q(2, 3)], 1, p3), v = view(m, new Map([['a', P(m, '+', { r: 1 })], ['b', P(m, '+', { r: 1 })], ['c', P(m, '-', { r: 1 })]])); assert.deepEqual([v.stage, v.need], ['ask', ['a', 'b']]);
});
test('50:50 bỏ đúng 2 câu sai; đáp án trộn đủ 4', () => { const m = mk([...Array(30)].map((_, i) => q(i))); const at = new Set<number>(); for (let i = 0; i < 30; i++) { const h = halved(m, i, 'a'); assert.equal(h.length, 2); assert.ok(!h.includes(right(m, i))); assert.equal(new Set(options(m, i)).size, 4); assert.equal(options(m, i)[right(m, i)], 'đúng' + i); at.add(right(m, i)); } assert.equal(at.size, 4); });
test('quay thử thách: giống nhau trên mọi máy, lần 2 khác lần 1', () => { const m = mk([q(1)]); assert.equal(dare(m, 'a', 0), ''); assert.ok(m.dares.includes(dare(m, 'a', 1))); assert.notEqual(dare(m, 'a', 1), dare(m, 'a', 2)); });
test('dựng trận: đủ số câu, khó dần, ưu tiên câu mới, câu đố nhau chia đều', () => {
  const pool = ['A', 'B', 'C'].flatMap((t, k) => [...Array(30)].map((_, i) => q(k * 100 + i, (i % 3 + 1) as 1, t))), seen = new Set(pool.filter((_, i) => i % 2).map(x => x.id)), own = { a: [q(901), q(902), q(903)], b: [q(911), q(912)] };
  const m = build({ id: 'x', at: 1, ps, count: 10, topics: [], pool, extra: [], only: false, own, dares: [], seen }); assert.equal(m.base, 14); assert.equal(m.items.length, 17); assert.equal(m.items.filter(i => i.by === 'a').length, 2); assert.equal(m.items.filter(i => i.by === 'b').length, 2);
  const main = m.items.slice(0, 14).filter(i => !i.by); assert.deepEqual(main.map(i => i.l), [1, 1, 1, 1, 2, 2, 2, 3, 3, 3]); assert.ok(!m.items.some(i => seen.has(i.id))); assert.equal(new Set(m.items.map(i => i.id)).size, 17); assert.ok(m.items.slice(14).every(i => i.l === 3));
  const one = build({ id: 'x', at: 1, ps, count: 10, topics: ['B'], pool, extra: [], only: false, own: {}, dares: [], seen: new Set() }); assert.ok(one.items.every(i => i.t === 'B')); assert.equal(one.base, 10);
});
test('ngẫu nhiên: trận 10 câu phối 10 chủ đề khác nhau, trận sau khác trận trước', () => {
  const pool = TOPICS.flatMap((t, k) => [...Array(45)].map((_, i) => q(k * 100 + i, (i % 3 + 1) as 1, t))), go = () => build({ id: 'x', at: 1, ps, count: 10, topics: [], pool, extra: [], only: false, own: {}, dares: [], seen: new Set() }), key = (m: Match) => m.items.map(i => i.id).join();
  const ms = [...Array(20)].map(go); for (const m of ms) assert.equal(new Set(m.items.slice(0, m.base).map(i => i.t)).size, 10); assert.equal(new Set(ms.map(key)).size, 20); assert.equal(new Set(ms.flatMap(m => m.items.map(i => i.t))).size, TOPICS.length);
});
test('bị nhắc đủ lần mà không chốt: tiền về người kia nếu người kia đúng', () => {
  const m = mk([q(1), q(2)]), at = (s: string, sk: [number, string, 0 | 1 | 2][]) => V(m, P(m, s, { sk }), P(m, '')).turns[0];
  assert.deepEqual([at('+', [[0, 'b', 2]]).a.got, at('+', [[0, 'b', 2]]).b.late], [200, true]); assert.equal(at('-', [[0, 'b', 2]]).a.got, 0); assert.equal(at('+', [[0, 'b', 0]]).a.got, 100); assert.equal(at('+', [[0, 'b', 2], [0, 'b', 0]]).a.got, 100, 'mất mạng thì không cộng thêm');
  assert.equal(V(m, P(m, '+', { d: 0, sk: [[0, 'b', 2]] }), P(m, '')).turns[0].a.got, 300, 'x2 chỉ nhân phần của mình');
  const p3 = [...ps, { u: 'c', n: 'C', z: 2 }], t = mk([q(1)], 1, p3), v = view(t, new Map([['a', P(t, '+', { sk: [[0, 'c', 2]] })], ['b', P(t, '+')], ['c', P(t, '')]])); assert.equal(v.turns[0].a.got, 100, 'từ 3 người không chuyển tiền');
});
test('ai đúng và nhanh hơn thì được thêm tiền', () => {
  const m = mk([q(1), q(2)]), at = (s: string, ms: number) => ({ ...P(m, s), ms: { 0: ms } }); let v = V(m, at('+', 3000), at('+', 5000)); assert.deepEqual(v.rows.map(r => r.score), [150, 100]); assert.ok(v.turns[0].a.fast && !v.turns[0].b.fast);
  v = V(m, at('-', 1000), at('+', 9000)); assert.deepEqual(v.rows.map(r => r.score), [0, 150]); v = V(m, at('+', 4000), at('+', 4000)); assert.deepEqual(v.rows.map(r => r.score), [150, 150]); v = V(m, at('-', 1), at('-', 2)); assert.deepEqual(v.rows.map(r => r.score), [0, 0]);
});
test('câu gần giống nhau không ra chung một trận', () => {
  const ps = [{ u: 'a', n: 'A', z: 0 }, { u: 'b', n: 'B', z: 1 }], mk = (i: number, q: string) => ({ id: 'g' + i, t: 'A', l: (i % 3 + 1) as 1, q, a: 'đ', w: ['x', 'y', 'z'] as [string, string, string], e: '' });
  assert.ok(alike('Đội nào vô địch World Cup 2018?', 'Đội nào vô địch World Cup 2026?')); assert.ok(!alike('Thủ đô của Úc là thành phố nào?', 'Ai vẽ bức Đêm đầy sao?'));
  const pool = [...[2010, 2014, 2018, 2022, 2026].map((y, i) => mk(i, `Đội nào vô địch World Cup ${y}?`)), ...[...Array(40)].map((_, i) => mk(i + 5, `chuyện${i} vật${i} người${i}`))];
  for (let k = 0; k < 60; k++) { const m = build({ id: 'x' + k, at: 1, ps, count: 20, topics: [], pool, extra: [], only: false, own: {}, dares: [], seen: new Set() }); assert.equal(m.items.length, 23); assert.ok(m.items.filter(i => i.q.includes('World Cup')).length < 2); }
  const few = build({ id: 'x', at: 1, ps, count: 10, topics: [], pool: pool.slice(0, 5), extra: [], only: false, own: {}, dares: [], seen: new Set() }); assert.equal(few.items.length, 5, 'kho ít thì vẫn lấy');
});
