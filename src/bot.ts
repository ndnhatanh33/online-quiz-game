// Đối thủ máy: một Game thứ hai chạy ngay trong trang, nối với người chơi qua một phòng giả, không dùng mạng.
// Máy chơi đúng luật như người: cùng giới hạn giờ, cùng cách chốt. Nó chỉ biết đáp án theo tỉ lệ ở RATE.
import { ways, LIMIT, losers, right, type Level } from './rules.ts'; import { Mate } from './mate.ts'; import { chain, nexts } from './duo/noi.ts'; import { Game, type Cfg, type Store } from './sync.ts'; import type { PeerLike, RoomLike } from './p2p.ts';

export const BOT = 'may-doi-thu', LEVEL = ['dễ', 'vừa', 'khó'];
/** Tỉ lệ máy trả lời đúng: [câu dễ, câu vừa, câu khó] theo từng mức của máy. */
export const RATE = [[.55, .4, .25], [.75, .6, .45], [.92, .8, .65]];
const THINK = [[5000, 14000], [4000, 11000], [3000, 8000]], NUDGE_AT = [28000, 42000]; // máy chỉ nhắc 2 lần, không phạt người chơi bằng lần 3
const YES = ['Dễ ợt!', 'Máy tính mà lị', 'Lên lên lên 🎈', 'Câu này trúng tủ'], NO = ['Ơ, sai rồi à?', 'Chắc bị lỗi phần mềm', 'Câu này nhường bạn đó', 'Để máy cập nhật lại đã'], TALK = ['Tập trung trả lời đi nào!', 'Máy chỉ giỏi đố vui thôi, chat hơi dở 😅', 'Nói gì thì nói, tiền ai nhiều hơn?', 'Bíp bíp, đang suy nghĩ', 'Câu sau biết liền'], WIN = ['Máy thắng rồi, trận nữa không?', 'Hên thôi, hên thôi 😎'], LOSE = ['Bạn giỏi quá, máy xin phục thù!', 'Thua tâm phục khẩu phục 👏'];

/** Hai đầu của một phòng nằm gọn trong trang. */
export function pair(via: string): [RoomLike, RoomLike] {
  const box: (Record<string, unknown> | null)[] = [null, null], end = (i: number): RoomLike => ({ presence: p => { box[i] = JSON.parse(JSON.stringify(p)); }, peers: () => box[1 - i] ? [{ peer: 'p' + (1 - i), presence: box[1 - i]! } as PeerLike] : [], connected: () => true, via: () => via }); return [end(0), end(1)];
}

export class Bot {
  g: Game; /** phần Thoát tàu */ mate: Mate; private level: () => number; private clock: () => number; private rnd: () => number; private k = ''; private at = 0; private pick = 0; private asked = 0; private born = 0; private todo: { at: number; f: () => void }[] = []; private spoke = 0;
  constructor(room: RoomLike, store: Store, z: number, cfg: Cfg, jo: number, level: () => number, clock: () => number = Date.now, rnd: () => number = Math.random) {
    this.level = level; this.clock = clock; this.rnd = rnd; this.g = new Game(room, store, { u: BOT, n: 'Máy', z, h: false, cfg, own: [], dr: [] }, clock); this.g.me.jo = Math.max(this.g.me.jo, jo + 1); this.mate = new Mate(this.g, rnd);
    this.g.onLine = l => { if (l.u === BOT) return; if (this.g.run) { if (this.g.aboard) this.later(900, () => this.mate.hear(l.s)); } else this.say(TALK, 1200 + this.rnd() * 1800); }; this.g.onEvent = (_u, e) => { if (e[1] === 'n') this.at = Math.min(this.at, this.clock() + 600 + this.rnd() * 1500); else if (this.rnd() < .6) this.later(700 + this.rnd() * 900, () => this.g.event('e', ['😂', '😎', '🔥', '❤️'][this.any(4)])); };
  }
  private any(n: number) { return Math.floor(this.rnd() * n); }
  private later(ms: number, f: () => void) { this.todo.push({ at: this.clock() + ms, f }); }
  /** Nói thưa thôi: cách nhau ít nhất 4 giây. */
  private say(a: string[], ms: number) { const now = this.clock(); if (now - this.spoke < 4000) return; this.spoke = now; this.later(ms, () => this.g.chat(a[this.any(a.length)])); }
  /** Nối từ: máy chỉ dùng từ trong danh sách, từ lạ của người chơi thì máy tin luôn. */
  private chainK = '';
  private chain(now: number) {
    const g = this.g, d = g.duo!; if (d.k !== 'noi' || g.dview()?.st !== 'play') return; const c = chain(d, g.recs()), me = g.seat, k = d.id + '/' + c.k + (c.ask ? 'h' : ''); if (k !== this.chainK) { this.chainK = k; const lv = Math.min(2, Math.max(0, this.level())); this.at = now + (c.ask ? 900 : 1500 + this.rnd() * [6000, 4500, 2500][lv]); this.asked = this.rnd() < [.22, .1, .03][lv] ? 1 : 0; }
    if (now < this.at) return; const r = g.me.d.r[0] ?? {};
    if (c.ask) { if (c.ask.p !== me) { const v = (r.v ?? '').padEnd(c.ask.k >> 1, '-'); g.put(0, { v: v + 'y' }); this.say(['Từ này máy mới học, tính đúng nhé', 'Ghi vào sổ rồi đó'], 400); } return; }
    if (c.p !== me) return; const a = nexts(c.turns, c.from); if (!a.length || this.asked) { if (g.dleft() < 1500) { g.put(0, { w: [...(r.w ?? []), ''] }); this.say(['Bí rồi!', 'Từ này khó quá'], 300); } return; } g.put(0, { w: [...(r.w ?? []), a[this.any(a.length)]] });
  }
  tick() {
    const g = this.g, now = this.clock(), due = this.todo.filter(t => t.at <= now); if (due.length) { this.todo = this.todo.filter(t => t.at > now); for (const t of due) t.f(); }
    const v = g.view(), m = g.match, k = v && m ? m.id + '/' + v.i + v.stage : '';
    if (v && m && k !== this.k) {
      this.k = k; this.born = now; this.asked = 0; const lv = Math.min(2, Math.max(0, this.level())), it = m.items[v.i];
      if (v.stage === 'ask') { const ok = right(m, v.i), [a, b] = THINK[lv]; this.pick = this.rnd() < RATE[lv][it.l as Level - 1] ? ok : (ok + 1 + this.any(ways(it) - 1)) % ways(it); this.at = now + a + this.rnd() * (b - a); }
      else if (v.stage === 'show') { this.at = now + 900 + this.rnd() * 900; const t = v.turns[v.i]?.[BOT]; if (t && this.rnd() < .3) this.say(t.ok ? YES : NO, 700); else if (t && this.rnd() < .3) this.later(700, () => g.event('e', t.ok ? '😎' : ['😭', '😱'][this.any(2)])); }
      else { const lost = losers(v.rows).includes(BOT); this.say(lost ? LOSE : WIN, 1500); if (lost) this.later(3000, () => { if (g.view()?.stage === 'end' && !g.me.p.sp) g.spin(); }); }
    }
    if (v?.wait.includes(BOT) && now >= this.at) { if (v.stage === 'ask') g.answer(this.pick, false); else if (v.stage === 'show') g.ready(); }
    else if (v?.stage === 'ask' && !v.wait.includes(BOT) && this.asked < NUDGE_AT.length && now - this.born >= NUDGE_AT[this.asked] && now - this.born < LIMIT && g.nudge()) this.asked++;
    if (g.duo) this.chain(now); this.mate.tick(); g.tick();
  }
}
