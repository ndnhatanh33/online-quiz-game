// Nói chuyện trong phòng: tiếng đi thẳng giữa các máy qua WebRTC, không qua máy chủ nào và không ghi lại.
// Mic luôn tắt khi vừa vào trang; chỉ bật khi người chơi bấm.
import type { Voice } from './p2p.ts';
export interface Mouth { /** mã máy trong phòng */ peer: string; n: string; /** người đó đang bật mic */ on: boolean }
export class Talk {
  on = false; /** đang chờ người chơi cho phép mic */ asking = false; /** có người đang nói */ hearing = false; private stream: MediaStream | null = null; private room: Voice; private toast: (s: string) => void; private change: () => void; private out = new Map<string, HTMLAudioElement>(); private blocked = false; private since = 0; private told = false; private turn = 0; private who: Mouth[] = [];
  constructor(room: Voice, toast: (s: string) => void, change: () => void) {
    this.room = room; this.toast = toast; this.change = change; const wake = () => { if (this.blocked) { this.blocked = false; for (const a of this.out.values()) this.start(a); } }; for (const e of ['click', 'touchend', 'keydown']) addEventListener(e, wake, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; for (const a of this.out.values()) if (a.paused) this.start(a); if (this.on && this.stream?.getAudioTracks()[0]?.readyState === 'ended') { this.off(); void this.toggle(); } });
  }
  async toggle() {
    if (this.on || this.asking) { this.off(); this.change(); return; } if (!navigator.mediaDevices?.getUserMedia) { this.toast('Trình duyệt này không dùng được mic. Hãy mở link bằng Chrome hoặc Safari.'); return; }
    const turn = ++this.turn; this.asking = true; this.change(); let s: MediaStream; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) {
      if (turn !== this.turn) return; this.asking = false; this.change(); const n = (e as DOMException).name; console.warn('mic', n); this.toast(n === 'NotAllowedError' ? 'Mic đang bị chặn. Cho phép Micro cho trang này trong cài đặt trình duyệt rồi bấm lại.' : n === 'NotFoundError' ? 'Máy này không có mic' : 'Không mở được mic. Có thể app khác đang dùng mic.'); return; }
    if (turn !== this.turn) { for (const t of s.getTracks()) t.stop(); return; } // đã bấm tắt trong lúc chờ
    const t = s.getAudioTracks()[0]; t.contentHint = 'speech'; t.onended = () => { if (this.stream === s && !document.hidden) { this.off(); this.toast('Mic vừa bị ngắt. Bấm lại để nói tiếp.'); this.change(); } }; this.stream = s; this.asking = false; this.on = true; this.since = Date.now(); this.told = false; this.room.send(t); this.change();
  }
  off() { this.turn++; this.asking = this.on = false; this.room.send(null); for (const t of this.stream?.getTracks() ?? []) t.stop(); this.stream = null; }
  /** Đang bật mic mà chưa ai nghe được vì chưa nối thẳng. */
  get waiting() { return this.on && !this.who.some(p => this.room.track(p.peer)); }
  private start(a: HTMLAudioElement) { a.play().catch(e => { if ((e as DOMException).name === 'NotAllowedError' && !this.blocked) { this.blocked = true; this.toast('Bạn chơi đang nói. Chạm màn hình để nghe.'); } }); }
  /** Gọi đều đặn: nối loa cho ai đang bật mic, gỡ loa khi họ tắt. */
  tick(who: Mouth[]) {
    this.who = who; const want = new Map(who.filter(p => p.on).map(p => [p.peer, this.room.track(p.peer)])); let hear = false;
    for (const [k, a] of this.out) if (!want.get(k)) { a.pause(); a.srcObject = null; a.remove(); this.out.delete(k); }
    for (const [k, t] of want) { if (!t) continue; let a = this.out.get(k); if (!a) { a = document.createElement('audio'); a.dataset.voice = k; a.autoplay = true; a.setAttribute('playsinline', ''); document.body.append(a); this.out.set(k, a); } if ((a.srcObject as MediaStream | null)?.getAudioTracks()[0] !== t) { a.srcObject = new MediaStream([t]); this.start(a); } if (this.room.level(k) > .02) hear = true; }
    if (hear !== this.hearing) { this.hearing = hear; this.change(); }
    if (this.waiting && who.length) { if (!this.told && Date.now() - this.since > 15000) { this.told = true; this.toast('Mạng này chưa nối thẳng được nên chưa nói chuyện được. Game vẫn chơi bình thường, hai bạn gọi Zalo tạm nhé.'); } } else this.since = Date.now();
  }
}
