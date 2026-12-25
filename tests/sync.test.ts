import test from 'node:test'; import assert from 'node:assert/strict';
import { Game, okMatch, okState, okQ, type State } from '../src/sync.ts'; import { right, type Q } from '../src/rules.ts';
const pool: Q[] = [...Array(60)].map((_, i) => ({ id: 'q' + i, t: 'Lịch sử', l: (i % 3 + 1) as 1, q: 'Câu ' + i, a: 'đ', w: ['x', 'y', 'z'], e: '' })), cfg = { t: [], c: 10 };
class Net { t = 1e12; box = new Map<string, any>(); off = new Set<string>(); stores = new Map<string, Map<string, string>>();
  room(id: string) { return { presence: (p: any) => { this.box.set(id, JSON.parse(JSON.stringify(p))); }, peers: () => this.off.has(id) ? [] : [...this.box].filter(([k]) => k !== id && !this.off.has(k)).map(([peer, presence]) => ({ peer, presence })), connected: () => true, via: () => '' }; }
  game(u: string, h = false, z = 0, own: Q[] = []) { const s = this.stores.get(u) ?? new Map(); this.stores.set(u, s); return new Game(this.room(u), { get: k => s.has(k) ? JSON.parse(s.get(k)!) : null, set: (k, v) => { s.set(k, JSON.stringify(v)); } }, { u, n: u.toUpperCase(), z, h, cfg, own, dr: ['thử thách ' + u] }, () => this.t); } }
const run = (n: Net, ...g: Game[]) => { for (let i = 0; i < 6; i++) { n.t += 100; for (const x of g) x.tick(); } }, go = (g: Game) => g.start(pool, [], false, new Set(), []);

test('hai máy chơi hết trận, kết quả giống nhau', () => {
  const n = new Net(), a = n.game('a', true), b = n.game('b'); run(n, a, b); assert.notEqual(a.me.z, b.me.z); assert.equal(b.mine, false); assert.equal(go(b), false); assert.ok(go(a)); run(n, a, b); assert.equal(b.match!.id, a.match!.id); assert.equal(n.box.get('a').m, null, 'máy kia có trận rồi thì thôi gửi');
  for (let i = 0; i < 20 && a.view()!.stage !== 'end'; i++) { const v = a.view()!; a.answer(right(a.match!, v.i), i === 0); run(n, a, b); assert.equal(b.view()!.stage, 'ask'); b.answer(0, false); run(n, a, b); assert.equal(a.view()!.stage, 'show'); a.ready(); b.ready(); run(n, a, b); assert.deepEqual(a.view(), b.view()); }
  assert.equal(a.view()!.stage, 'end'); a.close(); run(n, a, b); assert.equal(b.match, null); assert.ok(go(a)); run(n, a, b); assert.deepEqual(b.me.p.a, {}); assert.equal(b.view()!.i, 0);
});
test('tải lại trang giữa trận vẫn đúng chỗ, kể cả khi cả hai cùng tải lại', () => {
  const n = new Net(); let a = n.game('a', true), b = n.game('b'); run(n, a, b); go(a); run(n, a, b); a.answer(1, true); a.chat('chào'); run(n, a, b); n.box.clear(); a = n.game('a'); b = n.game('b'); run(n, a, b); assert.equal(a.me.p.a[0], 1); assert.equal(a.me.p.d, 0); assert.deepEqual(b.view()!.wait, ['b']); assert.equal(b.log.length, 1); assert.ok(a.me.h);
});
test('rớt mạng: 30 giây mới được bỏ qua, quay lại thì chơi tiếp', () => {
  const n = new Net(), a = n.game('a', true), b = n.game('b'); run(n, a, b); go(a); run(n, a, b); n.off.add('b'); a.answer(0, false); run(n, a, b); assert.equal(a.canSkip('b'), false); n.t += 31000; run(n, a, b); assert.ok(a.canSkip('b')); assert.ok(b.mine === true); a.skip('b'); assert.equal(a.view()!.stage, 'show'); a.ready(); assert.equal(a.view()!.i, 1);
  n.off.clear(); run(n, a, b); assert.deepEqual(a.view(), b.view()); assert.equal(b.view()!.i, 1); assert.equal(a.mine, true);
});
test('người vào giữa trận chỉ xem', () => { const n = new Net(), a = n.game('a', true), b = n.game('b'); run(n, a, b); go(a); run(n, a, b); const c = n.game('c'); run(n, a, b, c); assert.equal(c.match!.id, a.match!.id); assert.equal(c.playing, false); assert.equal(c.answer(1, false), false); });
test('gói cũ đến sau không đè gói mới', () => { const n = new Net(), a = n.game('a', true), b = n.game('b'); run(n, a, b); const old = n.box.get('b'); b.chat('mới'); run(n, a, b); n.box.set('b', old); run(n, a); assert.equal(a.others.get('b')!.s.ch.length, 1); assert.equal(a.log.length, 1); });
test('emoji chỉ nổ một lần, không nổ lại cái cũ', () => { const n = new Net(), a = n.game('a', true), b = n.game('b'); b.event('e', '🔥'); let k = 0; a.onEvent = () => k++; run(n, a, b); assert.equal(k, 0); b.event('e', '😂'); run(n, a, b); assert.equal(k, 1); });
test('dữ liệu rác không làm hỏng máy', () => {
  for (const v of [null, 1, 'x', [], {}, { u: '<b>' }, { u: 'a', p: { a: { x: 9, 1: 77, 2: 3 }, sk: [1, [0, 'b', 5]] }, ch: [[1]], ev: [[1, 'e', '<img>']], own: [{}] }]) { const s = okState(v) as State | null; if (s) { assert.deepEqual(s.p.a, { 2: 3 }); assert.deepEqual([s.p.sk, s.ch, s.ev, s.own], [[], [], [], []]); } }
  for (const v of [null, {}, { id: 'm', ps: [{ u: 'a' }, { u: 'a' }], items: [pool[0]], base: 1 }, { id: 'm', ps: [{ u: 'a' }, { u: 'b' }], items: [{ q: 'x' }], base: 1 }]) assert.equal(okMatch(v), null); assert.equal(okQ({ q: 'a', a: 'Một', w: ['một', 'b', 'c'] }), null);
  const n = new Net(), a = n.game('a', true); n.box.set('z', { s: { u: 'z', n: 5 }, m: { at: 9e15, id: 'x' } }); run(n, a); assert.equal(a.match, null); assert.equal(a.here().length, 2);
});
