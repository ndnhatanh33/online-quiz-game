// Chơi thử trên trang thật với máy chủ MQTT và WebRTC thật. Hai máy khác nhau cùng chạy file này, một máy ROLE=a, một máy ROLE=b, cùng RUN.
import { createHash } from 'node:crypto'; import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import * as quiz from './quiz.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), { ROLE = 'a', RUN = 'thu', BASE = 'https://ndnhatanh33.github.io/online-quiz-game/', BROKERS = 'broker.emqx.io,broker.hivemq.com,broker-cn.emqx.io' } = process.env, hosts = BROKERS.split(','), wait = +(process.env.MEET ?? 240) * 1000;
const cases = [{ k: 'binh-thuong' }, { k: 'chan-webrtc', rtc: false }, ...hosts.map(h => ({ k: 'chi-' + h, rtc: false, only: h })), { k: 'tai-lai', reload: true }, { k: 'rot-mang-8s', rtc: false, cut: true }];
const br = await chromium.launch({ args: ['--mute-audio'] }), sleep = ms => new Promise(r => setTimeout(r, ms));
async function run({ k, rtc = true, only, reload, cut }) {
  const t0 = Date.now(), out = { k, role: ROLE, ok: false, brokers: {}, notes: [], errors: [] }, code = createHash('sha256').update(`${RUN}/${k}`).digest('base64url').slice(0, 22), c = await br.newContext({ viewport: { width: 390, height: 780 }, reducedMotion: 'reduce' }); let down = false; const open = new Set();
  try {
    await c.addInitScript(r => { if (!r) { delete window.RTCPeerConnection; return; } const R = window.RTCPeerConnection; window.__pc = []; window.RTCPeerConnection = class extends R { constructor(...a) { super(...a); window.__pc.push(this); } }; }, rtc);
    const p = await c.newPage(); p.setDefaultTimeout(15000); p.on('pageerror', e => out.errors.push(e.message));
    if (only || cut) await p.routeWebSocket(/./, ws => { if (down || only && !ws.url().includes(only)) return ws.close(); const s = ws.connectToServer(); open.add(ws); s.onMessage(m => { if (typeof m !== 'string' && m[0] === 0x90) out.brokers[new URL(ws.url()).host + new URL(ws.url()).pathname] = true; if (!down) ws.send(m); }); ws.onMessage(m => { if (!down) s.send(m); }); });
    else p.on('websocket', w => { const h = new URL(w.url()).host + new URL(w.url()).pathname; out.brokers[h] ??= false; w.on('framereceived', f => { if (typeof f.payload !== 'string' && f.payload[0] === 0x90) out.brokers[h] = true; }); });
    await p.goto(`${BASE}#r=${code}`); await p.fill('#name', 'Máy ' + ROLE.toUpperCase()); await p.click('#join'); await p.waitForFunction(() => document.querySelectorAll('#crew .m').length === 2, null, { timeout: wait }); out.meet = Date.now();
    const see = () => p.evaluate(() => { const q = s => document.querySelector(s), on = s => !q(s).hidden; return { v: on('#end') ? 'end' : on('#game') ? 'game' : 'lobby', show: !!q('.q.w'), hold: q('#hold').textContent, start: !q('#start').disabled && q('#start').textContent, q: q('#q').innerText, free: document.querySelectorAll('.a:not([disabled])').length }; });
    let shown = 0, was = false, done = false, end = Date.now() + 150000, begun = 0; await sleep(3000);
    for (;;) {
      if (Date.now() > end) throw new Error('quá giờ khi đang ở: ' + JSON.stringify(await see())); const s = await see(); if (s.v === 'end') break;
      if (s.v === 'lobby') { if (s.start === 'Cất cánh') await p.click('#start'); await sleep(300); continue; } begun ||= Date.now();
      if (s.show && !was) shown++; was = s.show;
      if (!done && shown === 3 && s.show && (reload ? ROLE === 'b' : cut && ROLE === 'a')) { done = true; const before = await p.locator('.tag b').allInnerTexts(); if (reload) { await p.reload(); await p.waitForSelector('#game:not([hidden])'); await sleep(2500); } else { down = true; for (const w of open) await w.close().catch(() => {}); open.clear(); await sleep(8000); down = false; await sleep(4000); } const after = await p.locator('.tag b').allInnerTexts(); out.notes.push(`tiền trước ${[...before].sort()} / sau ${[...after].sort()}`); if (reload && [...before].sort().join() !== [...after].sort().join()) throw new Error('mất điểm: ' + out.notes); continue; }
      if (s.show && s.hold.startsWith('Tiếp')) await p.click('#hold').catch(() => {}); else if (!s.show && s.free && /^(Chọn|Xếp)/.test(s.hold)) { await quiz.tap(p, (shown + (ROLE === 'a' ? 0 : 1)) % s.free); await p.locator('#hold').focus(); await p.keyboard.press('Enter'); } await sleep(120);
    }
    if ((reload && ROLE === 'b' || cut && ROLE === 'a') && !done) throw new Error('chưa thử được lúc rớt'); await sleep(8000); out.sec = Math.round((Date.now() - begun) / 1000 - 8); out.result = await p.evaluate(() => [...document.querySelectorAll('#facts td')].map(t => t.textContent).join(' ')); out.money = (await p.locator('#fin b').allInnerTexts()).join(' ');
    out.path = !rtc ? 'MQTT' : await p.evaluate(async () => { for (const pc of window.__pc) if (pc.connectionState === 'connected') { const s = [...(await pc.getStats()).values()], x = s.find(v => v.type === 'candidate-pair' && v.nominated && v.state === 'succeeded'), t = i => s.find(v => v.id === i)?.candidateType; return `WebRTC (${t(x?.localCandidateId)} - ${t(x?.remoteCandidateId)})`; } return 'MQTT (WebRTC không nối được)'; });
    if (out.errors.length) throw new Error('lỗi trang: ' + out.errors); out.ok = true;
  } catch (e) { out.error = e.message.split('\n')[0]; } out.total = Math.round((Date.now() - t0) / 1000); await c.close(); return out;
}
const res = await Promise.all(cases.map(run)); mkdirSync('dist-test', { recursive: true }); writeFileSync(`dist-test/online-${ROLE}.json`, JSON.stringify(res, null, 1));
for (const r of res) console.log(r.ok ? 'ĐẠT ' : 'HỎNG', r.k, '|', r.path ?? '', '|', r.sec ?? '-', 'giây |', r.money ?? '', '|', JSON.stringify(r.brokers), r.notes.join(), r.error ?? ''); await br.close(); process.exit(res.every(r => r.ok) ? 0 : 1);
