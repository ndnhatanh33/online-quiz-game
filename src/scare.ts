// Hù dọa ở phòng kinh dị. Lịch hù sinh từ seed và số ms đã chơi (hai máy dùng chung), nên cả hai cùng thấy một lúc.
// Không máu me, không quá 3 lần chớp mỗi giây, tiếng có mức trần. Máy nào bật "giảm hù dọa" thì chỉ còn phần nhẹ.
import gsap from 'gsap'; import { play } from './sound.ts';
import { plan, type Fright, type Kind } from './rooms/fright.ts';
const GHOST = `<svg viewBox="0 0 300 380"><path d="M150 14C60 14 28 96 34 190c5 80 26 170 40 180 10-60 16-90 76-90s70 30 78 92c18-14 36-100 40-182C272 96 240 14 150 14z" fill="#0a0a0f"/><path d="M150 52c-54 0-82 52-78 120 4 78 36 146 78 146s74-68 78-146c4-68-24-120-78-120z" fill="#dfe6df"/><ellipse cx="114" cy="158" rx="27" ry="35" fill="#07070a"/><ellipse cx="186" cy="158" rx="27" ry="35" fill="#07070a"/><circle cx="118" cy="162" r="5" fill="#fff"/><circle cx="182" cy="162" r="5" fill="#fff"/><path d="M106 238q44-26 88 0-2 62-44 64-42-2-44-64z" fill="#07070a"/><path d="M84 110l44 14M216 110l-44 14" stroke="#8f9a92" stroke-width="7" stroke-linecap="round"/><path d="M92 206q-8 30-2 58M208 206q8 30 2 58" stroke="#a9b5ac" stroke-width="5" fill="none"/><path d="M60 90q24 50 10 160M242 90q-24 50-10 160M104 40q-6 34-24 60M190 36q14 40 34 70" stroke="#0a0a0f" stroke-width="13" fill="none" stroke-linecap="round"/></svg>`;
const SHADE = `<svg viewBox="0 0 120 300"><path d="M60 8c-20 0-28 18-26 40 1 14 6 22 10 27C22 86 14 120 14 170l6 122h80l6-122c0-50-8-84-30-95 4-5 9-13 10-27 2-22-6-40-26-40z" fill="#04050a"/></svg>`;
const WORDS = ['…lại đây…', '…đừng mở cửa…', '…có người sau lưng…', '…ở lại với tôi…', '…đếm lại xem có mấy người…'];
export class Scare {
  private id = ''; private list: Fright[] = []; private i = 0; private box: HTMLElement; private calm: boolean;
  constructor(box: HTMLElement, calm: boolean) { this.box = box; this.calm = calm; }
  /** ms: thời gian đã chơi. soft: máy này xin giảm hù dọa. busy: đang mở bảng chat hay gợi ý thì mặt ma chờ. */
  tick(id: string, seed: number, ms: number, soft: boolean, busy: boolean, mild = false) {
    if (this.id !== id) { this.id = id; this.list = plan(seed, mild); this.i = this.list.findIndex(f => f.at > ms); if (this.i < 0) this.i = this.list.length; }
    const f = this.list[this.i]; if (!f || ms < f.at || busy && f.k === 'face') return; this.i++; if (ms - f.at > 20000) return; this.show(f.k, soft || this.calm, f.at);
  }
  stop() { this.id = ''; this.box.replaceChildren(); }
  private add(cls: string, html = '') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; this.box.append(d); return d; }
  show(k: Kind, soft: boolean, n = 0) {
    this.box.dataset.last = k + (soft ? '-nhe' : ''); if (k === 'knock') return play(soft ? 'tap' : 'knock'); if (k === 'whisper' || soft && k === 'face') { play('whisper'); const d = this.add('hush'); d.textContent = WORDS[Math.floor(n) % WORDS.length]; gsap.fromTo(d, { opacity: 0 }, { opacity: 1, duration: 1.2, yoyo: true, repeat: 1, repeatDelay: 1.2, onComplete: () => d.remove() }); return; }
    if (k === 'flicker' || soft) { play('creak'); const d = this.add('black'); gsap.set(d, { opacity: 0 }); if (soft) gsap.to(d, { opacity: .45, duration: 1, yoyo: true, repeat: 1, onComplete: () => d.remove() }); else gsap.timeline({ onComplete: () => d.remove() }).to(d, { opacity: .85, duration: .12 }).to(d, { opacity: .1, duration: .3 }).to(d, { opacity: .92, duration: .12 }).to(d, { opacity: .92, duration: .7 }).to(d, { opacity: 0, duration: .4 }); return; }
    if (k === 'shadow') { play('creak'); const d = this.add('shade', SHADE), w = this.box.clientWidth; gsap.fromTo(d, { x: -140 }, { x: w + 140, duration: 1.5, ease: 'none', onComplete: () => d.remove() }); return; }
    const d = this.add('black'), g = this.add('ghost', GHOST); play('scream'); navigator.vibrate?.([200, 60, 300]); gsap.set(d, { opacity: .9 }); gsap.timeline({ onComplete: () => { d.remove(); g.remove(); } }).fromTo(g, { scale: .25, opacity: .9 }, { scale: 1.35, duration: .2, ease: 'power3.in' }).to(g, { x: 9, rotation: 2, duration: .05, repeat: 11, yoyo: true }).to([g, d], { opacity: 0, duration: .35 });
  }
}
