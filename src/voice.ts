// Nói chuyện trong phòng. Nối thẳng được thì tiếng đi bằng WebRTC; không được, hoặc nối mà câm, thì đi qua MQTT (đã mã hoá). Không ghi lại.
// Mic luôn tắt khi vừa vào trang; chỉ bật khi người chơi bấm. Mỗi người chỉ được phát qua một đường, phát cả hai thì thành tiếng lặp.
import type { Line, Link, Voice } from './p2p.ts'; import { Clock, Down, Echo, FRAME, Gate, Jitter, Packer, START, Speech, rms, unpackVoice, up, type Mode } from './voice-relay.ts'; import { audio } from './sound.ts';
export interface Mouth { /** mã máy trong phòng */ peer: string; n: string; /** người đó đang bật mic */ on: boolean; /** người đó nhờ gửi tiếng qua MQTT */ want?: boolean; /** đếm số lần người đó nghe vọng */ echo?: number }
/** Một người đang nói: loa, đường tiếng và bộ đệm của họ. */
interface Ear { a: HTMLAudioElement; relay: boolean; /** lúc bắt đầu chờ tiếng đường thẳng */ since: number; got: number; lost: number; got0: number; lost0: number; fresh: number; good: number; jit: Jitter; dest: MediaStreamAudioDestinationNode | null; mix: GainNode | null; an: AnalyserNode | null; last: number; seq: number; clock: Clock }
const SILENT = 4000, CHUNK = `registerProcessor('tai', class extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(Math.round(sampleRate / 50)); this.n = 0; } process(i) { const x = i[0][0]; if (x) for (const v of x) { this.b[this.n++] = v; if (this.n === this.b.length) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; } })`;
let ready: Promise<void> | null = null, readyFor: AudioContext | null = null; const load = (c: AudioContext) => { if (readyFor !== c || !ready) { readyFor = c; const u = URL.createObjectURL(new Blob([CHUNK], { type: 'text/javascript' })); ready = c.audioWorklet.addModule(u).finally(() => URL.revokeObjectURL(u)); ready.catch(() => { ready = null; }); } return ready; };
const level = (an: AnalyserNode) => { const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); return rms(d); };

export class Talk {
  on = false; /** đang chờ người chơi cho phép mic */ asking = false; /** có người đang nói */ hearing = false; mode: Mode = 'loa'; /** đang giữ nút để nói */ held = false; /** độ to của mic, để vẽ thanh đo */ level = 0; /** số lần nghe tiếng mình dội về */ echoes = 0;
  private stream: MediaStream | null = null; private tx: MediaStreamTrack | null = null; private src: MediaStreamAudioSourceNode | null = null; private tap: AudioWorkletNode | null = null; private room: Voice; private link?: Link; private toast: (s: string) => void; private change: () => void; private out = new Map<string, Ear>(); private blocked = false; private since = 0; private told = false; private turn = 0; private who: Mouth[] = [];
  private gate = new Gate(); private speech = new Speech(); private echo = new Echo(); private bad = 0; private strict = 0; private heardEcho = new Map<string, number>(); private far = 0; private sentTop = 0; private down: Down | null = null; private buf = new Float32Array(FRAME); private fill = 0; private hot = false; private prev: Float32Array | null = null; private talking = false; private packer = new Packer(); private seq = 0; private line: Line | null = null; private idle = 0; private rec: Float32Array[] | null = null; private n = 0; /** đang thu thử, không gửi đi */ testing = false;
  constructor(room: Voice, link: Link | undefined, toast: (s: string) => void, change: () => void) {
    this.room = room; this.link = link; this.toast = toast; this.change = change; const wake = () => { const c = audio(); if (c && c.state !== 'running' && this.busy) void c.resume(); if (this.blocked) { this.blocked = false; for (const e of this.out.values()) this.start(e.a); } }; for (const e of ['click', 'touchend', 'keydown']) addEventListener(e, wake, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; for (const e of this.out.values()) if (e.a.paused) this.start(e.a); if (this.on && this.stream?.getAudioTracks()[0]?.readyState === 'ended') { this.off(); void this.toggle(); } });
    setInterval(() => this.pulse(), 50);
  }
  /** Có ai đang bật mic, kể cả mình. */
  get busy() { return this.on || this.who.some(p => p.on); }
  /** Mình cần người khác gửi tiếng qua MQTT. */
  get want() { return [...this.out.values()].some(e => e.relay); }
  /** Xin mic. Trả về false nếu không được hoặc người chơi đổi ý giữa chừng. */
  private async take(): Promise<boolean> {
    if (!navigator.mediaDevices?.getUserMedia) { this.toast('Trình duyệt này không dùng được mic. Hãy mở link bằng Chrome hoặc Safari.'); return false; }
    const turn = ++this.turn; this.asking = true; this.change(); let s: MediaStream; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) {
      if (turn !== this.turn) return false; this.asking = false; this.change(); const n = (e as DOMException).name; console.warn('mic', n); this.toast(n === 'NotAllowedError' ? 'Mic đang bị chặn. Cho phép Micro cho trang này trong cài đặt trình duyệt rồi bấm lại.' : n === 'NotFoundError' ? 'Máy này không có mic' : 'Không mở được mic. Có thể app khác đang dùng mic.'); return false; }
    if (turn !== this.turn) { for (const t of s.getTracks()) t.stop(); return false; } // đã bấm tắt trong lúc chờ
    const t = s.getAudioTracks()[0]; t.contentHint = 'speech'; t.onended = () => { if (this.stream === s && !document.hidden) { this.off(); this.toast('Mic vừa bị ngắt. Bấm lại để nói tiếp.'); this.change(); } }; this.stream = s; this.asking = false;
    // bản sao để gửi đi: khép cổng chỉ tắt bản sao, bản gốc vẫn đo được độ to
    this.tx = t.clone(); this.tx.enabled = this.mode === 'tai'; this.gate = new Gate(); this.fill = 0; this.prev = null; this.talking = this.hot = false;
    const c = audio(); try { if (!c?.audioWorklet) throw new Error('không có AudioWorklet'); if (c.state !== 'running') void c.resume(); await load(c); if (this.stream !== s) return false; this.down = new Down(c.sampleRate); this.src = c.createMediaStreamSource(s); this.tap = new AudioWorkletNode(c, 'tai'); const mute = c.createGain(); mute.gain.value = 0; this.src.connect(this.tap).connect(mute).connect(c.destination); this.tap.port.onmessage = e => this.chunk(e.data as Float32Array); } catch (e) { console.warn('mic', e); if (this.stream !== s) return false; this.tx.enabled = true; }
    return true;
  }
  private drop() { this.src?.disconnect(); this.tap?.disconnect(); if (this.tap) this.tap.port.onmessage = null; this.src = this.tap = null; this.tx?.stop(); this.tx = null; for (const t of this.stream?.getTracks() ?? []) t.stop(); this.stream = null; this.level = 0; }
  async toggle() { if (this.testing) return; if (this.on || this.asking) { this.off(); this.change(); return; } if (!await this.take()) return; this.on = true; this.since = Date.now(); this.told = false; this.echo.clear(); this.room.send(this.tx); if (this.mode === 'giu') this.toast('Giữ nút mic để nói, thả ra là im. Chạm nhanh để tắt mic.'); this.change(); }
  off() { this.turn++; this.asking = this.on = this.held = false; this.room.send(null); this.drop(); }
  /** Mỗi 20 ms một mẩu tiếng từ mic. */
  private chunk(x: Float32Array) {
    const now = Date.now(), m = rms(x); this.level = Math.max(m, this.level * .85); if (this.rec) this.rec.push(x); if (!this.on || !this.tx || this.testing) return; const open = this.gate.push(m, this.far, now, this.mode, this.held, now < this.strict); if (this.tx.enabled !== open) this.tx.enabled = open; if (open) this.sentTop = Math.max(this.sentTop, m);
    const send = this.line && this.who.some(p => p.want), loud = this.speech.push(m, now) || this.mode === 'giu'; if (open && loud) this.hot = true;
    for (const v of this.down!.push(x)) { this.buf[this.fill++] = open ? v : 0; if (this.fill < FRAME) continue; this.fill = 0; const f = this.buf.slice(); if (send && this.hot) { if (!this.talking && this.prev) { this.post(this.prev, true); this.post(f, false); } else this.post(f, !this.talking); this.talking = true; } else { this.talking = false; this.prev = f; } this.hot = false; }
  }
  private post(f: Float32Array, start: boolean) { const b = this.packer.pack(this.seq++, f); if (start) b[6] |= START; this.line?.send(b); }
  /** Tiếng của người khác tới qua MQTT. */
  private take2(peer: string, b: Uint8Array) {
    const e = this.out.get(peer), c = audio(), p = e?.relay && c?.state === 'running' ? unpackVoice(b) : null; if (!e || !c || !p) return; const now = Date.now(), g = e.jit.push(p.seq, now, p.start); if (!g) return;
    const at = e.clock.place(g.at, now, c.currentTime, g.fresh), y = up(p.x, c.sampleRate, p.seq === e.seq + 1 ? e.last : 0); e.last = p.x[FRAME - 1]; e.seq = p.seq; if (at < c.currentTime) return;
    const o = c.createBuffer(1, y.length, c.sampleRate); o.copyToChannel(y as Float32Array<ArrayBuffer>, 0); const s = c.createBufferSource(); s.buffer = o; s.connect(e.mix!); s.start(at);
  }
  /** Có đường để người này nghe mình không. */
  private reach(p: Mouth) { return p.want ? !!this.line?.ok() : !!this.link?.of(p.peer)?.direct; }
  /** Đang bật mic mà chưa ai nghe được. */
  get waiting() { return this.on && !this.who.some(p => this.reach(p)); }
  private start(a: HTMLAudioElement) { a.play().catch(e => { if ((e as DOMException).name === 'NotAllowedError' && !this.blocked) { this.blocked = true; this.toast('Bạn chơi đang nói. Chạm màn hình để nghe.'); } }); }
  /** 50 ms một lần: độ to bên kia, dò tiếng vọng. */
  private pulse() {
    let far = 0; for (const [k, e] of this.out) far = Math.max(far, e.relay ? e.an ? level(e.an) : 0 : this.room.level(k)); this.far = far; if (!this.on) return; this.echo.push(this.sentTop, far); this.sentTop = 0; if (++this.n % 20) return;
    this.bad = this.echo.score() > .8 ? this.bad + 1 : 0; if (this.bad >= 3) { this.bad = 0; this.echo.clear(); this.echoes++; const n = this.who.find(p => p.on)?.n ?? 'bạn kia'; this.toast(`Tiếng bạn đang dội lại từ máy ${n}. Mình đã báo máy ${n} khép mic bớt.`); this.change(); }
  }
  /** Gọi đều đặn: nối loa cho ai đang bật mic, gỡ loa khi họ tắt, chọn đường cho từng người. */
  tick(who: Mouth[]) {
    this.who = who; const now = Date.now(), c = audio(); let hear = false; if (c && c.state !== 'running' && this.busy && !document.hidden) void c.resume().catch(() => {});
    for (const [k, e] of this.out) if (!who.some(p => p.peer === k && p.on)) { e.a.pause(); e.a.srcObject = null; e.a.remove(); e.mix?.disconnect(); this.out.delete(k); }
    for (const p of who) {
      const was = this.heardEcho.get(p.peer) ?? p.echo ?? 0; this.heardEcho.set(p.peer, p.echo ?? 0); if ((p.echo ?? 0) > was && this.on) { this.strict = now + 60000; this.toast(`${p.n} đang nghe vọng tiếng mình. Bạn nên đeo tai nghe, hoặc vào Menu chọn Bấm giữ để nói.`); }
      if (!p.on) continue; let e = this.out.get(p.peer); if (!e) { const a = document.createElement('audio'); a.dataset.voice = p.peer; a.autoplay = true; a.setAttribute('playsinline', ''); document.body.append(a); e = { a, relay: false, since: now, got: -1, lost: 0, got0: 0, lost0: 0, fresh: 0, good: 0, jit: new Jitter(), dest: null, mix: null, an: null, last: 0, seq: -2, clock: new Clock() }; this.out.set(p.peer, e); }
      const t = this.room.track(p.peer), x = e; if (t) void this.room.stats(p.peer).then(s => { const at = Date.now(); if (!s) return; if (x.got < 0 || s.got < x.got) { x.got0 = s.got; x.lost0 = s.lost; } else if (s.got > x.got) { x.fresh = at; x.good ||= at; } x.got = s.got; x.lost = s.lost; }); if (!t || now - e.fresh > 1200) e.good = 0;
      if (!e.relay && (!t || now - Math.max(e.since, e.fresh) > SILENT)) { e.relay = true; e.jit = new Jitter(); } else if (e.relay && e.good && now - e.good > 2000) { e.relay = false; e.since = now; }
      let s: MediaStreamTrack | undefined; if (e.relay) { if (c && !e.dest) { e.dest = c.createMediaStreamDestination(); e.mix = c.createGain(); e.an = c.createAnalyser(); e.an.fftSize = 1024; e.mix.connect(e.dest); e.mix.connect(e.an); } s = e.dest?.stream.getAudioTracks()[0]; } else s = t ?? undefined;
      if (s && (e.a.srcObject as MediaStream | null)?.getAudioTracks()[0] !== s) { e.a.srcObject = new MediaStream([s]); e.a.dataset.route = e.relay ? 'mqtt' : 'webrtc'; this.start(e.a); } if ((e.relay ? e.an ? level(e.an) : 0 : this.room.level(p.peer)) > .02) hear = true;
    }
    // đường MQTT chỉ mở khi có người cần, thừa 10 giây thì đóng
    if (this.want || this.on && who.some(p => p.want)) { this.idle = now; this.line ??= this.room.line((k, b) => this.take2(k, b)); } else if (this.line && now - this.idle > 10000) { this.line.close(); this.line = null; }
    if (hear !== this.hearing) { this.hearing = hear; this.change(); }
    if (this.waiting && who.length) { if (!this.told && now - this.since > 15000) { this.told = true; this.toast('Chưa nối được đường tiếng, đang thử lại. Game vẫn chơi bình thường.'); } } else this.since = now;
  }
  /** Tình trạng đường tiếng của từng người đang bật mic. ms là độ trễ một chiều ước lượng, -1 là chưa đo được. */
  info() { return this.who.map(p => { const e = this.out.get(p.peer), rtt = this.link?.of(p.peer)?.ms ?? 0, n = e ? e.got - e.got0 + e.lost - e.lost0 : 0, viaLine = e ? e.relay : !!p.want; return { n: p.n, on: p.on, relay: viaLine, ok: e ? e.relay ? !!this.line?.ok() && e.jit.got > 0 : e.fresh > 0 : this.reach(p), ms: viaLine ? this.line?.ms() ? this.line.ms() + (e?.jit.wait ?? 160) + 100 : -1 : rtt ? Math.round(rtt / 2) + 60 : -1, loss: e ? e.relay ? e.jit.loss : n > 0 ? (e.lost - e.lost0) / n : 0 : 0 }; }); }
  /** Thu 3 giây rồi phát lại cho chính mình nghe. Không gửi đi đâu. Trả về độ to cao nhất, -1 là không mở được mic. */
  async hearSelf(step: (s: 'thu' | 'nghe') => void): Promise<number> {
    if (this.testing || this.asking) return -1; const mine = !this.stream; if (mine && !await this.take()) return -1; const c = audio(); if (!c || !this.tap) { if (mine) this.off(); this.change(); return -1; } this.testing = true; step('thu'); if (this.tx) this.tx.enabled = false; this.rec = []; await new Promise(r => setTimeout(r, 3000)); const r = this.rec ?? []; this.rec = null; this.testing = false; if (mine) this.off(); this.change(); if (!r.length) return -1;
    step('nghe'); const x = new Float32Array(r.reduce((n, b) => n + b.length, 0)); let i = 0; for (const b of r) { x.set(b, i); i += b.length; } const o = c.createBuffer(1, x.length, c.sampleRate); o.copyToChannel(x, 0); const s = c.createBufferSource(); s.buffer = o; s.connect(c.destination); s.start(); await new Promise(r => setTimeout(r, x.length / c.sampleRate * 1000)); return Math.max(...r.map(rms));
  }
}
