// Đo tiếng thật sự tới máy bên kia. Trình duyệt test dùng mic giả phát tiếng bíp đều. Dùng chung cho e2e và test trang thật.
const ok = (c, m) => { if (!c) throw new Error(m); };
export const FLAGS = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'];
export const mic = p => p.locator('.vmic:visible').first();
/** Độ lớn cao nhất của tiếng nhận được trong 2,5 giây, -1 nếu không có loa nào đang mở. */
export const loud = p => p.evaluate(async () => { const a = document.querySelector('audio[data-voice]'); if (!a || a.paused || !a.srcObject) return -1; const c = new AudioContext(), n = c.createAnalyser(), d = new Float32Array(n.fftSize); c.createMediaStreamSource(a.srcObject).connect(n); let top = 0; for (let i = 0; i < 50; i++) { await new Promise(r => setTimeout(r, 50)); n.getFloatTimeDomainData(d); for (const x of d) top = Math.max(top, Math.abs(x)); } await c.close(); return top; });
const until = async (p, f, m, ms = 30000) => { const end = Date.now() + ms; let x; do { x = await loud(p); if (f(x)) return x; } while (Date.now() < end); throw new Error(`${m} (đo được ${x})`); };
export const hears = (p, m) => until(p, x => x > .02, m), silent = (p, m) => until(p, x => x < .001, m);
/** Hai người đang ở phòng chờ: bật tắt mic từng bên và cùng lúc. */
export async function both(a, b) {
  ok(await mic(a).getAttribute('aria-pressed') === 'false' && await loud(b) === -1, 'mic không tắt sẵn'); await mic(a).click(); await b.waitForFunction(() => document.querySelector('#toast').textContent.includes('bật mic')); await hears(b, 'b không nghe a'); ok(await loud(a) === -1, 'a nghe tiếng dù b chưa bật');
  await mic(b).click(); await hears(a, 'a không nghe b'); await hears(b, 'b mất tiếng a'); for (const p of [a, b]) await p.waitForFunction(() => document.querySelector('.vmic.live') && !document.querySelector('.vmic.wait')); await mic(a).click(); await silent(b, 'a tắt mic mà b còn nghe'); await hears(a, 'a tắt mic thì mất luôn tiếng b'); await mic(a).click(); await hears(b, 'bật lại không nghe');
}
