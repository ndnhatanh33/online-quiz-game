// Phòng chơi không cần máy chủ riêng. Lấy từ dự án asphalt-game (src/p2p.ts), đổi cho hợp game đố vui.
// 1. Các máy tìm nhau qua vài máy chủ MQTT công cộng miễn phí. Mọi gói tin đều mã hóa bằng khóa sinh từ mã phòng trong link.
// 2. Tìm thấy rồi thì nối thẳng với nhau bằng WebRTC. Mạng nào không cho nối thẳng (hay gặp ở 4G) thì trạng thái đi tiếp qua MQTT.
export interface PeerLike { peer: string; presence: Readonly<Record<string, unknown>> }
/** Đường chở tiếng qua MQTT, chủ đề và kết nối riêng nên không làm chậm game. on nhận gói của máy khác, có thể trùng. */
export interface Line { send(b: Uint8Array): void; /** một gói của mình đi tới máy chủ rồi về lại mất bao lâu, 0 là chưa đo được */ ms(): number; ok(): boolean; close(): void }
/** Tiếng nói. track và stats chỉ có khi hai máy nối thẳng; line dùng khi không nối thẳng được. */
export interface Voice { /** gắn mic của mình, null là tắt */ send(t: MediaStreamTrack | null): void; /** tiếng của một máy, null nếu chưa nối thẳng */ track(peer: string): MediaStreamTrack | null; /** độ lớn 0 đến 1 */ level(peer: string): number; /** gói tiếng đã nhận và đã mất qua đường nối thẳng */ stats(peer: string): Promise<{ got: number; lost: number } | null>; line(on: (peer: string, b: Uint8Array) => void): Line }
/** Sức khoẻ đường truyền. down: chính máy này rớt mạng. of: st 1 là chập chờn, ms là độ trễ đi về (0 nếu chưa đo được). left: máy kia chủ động thoát. */
export interface Link { down(): boolean; of(peer: string): { st: 0 | 1; ms: number; direct: boolean } | null; left(peer: string): boolean }
export interface RoomLike { voice?: Voice; link?: Link; presence(p: Record<string, unknown>): void; peers(): readonly PeerLike[]; connected(): boolean; via(): string }

const BROKERS: string[] = (import.meta.env?.VITE_BROKERS as string | undefined)?.split(',') ?? ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://broker-cn.emqx.io:8084/mqtt'];
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
/** gói dài hơn mức này thì bỏ */ const BIG = 90000;
const te = new TextEncoder(), td = new TextDecoder(), join = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, b) => n + b.length, 0)); let i = 0; for (const b of a) { o.set(b, i); i += b.length; } return o; };

/* ---------- MQTT 3.1.1 tối giản: nối, nghe một chủ đề, gửi QoS 0 ---------- */
export const str = (s: string) => { const b = te.encode(s); return join(new Uint8Array([b.length >> 8, b.length & 255]), b); };
export const frame = (type: number, ...body: Uint8Array[]) => { const b = join(...body), len: number[] = []; let n = b.length; do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; len.push(d); } while (n); return join(new Uint8Array([type, ...len]), b); };
/** Tách các gói trọn vẹn khỏi luồng byte, trả lại phần còn dở. */
export function unframe(buf: Uint8Array, on: (type: number, body: Uint8Array) => void): Uint8Array {
  for (;;) { let n = 0, k = 1, i = 1; for (; ; i++) { if (i > 4) return new Uint8Array(); if (i >= buf.length) return buf; n += (buf[i] & 127) * k; k *= 128; if (!(buf[i] & 128)) break; } const end = i + 1 + n; if (buf.length < end) return buf; on(buf[0], buf.subarray(i + 1, end)); buf = buf.slice(end); }
}
class Broker {
  ok = false; private ws: WebSocket | null = null; private buf: Uint8Array = new Uint8Array(); private wait = 1000; private ping = 0; private again = 0; private url: string; private topic: string; private on: (p: Uint8Array) => void; private up: () => void;
  constructor(url: string, topic: string, on: (p: Uint8Array) => void, up: () => void) { this.url = url; this.topic = topic; this.on = on; this.up = up; this.open(); }
  private open() {
    this.again = 0; let ws: WebSocket; try { ws = this.ws = new WebSocket(this.url, 'mqtt'); } catch { return; } ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(); let heard = Date.now(); const late = setTimeout(() => { if (!this.ok) ws.close(); }, 9000);
    ws.onopen = () => ws.send(frame(0x10, str('MQTT'), new Uint8Array([4, 2, 0, 40]), str('ttp' + Math.random().toString(36).slice(2, 14))) as BufferSource);
    ws.onmessage = e => { heard = Date.now(); this.buf = unframe(join(this.buf, new Uint8Array(e.data as ArrayBuffer)), (t, b) => {
      if (t >> 4 === 2) { if (b[1]) return ws.close(); ws.send(frame(0x82, new Uint8Array([0, 1]), str(this.topic), new Uint8Array([0])) as BufferSource); } else if (t >> 4 === 9) { this.ok = true; this.wait = 1000; this.up(); }
      else if (t >> 4 === 3) { const n = b[0] << 8 | b[1]; this.on(b.slice(2 + n + (t & 6 ? 2 : 0))); } }); };
    // đường truyền chết mà trình duyệt chưa báo: 12 giây không có trả lời thì nối lại. Trang vừa ngủ dậy thì hỏi lại trước đã.
    let ran = Date.now(); this.ping = window.setInterval(() => { const now = Date.now(), slept = now - ran > 9000; ran = now; if (slept) heard = now; if (now - heard > 12000) ws.close(); else if (ws.readyState === 1) ws.send(new Uint8Array([0xc0, 0])); }, 4000);
    const ping = this.ping; ws.onclose = () => { clearTimeout(late); clearInterval(ping); if (this.ws !== ws) return; this.ok = false; this.again = window.setTimeout(() => this.open(), this.wait); this.wait = Math.min(30000, this.wait * 2); };
  }
  /** Vừa mở lại màn hình hoặc có mạng lại: nối ngay, khỏi đợi hết giờ chờ. */
  kick() { this.wait = 1000; if (this.again) { clearTimeout(this.again); this.open(); } }
  close() { const w = this.ws; this.ws = null; this.ok = false; clearTimeout(this.again); this.again = 0; w?.close(); }
  send(p: Uint8Array) { if (this.ok && this.ws!.readyState === 1 && this.ws!.bufferedAmount < 200000) this.ws!.send(frame(0x30, str(this.topic), p) as BufferSource); }
}

/** Nghe một chủ đề trên mọi máy chủ, dùng cho mã phòng ngắn. */
export function wire(topic: string, on: (p: Uint8Array) => void, up: () => void) {
  const bs = BROKERS.map(u => new Broker(u, 'ttp/' + topic, on, up)), kick = () => { if (document.visibilityState === 'visible') for (const b of bs) b.kick(); }; document.addEventListener('visibilitychange', kick); addEventListener('online', kick);
  return { send: (p: Uint8Array) => { for (const b of bs) b.send(p); }, close: () => { document.removeEventListener('visibilitychange', kick); removeEventListener('online', kick); for (const b of bs) b.close(); } };
}

/** Mã phòng ngẫu nhiên, vừa để tìm nhau vừa để sinh khóa. */
export const newCode = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const okCode = (s: string) => /^[\w-]{22}$/.test(s);
const sha = async (s: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(s)));
export async function secret(code: string) { return { topic: [...(await sha('ttp-topic/' + code)).slice(0, 12)].map(v => v.toString(16).padStart(2, '0')).join(''), key: await sha('ttp-key/' + code) }; }

/* ---------- Phòng ---------- */
interface Msg { f: string; n: number; p?: Record<string, unknown>; to?: string; sdp?: RTCSessionDescriptionInit; sid?: string; bye?: 1 }
interface Other { peer: PeerLike; n: number; at: number; via: number; pc: RTCPeerConnection | null; dc: RTCDataChannel | null; /** kênh tiếng */ au: RTCRtpTransceiver | null; sid: string; dcAt: number; /** đi về, ms */ rtt: number; try: number; fails: number; sig: string }
const GONE = 12000, WEAK = 7000, WEAK_DC = 3000;
export async function p2pRoom(s: { topic: string; key: Uint8Array }): Promise<RoomLike> {
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map(v => v.toString(16).padStart(2, '0')).join(''), key = await crypto.subtle.importKey('raw', s.key as BufferSource, 'AES-GCM', false, ['encrypt', 'decrypt']), all = new Map<string, Other>(), dead = new Set<string>(); let mine: Record<string, unknown> = {}, n = 0, dirty = false, lastAll = 0, echo = Date.now(), ran = echo, beat = 0;
  const seal = async (m: Msg) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return join(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(m))))); };
  const open = async (b: Uint8Array): Promise<Msg | null> => { if (b.length > BIG * 3) return null; try { return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)))); } catch { return null; } };   // sai mã phòng hoặc rác: bỏ
  const live = (o: Other) => o.dc?.readyState === 'open';
  const got = (m: Msg, via: number) => {
    if (m?.f === id) { echo = Date.now(); return; /* máy chủ gửi trả tin của chính mình: mạng của mình còn tốt */ }
    if (typeof m?.f !== 'string' || typeof m.n !== 'number' || dead.has(m.f)) return; let o = all.get(m.f); if (m.bye) { if (o) { shut(o); all.delete(m.f); } dead.add(m.f); return; }
    if (!o) { if (all.size > 16) return; o = { peer: { peer: m.f, presence: {} }, n: 0, at: 0, via: 0, pc: null, dc: null, au: null, sid: '', dcAt: 0, rtt: 0, try: 0, fails: 0, sig: '' }; all.set(m.f, o); dirty = true; lastAll = 0; }
    o.at = Date.now(); if (via < 0) o.dcAt = o.at; if (m.p && typeof m.p === 'object' && m.n > o.n) { o.n = m.n; if (via >= 0) o.via = via; o.peer = { peer: m.f, presence: m.p }; } if (m.to === id && m.sdp && m.sid) void signal(o, m);
  };
  const bs = BROKERS.map((u, i) => new Broker(u, 'ttp/' + s.topic, async p => { const m = await open(p); if (m) got(m, i); }, () => { dirty = true; lastAll = 0; }));
  /** kết nối riêng của tiếng nói */ let vl: Broker[] = [];
  const cast = async (m: Msg, only = -1) => { const p = await seal(m); if (only >= 0 && bs[only].ok) bs[only].send(p); else for (const b of bs) b.send(p); };

  /* WebRTC: máy có id nhỏ hơn mời, máy kia trả lời; gom sẵn địa chỉ rồi mới gửi nên chỉ cần 2 tin */
  const shut = (o: Other) => { const { pc, dc } = o; o.pc = o.dc = o.au = null; try { dc?.close(); pc?.close(); } catch { /* đã đóng */ } };
  const make = (o: Other) => { shut(o); const pc = o.pc = new RTCPeerConnection({ iceServers: ICE, bundlePolicy: 'max-bundle' }); pc.onconnectionstatechange = () => { if (o.pc === pc && /failed|closed/.test(pc.connectionState)) shut(o); }; return pc; };
  const chan = (o: Other, dc: RTCDataChannel) => { const on = () => { o.dc = dc; o.dcAt = Date.now(); o.rtt = 0; o.fails = 0; direct(); }; if (dc.readyState === 'open') on(); else dc.onopen = on; dc.onclose = () => { if (o.dc === dc) shut(o); }; dc.onmessage = e => { if (typeof e.data === 'string' && e.data.length < BIG) try { const m = JSON.parse(e.data); if (typeof m.g === 'number' || typeof m.e === 'number') { const now = o.at = o.dcAt = Date.now(); if (typeof m.g === 'number') dc.send(JSON.stringify({ e: m.g })); else { const t = now - m.e; if (t >= 0 && t < 10000) o.rtt = o.rtt ? o.rtt + (t - o.rtt) * .25 : t; } return; } got({ f: o.peer.peer, n: m.n, p: m.p }, -1); } catch { /* rác */ } }; };
  const ready = (pc: RTCPeerConnection) => new Promise<void>(r => { if (pc.iceGatheringState === 'complete') return r(); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') r(); }; setTimeout(r, 1800); });
  // kênh tiếng mở sẵn từ đầu, bật mic chỉ là gắn tiếng vào nên không phải nối lại
  let mic: MediaStreamTrack | null = null; const plug = (o: Other) => { const s = o.au?.sender; if (s && s.track !== mic) s.replaceTrack(mic).catch(e => console.warn('mic', e)); };
  const invite = async (o: Other) => { o.try = Date.now(); o.fails++; try { const pc = make(o), sid = o.sid = Math.random().toString(36).slice(2); chan(o, pc.createDataChannel('s')); o.au = pc.addTransceiver('audio', { direction: 'sendrecv' }); plug(o); await pc.setLocalDescription(await pc.createOffer()); await ready(pc); if (o.pc === pc) await cast({ f: id, n: ++n, to: o.peer.peer, sid, sdp: { type: 'offer', sdp: pc.localDescription!.sdp } }); } catch (e) { console.warn('WebRTC', e); shut(o); } };
  const RTC = typeof RTCPeerConnection !== 'undefined';
  const signal = async (o: Other, m: Msg) => { const tag = m.sid + m.sdp!.type; if (!RTC || o.sig === tag) return; o.sig = tag; try {   // cùng một tin đến qua nhiều máy chủ: chỉ xử lý bản đầu
    if (m.sdp!.type === 'offer') { if (id < o.peer.peer || o.sid === m.sid) return; o.sid = m.sid!; const pc = make(o); pc.ondatachannel = e => chan(o, e.channel); await pc.setRemoteDescription(m.sdp!); const au = pc.getTransceivers().find(t => t.receiver.track.kind === 'audio'); if (au && o.pc === pc) { au.direction = 'sendrecv'; o.au = au; plug(o); } await pc.setLocalDescription(await pc.createAnswer()); await ready(pc); if (o.pc === pc) await cast({ f: id, n: ++n, to: o.peer.peer, sid: m.sid, sdp: { type: 'answer', sdp: pc.localDescription!.sdp } }); }
    else if (o.pc?.signalingState === 'have-local-offer' && o.sid === m.sid) await o.pc.setRemoteDescription(m.sdp!);
  } catch (e) { console.warn('WebRTC', e); } };

  const direct = () => { const t = JSON.stringify({ n: ++n, p: mine }); for (const o of all.values()) if (live(o) && o.dc!.bufferedAmount < 200000) try { o.dc!.send(t); } catch { /* vừa đóng */ } };
  setInterval(() => {
    const now = Date.now(), nap = now - ran; ran = now; if (nap > 2500) { echo += nap; for (const o of all.values()) { o.at += nap; o.dcAt += nap; } } // trang vừa ngủ dậy: đừng vội kết luận ai mất mạng
    if (now - beat > 1000) { beat = now; for (const o of all.values()) if (live(o)) try { o.dc!.send(JSON.stringify({ g: now })); } catch { /* vừa đóng */ } }
    for (const [k, o] of all) { if (now - o.at > GONE) { shut(o); all.delete(k); continue; } if (live(o) && now - o.dcAt > 8000) shut(o); if (RTC && id < k && !live(o) && now - o.try > Math.min(40000, 7000 + o.fails * 4000)) void invite(o); }
    // qua MQTT: báo có mặt 3 giây một lần trên mọi máy chủ; ai chưa nối thẳng được thì gửi ngay khi có thay đổi
    if (now - lastAll > 3000) { lastAll = now; dirty = false; void cast({ f: id, n: ++n, p: mine }); direct(); } else if (dirty) { dirty = false; if ([...all.values()].some(o => !live(o))) void cast({ f: id, n: ++n, p: mine }); }
  }, 80);
  const kick = () => { if (document.visibilityState === 'visible') { for (const b of [...bs, ...vl]) b.kick(); lastAll = 0; } }; document.addEventListener('visibilitychange', kick); addEventListener('online', kick);
  addEventListener('pagehide', e => { if (!e.persisted) void cast({ f: id, n: ++n, bye: 1 }); });
  return {
    voice: { send: t => { mic = t; for (const o of all.values()) { plug(o); if (t && !live(o)) o.fails = 0; } }, track: k => { const o = all.get(k); return o && live(o) && o.au?.currentDirection === 'sendrecv' ? o.au.receiver.track : null; }, level: k => { try { return all.get(k)?.au?.receiver.getSynchronizationSources()[0]?.audioLevel ?? 0; } catch { return 0; } },
      stats: async k => { const o = all.get(k), r = o && live(o) ? o.au?.receiver : null; if (!r) return null; try { let x: { got: number; lost: number } | null = null; (await r.getStats()).forEach(s => { if (s.type === 'inbound-rtp') x = { got: s.packetsReceived ?? 0, lost: s.packetsLost ?? 0 }; }); return x; } catch { return null; } },
      line: on => {
        // HiveMQ không mất gói khi đo, EMQX mất 3 đến 4% nhưng nhanh hơn: gửi cả hai, bên nghe bỏ gói trùng. Server thứ ba chỉ dùng khi thiếu.
        const head = te.encode(id), sent = new Map<string, number>(); for (const b of vl) b.close(); let ms = 0, off = false; const tag = (b: Uint8Array) => b.slice(0, 12).join();
        const vs = vl = [1, 0, 2].filter(i => BROKERS[i]).map(i => new Broker(BROKERS[i], `ttp/${s.topic}/v`, async p => { if (off || p.length > 2000 || p.length < 44) return; const k = tag(p), t = sent.get(k); if (t !== undefined) { sent.delete(k); const d = Date.now() - t; ms = ms ? ms + (d - ms) * .2 : d; return; }
          try { const b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: p.slice(0, 12) as BufferSource, additionalData: te.encode('v') }, key, p.slice(12) as BufferSource)), f = td.decode(b.slice(0, 16)); if (!off && f !== id && !dead.has(f)) on(f, b.slice(16)); } catch { /* rác */ } }, () => {}));
        return { ms: () => Math.round(ms), ok: () => vs.some(b => b.ok), close: () => { off = true; for (const b of vs) b.close(); if (vl === vs) vl = []; },
          send: b => { const iv = crypto.getRandomValues(new Uint8Array(12)), k = iv.join(); sent.set(k, Date.now()); if (sent.size > 60) sent.delete(sent.keys().next().value!); void crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode('v') }, key, join(head, b) as BufferSource).then(c => { const p = join(iv, new Uint8Array(c)); for (const v of vs.filter(v => v.ok).slice(0, 2)) v.send(p); }); } };
      } },
    link: {
      down: () => { const now = Date.now(); return (now - echo > WEAK || !navigator.onLine) && ![...all.values()].some(o => live(o) && now - o.dcAt < WEAK_DC); },
      of: k => { const o = all.get(k), now = Date.now(), direct = !!o && live(o); return o ? { st: direct ? now - o.dcAt > WEAK_DC ? 1 : 0 : now - o.at > WEAK ? 1 : 0, ms: direct ? Math.round(o.rtt) : 0, direct } : null; },
      left: k => dead.has(k),
    },
    connected: () => bs.some(b => b.ok) || [...all.values()].some(live), peers: () => [...all.values()].map(o => o.peer),
    via: () => [...all.values()].some(live) ? 'nối thẳng' : bs.some(b => b.ok) ? 'qua máy chủ trung gian' : 'chưa có kết nối',
    presence: p => { mine = p; dirty = true; direct(); },
  };
}
