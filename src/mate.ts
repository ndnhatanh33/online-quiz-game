// Đồng đội máy trong Thoát tàu. Máy chỉ kể thứ nhìn thấy ở bên mình, và chỉ mở khoá bên mình sau khi được bạn kể manh mối.
// Ở màn chung phòng thì máy phụ tìm đồ, đợi khá lâu không ai làm gì mới giải giúp một câu.
import { DIRS, GAUGE, GW, SPLIT, SPOTS, STEPS, answerOf, bag, can, step, steps, type EView, type World } from './escape.ts'; import type { Game } from './sync.ts'; import { Z } from './zoo.ts';
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), words = (s: string) => plain(s).match(/[a-z]+/g) ?? [], digits = (s: string) => s.replace(/\D/g, ''), has = (s: string, code: string) => digits(s).includes(code);
/** o: vật mang manh mối. side: ai nhìn thấy. for: ổ khoá cần nó, nằm ở bên kia. ok: câu chat của người chơi đã đủ để hiểu chưa. */
export interface Clue { o: string; st: number; side: number; for: string; need?: string; say: (w: World) => string; ok: (s: string, w: World) => boolean }
const animals = Z.map(z => plain(z[0]));
export const CLUES: Clue[] = [
  { o: 'roster', st: 0, side: 0, for: 'lockb', say: w => 'Bảng trực ca: ' + w.ord.map((z, i) => `ca ${i + 1} ${Z[z][0]}`).join(', '), ok: (s, w) => words(s).filter(x => animals.includes(x)).join() === w.ord.map(z => animals[z]).join() },
  { o: 'gauges', st: 0, side: 1, for: 'doora', say: w => 'Ba đồng hồ: ' + GAUGE.map((n, i) => `${n} ${w.gau[i]}`).join(', '), ok: (s, w) => has(s, w.gau.join('')) || has(s, [w.gau[1], w.gau[2], w.gau[0]].join('')) },
  { o: 'poster', st: 0, side: 1, for: 'drawer', need: 'poster', say: w => 'Áp phích qua kính đỏ hiện số ' + [...w.code].join(' '), ok: (s, w) => has(s, w.code) },
  { o: 'beds', st: 0, side: 0, for: 'doorb', say: w => 'Đèn 5 buồng ngủ từ trái qua: ' + w.pods.map(p => p ? 'sáng' : 'tắt').join(', '), ok: (s, w) => { const a = words(s).filter(x => ['sang', 'bat', 'tat'].includes(x)).map(x => x === 'tat' ? 0 : 1); return a.join() === w.pods.join() || digits(s) === w.pods.join(''); } },
  { o: 'rule', st: 3, side: 0, for: 'engine', say: w => `Công thức: Nhiên liệu = Oxy + ${w.add}, Động cơ = Nhiên liệu - ${w.sub}, Lá chắn = 9 - Oxy`, ok: (s, w) => digits(s) === `${w.add}${w.sub}9` || has(s, [w.oxy + w.add, w.oxy + w.add - w.sub, 9 - w.oxy].join('')) },
  { o: 'it-half', st: 3, side: 0, for: 'pin', need: 'nav', say: w => `Nửa mã: số thứ nhất là ${w.pin[0]}, số thứ ba là ${w.pin[2]}`, ok: (s, w) => digits(s) === w.pin[0] + w.pin[2] || has(s, w.pin) || has(s, [...w.pin].reverse().join('')) },
];
/** Manh mối ở vật này đang cần kể cho người ở phía bên kia không. */
export const clueAt = (o: string, v: EView, side: number) => CLUES.find(c => c.o === o && c.st === v.st && c.side === side && !v.f[c.for] && (!c.need || v.f[c.need]));
const ASK: Record<string, string> = {
  lockb: 'Bên mình có tủ khoá, phải bấm 4 con giáp theo thứ tự ca trực. Bạn thấy bảng trực ca không?', drawer: 'Bên mình có ngăn kéo khoá 3 số, ghi là mã nằm bên bạn, chỉ thấy qua kính đỏ.', doora: 'Cửa bên mình đòi 3 chỉ số của tàu mà mình không thấy đồng hồ nào. Bên bạn có không?', doorb: 'Cửa bên mình có 5 công tắc, phải gạt giống đèn trên 5 buồng ngủ bên bạn.',
  vent: 'Bên mình có tấm lưới gió bắt vít, cần cái gì để tháo.', poster: 'Bên mình có tấm áp phích loạn màu, có số ẩn mà mắt thường không đọc nổi.', crank: 'Cửa bên mình kẹt vì thiếu tay quay. Bạn có thấy thì gửi qua ống nhé.',
  engine: 'Bên mình có ba cần gạt mà không biết công thức. Bạn thấy bảng công thức không?', nav: 'Mình lái, nhưng không thấy thiên thạch. Bạn mở màn hình thiên thạch rồi chỉ đường cho mình nhé!', pin: 'Bên mình có bàn phím mã phóng nhưng chỉ có nửa mã. Nửa kia ở trong túi bạn đó.' };
const DOING: Record<string, string> = { torch: 'lấy cái đèn pin trên tường', bat0: 'lục tìm pin', bat1: 'lục tìm pin', lamp: 'lắp pin vào đèn', box: 'mở hộp cầu chì', fuse: 'lắp cầu chì', wire: 'nối dây', books: 'xử lý kệ sách', desk: 'mở ngăn bàn', safe1: 'mở lớp khoá 1', safe2: 'mở lớp khoá 2', safe3: 'mở lớp khoá 3', exit: 'quẹt thẻ mở cửa' };
/** Màn chung phòng: không ai làm được gì suốt chừng này thì máy giải giúp một câu, theo mức dễ, vừa, khó. */
export const PATIENCE = [60000, 120000, 200000], WARN = 15000;
const cell = (c: number) => 'ABCDE'[c % GW] + (Math.floor(c / GW) + 1);

export class Mate {
  private g: Game; private rnd: () => number; private run = ''; private st = -1; private next = 0; private quiet = 0; private done = -1; private warned = ''; private soon = false; private way: number[] = []; private orders: number[] = []; private grab = 0; private flown = 0; private walk = { x: 0, z: 0, to: [0, 0] as [number, number], at: 0, last: 0, sent: 0 };
  constructor(g: Game, rnd: () => number) { this.g = g; this.rnd = rnd; }
  /** Người chơi bảo máy lái một ô. */
  order(d: number) { if (this.orders.length < 12) this.orders.push(d); }
  private lines(mine: boolean) { const at = this.g.run!.at; return this.g.log.filter(l => l.id >= at && (l.u === this.g.me.u) === mine).map(l => l.s); }
  private say(s: string) { this.g.chat(s); }
  /** Nói một câu đúng một lần trong chuyến. */
  private once(s: string) { if (this.lines(true).includes(s)) return false; this.say(s); return true; }
  /** Người chơi nhắn tin cho máy. */
  hear(s: string) {
    const v = this.g.ev(), now = this.g.now, side = this.g.side(); if (!v || v.won || v.lost) return; this.next = Math.max(this.next, now + 1500 + this.rnd() * 1000); const w = words(s), txt = plain(s);
    if (!SPLIT[v.st]) { if (/\b(khoan|cho da|de minh|de toi|dung)\b/.test(txt)) { this.quiet = now; this.warned = ''; this.soon = false; this.say('Ok, mình chờ.'); } else if (/\b(giup|lam di|cuu|bi roi|chiu)\b/.test(txt)) { this.soon = true; this.say('Để mình làm giúp một câu nhé.'); } else this.say('Bạn cứ lục tiếp nhé, mình cũng đang tìm. Bí thì nhắn “giúp”.'); return; }
    if (v.st === 3 && side === 0 && v.f.engine && !v.f.nav) { const d = w.map(x => ['len', 'phai', 'xuong', 'trai'].indexOf(x)).filter(k => k >= 0); if (d.length) { for (const k of d) this.order(k); return; } }
    if (CLUES.some(c => c.st === v.st && c.side !== side && !v.f[c.for] && c.ok(s, v.w))) return this.say('Nghe rõ rồi, để mình thử!');
    const mine = CLUES.filter(c => clueAt(c.o, v, side)); if (mine.length) return this.say(mine.map(c => c.say(v.w)).join('. ').slice(0, 138));
    if (v.st === 3 && side === 1 && v.f.engine && !v.f.nav) { this.way = []; return; }
    this.say('Mình chưa hiểu. Bạn chạm vào manh mối rồi bấm “Kể cho Máy” nhé.');
  }
  tick() {
    const g = this.g, v = g.ev(), now = g.now; if (!v || !g.run || !g.aboard) return; if (v.lost || v.won) { g.grip(''); return; }
    if (this.run !== g.run.id || this.st !== v.st) { if (this.run !== g.run.id) this.done = -1; this.run = g.run.id; this.st = v.st; this.next = now + 5000; this.quiet = now; this.warned = ''; this.soon = false; this.way = []; this.orders = []; this.walk = { x: 0, z: 0, to: [2, 1], at: now + 3000, last: now, sent: 0 }; }
    const n = Object.keys(v.f).length; if (n !== this.done) { this.done = n; this.quiet = now; this.warned = ''; }
    this.pilot(v, now); this.levers(v, now); if (!SPLIT[v.st]) this.stroll(v, now); if (now < this.next) return;
    if (SPLIT[v.st] ? this.apart(v) : this.together(v, now)) this.next = now + 2600 + this.rnd() * 2200; else this.next = now + 400;
  }
  /** Lái theo lời chỉ, làm ngay chứ không đợi tới lượt nói. */
  private pilot(v: EView, now: number) {
    const g = this.g; if (!this.orders.length || now < this.flown) return; if (!can(v, 'nav', g.side())) { this.orders = []; return; } this.flown = now + 250; const r = g.fly(this.orders.shift()!); if (r !== 'ok') this.orders = [];
    if (r === 'bad') this.say('Ối, đụng thiên thạch rồi! Mình về lại chỗ đầu, chỉ lại giúp mình nhé.'); else if (g.ev()!.f.nav) this.say('Qua bãi thiên thạch rồi, bạn chỉ đường giỏi ghê!');
  }
  /** Bạn giữ cần thì máy giữ cần kia, bạn thả thì máy thả. */
  private levers(v: EView, now: number) {
    const g = this.g, m = g.mate(), h = m && g.online(m.u) ? g.eplays().get(m.u)?.h ?? '' : '', want = h === 'go' && can(v, 'go', g.side()) ? 'go' : h.startsWith('pow') && can(v, 'pow', g.side()) ? h === 'pow0' ? 'pow1' : 'pow0' : ''; if (!want) { this.grab = 0; g.grip(''); return; } if (!this.grab) this.grab = now + 500; if (now >= this.grab) g.grip(want);
  }
  /** Màn chia hai bên. Trả về true nếu vừa làm một việc. */
  private apart(v: EView) {
    const g = this.g, side = g.side(), w = v.w, mine = STEPS.filter(s => s.st === v.st && s.side === side && !v.f[s.id]);
    if (v.st === 0) for (const i of bag(v, side)) { const s = STEPS.find(s => s.item === i.id); if (s && s.side !== side && g.send(i.id)) { this.say(`Mình vừa gửi ${i.n.toLowerCase()} qua ống cho bạn đó.`); return true; } }
    for (const s of mine) { if (s.id === 'nav' || !can(v, s.id, side)) continue; const c = CLUES.find(c => c.for === s.id); if (c && !this.lines(false).some(l => c.ok(l, w))) continue; if (g.act(s.id, answerOf(s.id, w)) === 'ok') { this.say(OK[s.id] ?? 'Xong!'); return true; } }
    if (v.st === 3 && side === 1 && v.f.engine && !v.f.nav && this.guide(v)) return true;
    if (v.st === 3 && can(v, 'go', side)) return this.once('Cần phóng mở khoá rồi! Bạn giữ cần đi, mình giữ cùng.');
    for (const c of CLUES) if (clueAt(c.o, v, side) && this.once(c.say(w))) return true;
    for (const s of mine) if (ASK[s.id] && (s.need ?? []).every(n => v.f[n] || s.id === 'poster' || s.id === 'crank' || s.id === 'vent') && !can(v, s.id, side) && this.once(ASK[s.id])) return true;
    for (const s of mine) if (ASK[s.id] && can(v, s.id, side) && this.once(ASK[s.id])) return true; return false;
  }
  /** Đọc đường qua bãi thiên thạch, mỗi lần tối đa 4 chặng. */
  private guide(v: EView) {
    const at = this.way.indexOf(v.pos); if (at >= 0 && at < this.way.length - 1) return false; const lost = this.way.length > 0 && at < 0, { rock, goal } = v.w; let c = v.pos; const legs: [number, number][] = [], way = [c];
    while (c !== goal) { const d = [0, 1, 2, 3].find(k => { const n = step(c, k); return n >= 0 && !rock.includes(n) && steps(rock, n, goal) === steps(rock, c, goal) - 1; }); if (d === undefined) break; if (legs.at(-1)?.[0] !== d) { if (legs.length === 4) break; legs.push([d, 0]); } legs.at(-1)![1]++; c = step(c, d); way.push(c); }
    this.way = way; this.say(`${lost ? 'Lệch rồi! ' : ''}Từ ô ${cell(v.pos)}: ${legs.map(([d, n]) => `${DIRS[d].toLowerCase()} ${n}`).join(', ')}.${c === goal ? ' Tới ngôi sao!' : ''}`); return true;
  }
  /** Màn chung phòng: phụ tìm pin, báo cầu dao, và giải giúp khi kẹt lâu. */
  private together(v: EView, now: number) {
    const g = this.g, side = g.side(); if (can(v, 'pow', side)) return this.once('Cầu dao chạy được rồi. Bạn giữ một cái, mình chạy qua giữ cái kia.'); const idle = now - this.quiet, wait = PATIENCE[g.run!.d];
    if (can(v, 'bat1', side) && idle > wait * .35 && g.act('bat1') === 'ok') { this.say(`Mình lục ${SPOTS[v.w.bat[1]].toLowerCase()}, có một cục pin nè!`); return true; }
    const s = STEPS.find(s => can(v, s.id, side)); if (!s) return false; if (!this.soon && idle > wait - WARN && this.warned !== s.id) { this.warned = s.id; this.say(`Để mình thử ${DOING[s.id]} nhé. Muốn tự làm thì nhắn “khoan”.`); return true; }
    if ((this.soon || idle > wait) && g.act(s.id, answerOf(s.id, v.w)) === 'ok') { this.soon = false; this.say(`Xong, mình vừa ${DOING[s.id]}.`); return true; } return false;
  }
  /** Đi loanh quanh giữa phòng cho bản 3D; bản 2D chỉ thấy máy đang nhìn góc nào. */
  private stroll(v: EView, now: number) {
    const k = this.walk, g = this.g, dt = Math.min(.3, (now - k.last) / 1000); k.last = now; const h = g.me.e.h; if (h) k.to = [h === 'pow0' ? -3.4 : 3.4, 0]; else if (now > k.at) { k.at = now + 6000 + this.rnd() * 9000; const a = Math.floor(this.rnd() * 3); k.to = [[-3.2, this.rnd() * 4 - 2, 3.2][a], [this.rnd() * 4 - 1, -2.6, this.rnd() * 4 - 1][a]]; g.look(a); }
    const dx = k.to[0] - k.x, dz = k.to[1] - k.z, d = Math.hypot(dx, dz), go = Math.min(d, 4 * dt); if (d > .02) { k.x += dx / d * go; k.z += dz / d * go; } const view = [Math.PI / 2, 0, -Math.PI / 2][g.me.e.v], r = d > .1 ? Math.atan2(-dx, -dz) : view; if (now - k.sent >= 200) { k.sent = now; g.stand([Math.round(k.x * 100), Math.round(k.z * 100), Math.round(r * 100)]); }
  }
}
const OK: Record<string, string> = { lockb: 'Tủ mở rồi, có cây tua vít!', vent: 'Tháo được lưới gió rồi, bên trong có tấm kính đỏ.', poster: 'Đặt kính đỏ lên là thấy số liền!', drawer: 'Ngăn kéo mở rồi, có cái tay quay.', crank: 'Lắp tay quay xong, cửa hết kẹt.', doora: 'Cửa bên mình mở rồi!', doorb: 'Cửa bên mình mở rồi!', engine: 'Động cơ chạy rồi!', pin: 'Mã phóng đúng rồi!' };
