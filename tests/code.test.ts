import test from 'node:test'; import assert from 'node:assert/strict'; import { ABC, LIFE, borrow, lend, meet, okShort, shortCode, tidy, type Wire } from '../src/code.ts';
const LONG = 'abcdefghijklmnopqrst_-';
/** Máy chủ MQTT giả; sniff thấy mọi gói. */
const net = () => { const all: { t: string; on: (p: Uint8Array) => void }[] = [], sniff: Uint8Array[] = []; const wire: Wire = (t, on, up) => { const me = { t, on }; all.push(me); setTimeout(up); return { send: p => { sniff.push(p); for (const o of all) if (o.t === t) o.on(p.slice()); }, close: () => { const i = all.indexOf(me); if (i >= 0) all.splice(i, 1); } }; }; return { wire, all, sniff }; };
test('mã 6 ký tự dễ đọc, gõ kiểu nào cũng nhận, dán link cũng được', () => {
  assert.equal(ABC.length, 31); for (let i = 0; i < 500; i++) assert.ok(okShort(shortCode()));
  assert.deepEqual(tidy(' k7m-2qx '), { short: 'K7M2QX' }); assert.deepEqual(tidy('k7m 2qx'), { short: 'K7M2QX' });
  assert.deepEqual(tidy('Vào chơi nè https://x.vn/game/#r=' + LONG + ' nha'), { long: LONG });
  for (const s of ['', 'K7M2Q', 'K7M2QXX', 'K0M2QX', 'https://x.vn/#r=ngan', 'https://x.vn/#r=' + LONG + 'a']) assert.deepEqual(tidy(s), {}, s);
});
test('mã đúng thì nhận đúng mã dài; nhiều người cùng xin; xong thì không còn ai nghe', async () => { const n = net(), stop = lend(n.wire, 'K7M2QX', LONG); assert.deepEqual(await Promise.all([borrow(n.wire, 'K7M2QX'), borrow(n.wire, 'K7M2QX')]), [LONG, LONG]); stop(); assert.equal(n.all.length, 0); });
test('sai mã, chủ phòng đã ngừng, hoặc mã hết hạn thì không vào được', async () => {
  const n = net(); let t = Date.now(); const stop = lend(n.wire, 'K7M2QX', LONG, () => t); await new Promise(r => setTimeout(r, 700)); assert.equal(await borrow(n.wire, 'K7M2QY', 1500), null);
  t += LIFE + 1; assert.equal(await borrow(n.wire, 'K7M2QX', 1500), null); t -= LIFE; assert.equal(await borrow(n.wire, 'K7M2QX', 5000), LONG); stop(); assert.equal(await borrow(n.wire, 'K7M2QX', 1500), null); assert.equal(n.all.length, 0);
});
test('mã tạo ngay trước nửa đêm UTC vẫn vào được sau nửa đêm', async () => { const n = net(), mid = 20000 * 86400000, stop = lend(n.wire, 'K7M2QX', LONG, () => mid - 60000); assert.equal(await borrow(n.wire, 'K7M2QX', 8000, () => mid + 60000), LONG); stop(); });
test('gói rác không làm hỏng; biết mã ngắn mà chỉ nghe lén thì không đọc được mã dài', async () => {
  const n = net(), stop = lend(n.wire, 'K7M2QX', LONG), m = await meet('K7M2QX', Math.floor(Date.now() / 86400000)), spy = n.wire(m.topic, () => {}, () => {}); await new Promise(r => setTimeout(r, 700)); spy.send(new Uint8Array(5)); spy.send(new Uint8Array(5000)); assert.equal(await borrow(n.wire, 'K7M2QX'), LONG); stop();
  const k = await crypto.subtle.importKey('raw', m.key, 'AES-GCM', false, ['decrypt']); let day = 0; for (const p of n.sniff) { let s = ''; try { s = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: p.slice(0, 12) }, k, p.slice(12))); } catch { continue; } assert.ok(!s.includes(LONG)); if (s.includes('"day"')) { day++; assert.ok(!atob(JSON.parse(s).c).includes(LONG)); } } assert.ok(day > 0);
});
