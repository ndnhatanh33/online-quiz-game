// Mã phòng 6 ký tự: chỉ dùng để xin mã dài. Phòng vẫn mã hoá bằng mã dài như khi vào bằng link.
// Hai máy gặp nhau ở một chủ đề sinh từ mã ngắn. Máy vào gửi khoá công khai dùng một lần, chủ phòng trả mã dài đã khoá bằng khoá chung ECDH.
// Ai ghi lại gói tin rồi sau này dò ra mã ngắn thì vẫn không mở được mã dài.
/** 31 ký tự dễ đọc: bỏ 0 O 1 I L */ export const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
/** mã sống bao lâu */ export const LIFE = 15 * 60000;
const DAY = 86400000, SPIN = 300000, te = new TextEncoder(), td = new TextDecoder();
export const shortCode = () => { let s = ''; while (s.length < 6) { const [b] = crypto.getRandomValues(new Uint8Array(1)); if (b < 248) s += ABC[b % 31]; } return s; };
export const okShort = (s: unknown): s is string => typeof s === 'string' && s.length === 6 && [...s].every(c => ABC.includes(c));
/** Người chơi gõ gì cũng nhận: chữ thường, khoảng trắng, gạch nối, hoặc dán cả link. */
export function tidy(s: string): { long?: string; short?: string } {
  const l = s.match(/[#&]r=([\w-]{22})(?![\w-])/); if (l) return { long: l[1] }; const c = s.toUpperCase().replace(/[\s.\-–]/g, ''); return okShort(c) ? { short: c } : {};
}
const b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)), raw = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const cat = (a: Uint8Array, b: Uint8Array) => { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
const aes = (k: Uint8Array) => crypto.subtle.importKey('raw', k as BufferSource, 'AES-GCM', false, ['encrypt', 'decrypt']);
const seal = async (k: CryptoKey, m: string) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return cat(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, te.encode(m)))); };
const unseal = async (k: CryptoKey, b: Uint8Array) => td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)));
/** Cố ý tính chậm để khó dò mã; ngày nằm trong muối nên không dùng lại được bảng tính sẵn. */
export async function meet(code: string, day: number) {
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('ttp-ma/' + day), iterations: SPIN }, await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']), 352));
  return { topic: 'ma-' + [...b.slice(0, 12)].map(v => v.toString(16).padStart(2, '0')).join(''), key: b.slice(12) };
}
const pairKeys = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']) as Promise<CryptoKeyPair>, pub = async (k: CryptoKeyPair) => b64(new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey)));
const share = async (mine: CryptoKeyPair, his: string, key: Uint8Array) => { const p = await crypto.subtle.importKey('raw', raw(his) as BufferSource, { name: 'ECDH', namedCurve: 'P-256' }, false, []), s = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: p }, mine.privateKey, 256)); return aes(new Uint8Array(await crypto.subtle.digest('SHA-256', cat(s, key)))); };

/** Đường truyền: nghe một chủ đề, gọi up mỗi khi nối được. */
export type Wire = (topic: string, on: (p: Uint8Array) => void, up: () => void) => { send(p: Uint8Array): void; close(): void };
/** Chủ phòng: chờ người gõ mã rồi trả mã dài. Trả về hàm ngừng nghe. */
export function lend(wire: Wire, short: string, long: string, now = Date.now): () => void {
  const till = now() + LIFE; let off = false, line: ReturnType<Wire> | null = null; const done = new Map<string, Promise<Uint8Array | null>>();
  void (async () => {
    const m = await meet(short, Math.floor(now() / DAY)), k = await aes(m.key); if (off) return;
    line = wire(m.topic, async p => {
      if (off || now() > till || p.length > 600) return; let q: any; try { q = JSON.parse(await unseal(k, p)); } catch { return; } if (q?.t !== 'xin' || typeof q.k !== 'string' || q.k.length > 100) return;
      if (!done.has(q.k)) { if (done.size > 40) return; done.set(q.k, (async () => { try { const me = await pairKeys(), s = await share(me, q.k, m.key); return await seal(k, JSON.stringify({ t: 'day', to: q.k, k: await pub(me), c: b64(await seal(s, long)) })); } catch { return null; } })()); }
      const r = await done.get(q.k); if (r && !off) line?.send(r);
    }, () => {});
  })().catch(e => console.warn('mã phòng', e));
  return () => { off = true; line?.close(); };
}
/** Máy vào: gõ mã, chờ chủ phòng trả mã dài. Không ai trả lời thì null. */
export async function borrow(wire: Wire, short: string, ms = 15000, now = Date.now): Promise<string | null> {
  const t = now(), days = [...new Set([t, t - DAY / 24, t + DAY / 24].map(x => Math.floor(x / DAY)))], me = await pairKeys(), mine = await pub(me), lines: { l: ReturnType<Wire>; hi: () => void }[] = []; let found: (s: string | null) => void = () => {};
  const res = new Promise<string | null>(r => found = r), timer = setTimeout(() => found(null), ms), again = setInterval(() => lines.forEach(x => x.hi()), 1500); let end = false; void res.then(() => end = true);
  try {
    for (const d of days) { const m = await meet(short, d), k = await aes(m.key); if (end) break;
      const hi = () => void seal(k, JSON.stringify({ t: 'xin', k: mine })).then(p => { if (!end) l.send(p); });
      const l = wire(m.topic, async p => { if (end || p.length > 900) return; try { const q = JSON.parse(await unseal(k, p)); if (q?.t !== 'day' || q.to !== mine || typeof q.k !== 'string' || typeof q.c !== 'string') return; const c = await unseal(await share(me, q.k, m.key), raw(q.c)); if (/^[\w-]{22}$/.test(c)) found(c); } catch { /* sai mã hoặc rác */ } }, hi); lines.push({ l, hi }); }
    return await res;
  } finally { clearTimeout(timer); clearInterval(again); lines.forEach(x => x.l.close()); }
}
