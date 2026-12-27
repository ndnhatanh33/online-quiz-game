// Đo tiếng thật sự tới máy bên kia. Trình duyệt test dùng mic giả phát tiếng bíp đều. Dùng chung cho e2e và test trang thật.
const ok = (c, m) => { if (!c) throw new Error(m); };
export const FLAGS = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'];
export const mic = p => p.locator('.vmic:visible').first();
/** Độ lớn cao nhất của tiếng nhận được trong 2,5 giây, -1 nếu không có loa nào đang mở. */
export const loud = p => p.evaluate(async () => { const a = document.querySelector('audio[data-voice]'); if (!a || a.paused || !a.srcObject) return -1; const c = new AudioContext(), n = c.createAnalyser(), d = new Float32Array(n.fftSize); c.createMediaStreamSource(a.srcObject).connect(n); let top = 0; for (let i = 0; i < 50; i++) { await new Promise(r => setTimeout(r, 50)); n.getFloatTimeDomainData(d); for (const x of d) top = Math.max(top, Math.abs(x)); } await c.close(); return top; });
const until = async (p, f, m, ms = 30000) => { const end = Date.now() + ms; let x; do { x = await loud(p); if (f(x)) return x; } while (Date.now() < end); throw new Error(`${m} (đo được ${x}) ${await state(p)}`); };
export const hears = (p, m) => until(p, x => x > .02, m), silent = (p, m) => until(p, x => x < .001, m);
/** Mic giả của hai máy bíp trùng nhịp, khác giọng người thật, nên đo hai chiều thì chọn chế độ Đeo tai nghe. */
export const phones = async p => { await p.click('#lmenu'); await p.click('#mv'); await p.click('#sb [data-m="tai"]'); await p.click('#sx'); };
/** Hai người đang ở phòng chờ: bật tắt mic từng bên và cùng lúc. */
export async function both(a, b) {
  await phones(a); await phones(b);
  ok(await mic(a).getAttribute('aria-pressed') === 'false' && await loud(b) === -1, 'mic không tắt sẵn'); await mic(a).click(); await b.waitForFunction(() => document.querySelector('#toast').textContent.includes('bật mic')); await hears(b, 'b không nghe a'); ok(await loud(a) === -1, 'a nghe tiếng dù b chưa bật');
  await mic(b).click(); await hears(a, 'a không nghe b'); await hears(b, 'b mất tiếng a'); for (const p of [a, b]) await p.waitForFunction(() => document.querySelector('.vmic.live') && !document.querySelector('.vmic.wait')); await mic(a).click(); await silent(b, 'a tắt mic mà b còn nghe'); await hears(a, 'a tắt mic thì mất luôn tiếng b'); await mic(a).click(); await hears(b, 'bật lại không nghe');
}
/** Đang nghe người kia qua đường nào: webrtc hay mqtt. */
export const route = (p, want, ms = 30000) => p.waitForFunction(w => document.querySelector('audio[data-voice]')?.dataset.route === w, want, { timeout: ms });
/** Độ to trung bình của tiếng nhận được trong một khoảng giây. */
export const average = (p, sec) => p.evaluate(async sec => { const a = document.querySelector('audio[data-voice]'); if (!a?.srcObject) return 0; const c = new AudioContext(), n = c.createAnalyser(), d = new Float32Array(n.fftSize); let src = null, s = 0, k = 0, was; for (const end = Date.now() + sec * 1000; Date.now() < end; k++) { if (a.srcObject !== was) { src?.disconnect(); was = a.srcObject; (src = c.createMediaStreamSource(was)).connect(n); } await new Promise(r => setTimeout(r, 40)); n.getFloatTimeDomainData(d); s += d.reduce((x, v) => x + v * v, 0) / d.length; } await c.close(); return Math.sqrt(s / k); }, sec);
/** Mic giả: 'noi' là giọng nói ngắt quãng, 'loa' là phòng im chỉ có tiếng loa của chính máy đó lọt vào sau 120 ms. */
export const fakeMic = kind => `(() => { const kind = '${kind}'; navigator.mediaDevices.getUserMedia = async () => { const c = new AudioContext(), out = c.createMediaStreamDestination(); await c.resume();
  if (kind === 'noi') { const g = c.createGain(); g.gain.value = 0; for (const f of [180, 360, 540, 1200]) { const o = c.createOscillator(), k = c.createGain(); o.type = 'triangle'; o.frequency.value = f; k.gain.value = .22; o.connect(k).connect(g); o.start(); } g.connect(out); let h = 11; const r = () => (h = h * 16807 % 2147483647) / 2147483647; let t = c.currentTime + .2; for (let i = 0; i < 900; i++) { const on = .12 + r() * .35, off = r() < .25 ? .6 + r() * .5 : .05 + r() * .2, v = .35 + r() * .5; g.gain.setTargetAtTime(v, t, .012); g.gain.setTargetAtTime(0, t + on, .015); t += on + off; } }
  else { const d = c.createDelay(1), g = c.createGain(); d.delayTime.value = .12; g.gain.value = .35; d.connect(g).connect(out); let was = null, src = null; setInterval(() => { const s = document.querySelector('audio[data-voice]')?.srcObject; if (s && s !== was) { src?.disconnect(); was = s; (src = c.createMediaStreamSource(s)).connect(d); } }, 100); } return out.stream; }; })();`;

/** Trạng thái loa và bộ âm thanh, in kèm khi test hỏng. */
export const state = p => p.evaluate(async () => { const c = window.__ctx ?? [], a0 = c.map(x => x.currentTime), t = performance.now(); await new Promise(r => setTimeout(r, 1000)); const dt = (performance.now() - t) / 1000, a = document.querySelector('audio[data-voice]'); return JSON.stringify({ loa: a && { paused: a.paused, src: !!a.srcObject, live: a.srcObject?.getAudioTracks()[0]?.readyState, muted: a.srcObject?.getAudioTracks()[0]?.muted, route: a.dataset.route, err: a.error?.message }, ctx: c.map((x, i) => x.state + ' ' + ((x.currentTime - a0[i]) / dt).toFixed(2)).slice(-6), mic: document.querySelector('.vmic:not([hidden])')?.getAttribute('aria-pressed'), said: (window.__said ?? []).slice(-3) }); });
/** Ghi lại mọi bộ âm thanh trang tạo ra để state() đọc được. */
export const watch = () => { const A = window.AudioContext; window.__ctx = []; window.AudioContext = class extends A { constructor(...x) { super(...x); window.__ctx.push(this); } }; };
