// Escape room "Tàu Con Giáp 12": luật thuần, không đụng giao diện hay mạng.
// Mỗi chuyến sinh từ một seed nên hai máy tự ra cùng mật mã. Trạng thái là TỔNG việc đã làm của cả hai: gộp theo thứ tự nào cũng ra một kết quả.
import { VER, hash, type Seat } from './rules.ts'; import { GH, GW, START, maze } from './maze.ts'; import { buildRoom, type Def } from './rooms/build.ts'; import { roomOf } from './rooms/data.ts'; import { CLUES } from './clues.ts'; import { Rnd, make, type Kind, type Puzzle, type Theme } from './rooms/kit.ts';

export const MIN = 60000, TIME = [25 * MIN, 18 * MIN, 12 * MIN], BAD = 30000, TIP = MIN, TIPS = 3, MORE = 10 * MIN, HOLD = { pow: 1500, go: 3000 } as const, ELV = ['Dễ', 'Vừa', 'Khó'];
export const STAGES = ['Khoang ngủ đông', 'Phòng máy', 'Phòng thuyền trưởng', 'Buồng lái'], SPLIT = [true, false, false, true];
/** Chơi một mình: ghế thứ hai là nhân vật này, cũng do người chơi điều khiển. */
export const TWIN = 'nhan-vat-2'; export const lone = (r: Run) => r.ps[1].u === TWIN;
export interface Run { id: string; at: number; seed: number; /** mức */ d: number; /** căn phòng, 'tau' là Thoát tàu */ k: string; ps: Seat[]; /** mã bản game: khác bản thì cùng seed vẫn ra câu đố khác */ b: string }
export interface EPlay { /** đang làm luôn phần của bạn kia vì bạn mất mạng */ cv: boolean; /** việc đã làm; với "gửi đồ" là số lần gửi */ f: Record<string, number>; bad: number; tip: string[]; /** ms đã chơi */ ms: number; /** số lần xin thêm giờ */ ag: number; /** đang giữ cần nào */ h: string; /** ô đang đứng trong bãi thiên thạch */ pos: number; /** đang nhìn góc nào */ v: number; /** chỗ đứng trong bản 3D: x, z, hướng, nhân 100; null là đang chơi 2D */ xy: [number, number, number] | null; /** một mình: đang điều khiển nhân vật thứ hai */ sw: boolean; /** một mình: cầu dao nào đã chốt */ kp: string; /** đang chọn lối nào ở ngã rẽ, 0 là chưa chọn */ w: number }
export const newE = (): EPlay => ({ f: {}, bad: 0, tip: [], ms: 0, ag: 0, h: '', pos: -1, v: 0, xy: null, sw: false, cv: false, kp: '', w: 0 });

/* ---------- Thế giới của một chuyến ---------- */
export const GAUGE = ['Oxy', 'Nhiệt độ', 'Áp suất'], SPOTS = ['Thùng đồ nghề', 'Nắp sàn', 'Ống dẫn', 'Thùng hàng'], SHAPES = ['Tam giác', 'Tròn', 'Vuông', 'Ngôi sao'], LOADS = ['Bơm nước', 'Quạt gió', 'Radar'], FUSES = ['5A', '10A', '20A'], WIRES = ['Đỏ', 'Vàng', 'Xanh', 'Trắng'], DIRS = ['Lên', 'Phải', 'Xuống', 'Trái'], SETS = ['Nhiên liệu', 'Động cơ', 'Lá chắn'];
export const BOOKS: [title: string, about: string][] = [['Đại dương sâu', 'cuốn kể chuyện dưới nước'], ['Bản đồ sao', 'cuốn để nhìn lên trời đêm'], ['Nghệ thuật pha trà', 'cuốn dạy pha đồ uống'], ['Vườn trên mái', 'cuốn dạy trồng cây'], ['Bếp không trọng lực', 'cuốn dạy nấu ăn'], ['Lâu đài cổ', 'cuốn nói về nhà của vua chúa']];
export { GW, GH, START, step, steps } from './maze.ts';
export interface World { side: number; ord: number[]; keys: number[]; code: string; gau: number[]; pods: number[]; bat: number[]; dig: number[]; sym: number[]; load: number[]; fuse: number[]; wire: number[]; shelf: number[]; books: number[]; gone: number[]; photo: number[]; star: number[]; watch: number; late: number; oxy: number; add: number; sub: number; rock: number[]; goal: number; pin: string; tw: Twist; /** dạng đố thay cho lớp khoá 1 và 2 của két; null là dùng ảnh thuỷ thủ và bản đồ sao */ p1: Puzzle | null; p2: Puzzle | null }
/** Luật của từng ổ khoá đổi theo chuyến. rev: bấm ngược ca trực. back: đọc số áp phích từ phải sang. inv: công tắc ngược với đèn. tail: kéo sách từ cuối. down: con giáp vắng mặt xếp từ lớn. home: bay ngược về sao vàng. fast: đồng hồ chạy nhanh. form: công thức cần gạt. mix: cách ghép mã phóng. */
export interface Twist { rev: boolean; back: boolean; inv: boolean; tail: boolean; down: boolean; home: boolean; fast: boolean; form: number; mix: number }
const DECK: Theme = { ico: [['star', 'Ngôi sao'], ['moon', 'Mặt trăng'], ['sun', 'Mặt trời'], ['key', 'Chìa khoá'], ['bell', 'Cái chuông'], ['lightning', 'Tia sét'], ['compass', 'La bàn'], ['fire', 'Ngọn lửa']], cast: [], things: [], paint: [] }, ONE: Kind[] = ['count', 'cipher', 'square', 'shift', 'mirror'], TWO: Kind[] = ['melody', 'diff', 'weight', 'sw', 'order'];
export const MIXES = [[3, 2, 1, 0], [0, 1, 2, 3], [1, 3, 0, 2]];
export function world(seed: number): World {
  const r = (k: string, n: number) => Math.floor(hash(seed + '/' + k) * n), mix = <T,>(k: string, a: readonly T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = r(k + i, i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }, up = (n: number) => [...Array(n).keys()];
  const zo = mix('zo', up(12)), ord = zo.slice(0, 4), load = mix('load', [120, 260, 540, 380, 750]).slice(0, 3), sorted = [...load].sort((a, b) => a - b), pods = up(5).map(i => r('pod' + i, 2)); if (new Set(pods).size < 2) pods[r('pod', 5)] ^= 1;
  let wire = mix('wire', up(4)); if (wire.every((w, i) => w === i)) wire = [1, 2, 3, 0];
  // đường sao: 4 đoạn, không cắt lại chính nó
  let star: number[] = []; for (let t = 0; star.length < 4; t++) { star = []; const seen = new Set(['0,0']); let x = 0, y = 0; for (let i = 0; i < 4; i++) { const d = r('st' + t + '/' + i, 4); x += [0, 1, 0, -1][d]; y += [-1, 0, 1, 0][d]; if (seen.has(x + ',' + y)) break; seen.add(x + ',' + y); star.push(d); } }
  let turn = 0; const { rock, goal } = maze(n => r('maze' + turn++, n));
  const oxy = 1 + r('oxy', 4), add = 2 + r('add', 3);
  return { side: r('side', 2), ord, keys: mix('keys', zo.slice(0, 6)), code: mix('code', up(10)).slice(0, 3).join(''), gau: GAUGE.map((_, i) => 1 + r('g' + i, 9)), pods, bat: mix('bat', up(4)).slice(0, 2), dig: mix('dig', up(10)).slice(0, 4), sym: mix('sym', up(4)), load, fuse: load.map(l => sorted.indexOf(l)), wire,
    shelf: mix('shelf', up(6)), books: mix('books', up(6)).slice(0, 3), gone: mix('gone', up(9)).slice(0, 3).sort((a, b) => a - b), photo: mix('photo', up(12)), star, watch: 60 * (1 + r('h', 11)) + 5 * r('m', 12), late: 10 + 5 * r('late', 4), oxy, add, sub: 1 + r('sub', 3), rock, goal, pin: up(4).map(i => r('pin' + i, 10)).join(''),
    tw: { rev: !r('t1', 2), back: !r('t2', 2), inv: !r('t3', 2), tail: !r('t4', 2), down: !r('t5', 2), home: !r('t6', 2), fast: !r('t7', 2), form: r('t8', 2), mix: r('t9', 3) }, p1: r('p1', 5) < 2 ? null : make(ONE[r('k1', ONE.length)], new Rnd(seed + '/tau1'), DECK), p2: r('p2', 5) < 2 ? null : make(TWO[r('k2', TWO.length)], new Rnd(seed + '/tau2'), DECK) };
}
/** Các đáp án có luật đổi theo chuyến. */
export const levers = (w: World) => { const a = w.oxy + w.add; return w.tw.form ? [9 - w.oxy, a, a - w.sub] : [a, a - w.sub, 9 - w.oxy]; }, pinOf = (w: World) => MIXES[w.tw.mix].map(i => w.pin[i]).join(''), flip = <T,>(on: boolean, a: T[]) => on ? [...a].reverse() : a, homeway = (w: World) => w.tw.home ? [...w.star].reverse().map(d => (d + 2) % 4) : w.star, trueTime = (w: World) => clock12(w.watch + (w.tw.fast ? -w.late : w.late));
export const clock12 = (m: number) => { m = (m + 720) % 720; return [Math.floor(m / 60) || 12, m % 60]; };

/* ---------- Việc cần làm ----------
   side: chỉ người ở phía đó làm được. need: việc phải xong trước. item: đồ phải cầm. want: đáp án đúng của ổ khoá. */
export interface Step { id: string; st: number; side?: number; need?: string[]; item?: string; want?: (w: World) => string; tip: (w: World) => string; /** lượt của màn trùm: Máy chỉ nghe lời nói sau khi lượt này mở */ live?: boolean; /** câu báo khi xong; ba câu sau là lời của Máy: hỏi manh mối, làm xong, sắp làm giúp */ done?: string; ask?: string; ok?: string; doing?: string }
export const STEPS: Step[] = [
  { id: 'lockb', st: 0, side: 1, want: w => flip(w.tw.rev, w.ord).join(), tip: w => 'Thứ tự bấm tủ nằm trên bảng trực ca ở khoang trái, bấm ' + (w.tw.rev ? 'ngược từ ca 4 về ca 1.' : 'từ ca 1 tới ca 4.') },
  { id: 'vent', st: 0, side: 0, need: ['lockb'], item: 'driver', tip: () => 'Tua vít trong tủ khoang phải mở được tấm lưới gió ở khoang trái. Gửi qua ống chuyển đồ.' },
  { id: 'poster', st: 0, side: 1, need: ['vent'], item: 'red', tip: () => 'Gửi tấm kính đỏ sang khoang phải rồi đặt lên tấm áp phích loạn màu.' },
  { id: 'drawer', st: 0, side: 0, want: w => flip(w.tw.back, [...w.code]).join(''), tip: w => 'Mã ngăn kéo là 3 số trên áp phích khoang phải, đọc từ ' + (w.tw.back ? 'phải sang trái.' : 'trái sang phải.') },
  { id: 'crank', st: 0, side: 1, need: ['drawer'], item: 'handle', tip: () => 'Cửa khoang phải kẹt vì thiếu tay quay. Tay quay nằm trong ngăn kéo khoang trái.' },
  { id: 'doora', st: 0, side: 0, want: w => [w.gau[1], w.gau[2], w.gau[0]].join(), tip: () => 'Bảng cửa khoang trái cần đúng 3 chỉ số trên đồng hồ ở khoang phải. Để ý tên từng đồng hồ.' },
  { id: 'doorb', st: 0, side: 1, need: ['crank'], want: w => w.pods.map(p => w.tw.inv ? 1 - p : p).join(), tip: w => 'Năm công tắc ở cửa khoang phải gạt ' + (w.tw.inv ? 'ngược' : 'giống') + ' năm đèn buồng ngủ ở khoang trái.' },

  { id: 'torch', st: 1, tip: () => 'Có một chiếc đèn pin treo trên tường phòng máy.' },
  { id: 'bat0', st: 1, tip: w => 'Lục kỹ: ' + SPOTS[w.bat[0]] + '.' }, { id: 'bat1', st: 1, tip: w => 'Lục kỹ: ' + SPOTS[w.bat[1]] + '.' },
  { id: 'lamp', st: 1, need: ['torch', 'bat0', 'bat1'], tip: () => 'Trong túi: chọn cục pin rồi chạm vào đèn pin để lắp.' },
  { id: 'box', st: 1, want: w => w.sym.map(s => w.dig[s]).join(''), tip: () => 'Cầm đèn pin lên thì tường hiện số cạnh các hình. Thứ tự hình ghi trên hộp cầu chì.' },
  { id: 'fuse', st: 1, need: ['box'], want: w => w.fuse.join(), tip: () => 'Máy nào ăn nhiều điện hơn thì lắp cầu chì lớn hơn. Số điện ghi ở bảng công suất.' },
  { id: 'wire', st: 1, want: w => w.wire.join(), tip: () => 'Nối dây theo bản vẽ treo ở góc khác của phòng.' },
  { id: 'pow', st: 1, need: ['fuse', 'wire'], tip: () => 'Hai cầu dao ở hai đầu phòng. Mỗi người giữ một cái cùng lúc.' },

  { id: 'books', st: 2, want: w => flip(w.tw.tail, w.books).join(), tip: w => 'Nhật ký trên bàn nói ba cuốn sách và thứ tự đọc. Trên kệ thì kéo ' + (w.tw.tail ? 'ngược lại, từ cuốn cuối.' : 'đúng thứ tự đó.') },
  { id: 'desk', st: 2, need: ['books'], item: 'key', tip: () => 'Chìa khoá sau kệ sách mở ngăn bàn thuyền trưởng.' },
  { id: 'safe1', st: 2, want: w => w.p1 ? w.p1.want : flip(w.tw.down, w.gone).map(i => i + 1).join(''), tip: w => w.p1 ? `Manh mối là bức tranh bên trái tường: ${w.p1.tip}.` : `Tìm ba con giáp không có trong ảnh. Chuột là 1, Trâu là 2, cứ thế đếm tới. Xếp số từ ${w.tw.down ? 'lớn đến nhỏ' : 'nhỏ đến lớn'}.` },
  { id: 'safe2', st: 2, need: ['safe1'], want: w => w.p2 ? w.p2.want : homeway(w).join(), tip: w => w.p2 ? `Manh mối là bức tranh bên phải tường: ${w.p2.tip}.` : w.tw.home ? 'Đi ngược đường nối sao trên bản đồ, từ đầu bên kia về ngôi sao vàng.' : 'Đi theo đường nối sao trên bản đồ, bắt đầu từ ngôi sao vàng.' },
  { id: 'safe3', st: 2, need: ['safe2'], want: w => trueTime(w).join(), tip: w => `Đồng hồ quả quýt chạy ${w.tw.fast ? 'nhanh' : 'trễ'}. Lật mặt sau để biết bao nhiêu phút rồi ${w.tw.fast ? 'trừ đi' : 'cộng vào'}.` },
  { id: 'exit', st: 2, need: ['safe3'], item: 'card', tip: () => 'Thẻ từ trong két mở cửa ra buồng lái.' },

  { id: 'engine', st: 3, side: 1, want: w => levers(w).join(), tip: () => 'Ghế phải đọc mức oxy, ghế trái có công thức tính ba cần gạt.' },
  { id: 'nav', st: 3, side: 0, need: ['engine'], tip: () => 'Ghế phải thấy thiên thạch, ghế trái lái. Đọc đường đi từng bước một.' },
  { id: 'pin', st: 3, side: 1, need: ['nav'], want: pinOf, tip: w => `Ghép hai nửa mã rồi nhập theo thứ tự ${MIXES[w.tw.mix].map(i => i + 1).join(', ')}.` },
  { id: 'go', st: 3, need: ['pin'], tip: () => 'Cả hai cùng giữ cần phóng 3 giây.' },
];
const ENDS = [['doora', 'doorb'], ['pow'], ['exit'], ['go']];
/** from: xong việc nào thì có đồ. gone: xong việc nào thì hết. st: dùng ở màn nào. side: nằm bên nào khi hai người bị tách. */
export interface Item { id: string; n: string; from: string; gone: string; st: number; side: number; /** hình và lời mô tả, chỉ có ở phòng mới */ g?: string; about?: string }
export const ITEMS: Item[] = [
  { id: 'driver', n: 'Tua vít', from: 'lockb', gone: 'vent', st: 0, side: 1 }, { id: 'red', n: 'Kính đỏ', from: 'vent', gone: 'poster', st: 0, side: 0 }, { id: 'handle', n: 'Tay quay', from: 'drawer', gone: 'crank', st: 0, side: 0 },
  { id: 'torch', n: 'Đèn pin', from: 'torch', gone: '', st: 1, side: 0 }, { id: 'bat0', n: 'Pin', from: 'bat0', gone: 'lamp', st: 1, side: 0 }, { id: 'bat1', n: 'Pin', from: 'bat1', gone: 'lamp', st: 1, side: 0 }, { id: 'fuses', n: 'Cầu chì', from: 'box', gone: 'fuse', st: 1, side: 0 },
  { id: 'key', n: 'Chìa khoá', from: 'books', gone: 'desk', st: 2, side: 0 }, { id: 'watch', n: 'Đồng hồ', from: 'desk', gone: 'safe3', st: 2, side: 0 }, { id: 'card', n: 'Thẻ từ', from: 'safe3', gone: 'exit', st: 2, side: 0 }, { id: 'half', n: 'Nửa mã', from: 'safe3', gone: 'pin', st: 3, side: 0 },
];
const FLAGS = new Set([...STEPS.map(s => s.id), ...ITEMS.map(i => 'to-' + i.id)]), KIT = /^(k\d{1,2}|to-i\d{1,2}|w[12])$/, isFlag = (k: string) => FLAGS.has(k) || KIT.test(k);

/* ---------- Tình hình chuyến đi ---------- */
export interface EView { w: World; d: Def; /** màn, bằng số màn là đã thoát */ st: number; /** màn này hai người bị tách ra */ split: boolean; /** mê cung của màn này */ nav: Def['mazes'][number] | null; f: Record<string, number>; bad: number; tips: string[]; ag: number; limit: number; left: number; lost: boolean; won: boolean; /** máy bay đang ở ô nào */ pos: number; /** lối đã chọn, 0 là chưa */ way: number; /** đang đứng ở ngã rẽ, chờ cả hai chọn cùng một lối */ fork: boolean }
const memo = new Map<string, [World, Def]>();
/** Luật của một chuyến. Dữ liệu sinh ra từ mã phòng và seed nên chỉ tính một lần. */
export function defOf(k: string, seed: number, way = 0): [World, Def] {
  const id = k + '/' + seed + '/' + way; let x = memo.get(id); if (!x) { if (memo.size > 40) memo.clear(); const w = world(seed); memo.set(id, x = [w, k !== 'tau' ? buildRoom(k, seed, way) : { k, n: 4, time: 1, stages: STAGES.map((n, i) => ({ n, split: SPLIT[i], tube: !i, dark: i === 1 })), steps: STEPS, items: ITEMS, ends: ENDS, clues: CLUES, mazes: [{ id: 'nav', st: 3, side: 0, rock: w.rock, goal: w.goal }], sig: [...Object.entries(w.tw).map(([k, x]) => k + x), 'a' + (w.p1?.kind ?? ''), 'b' + (w.p2?.kind ?? '')] }]); } return x;
}
/** cover: người đang làm luôn phần của bạn kia thì cũng là người lái. */
export function eview(run: Run, plays: Map<string, EPlay>, cover = ''): EView {
  const f: Record<string, number> = {}, tips = new Set<string>(); let bad = 0, ms = 0, ag = 0; for (const s of run.ps) { const p = plays.get(s.u); if (!p) continue; for (const k in p.f) f[k] = (f[k] ?? 0) + p.f[k]; bad += p.bad; ms = Math.max(ms, p.ms); ag = Math.max(ag, p.ag); for (const t of p.tip) tips.add(t); }
  const way = f.w1 ? 1 : f.w2 ? 2 : 0, [w, d] = defOf(run.k, run.seed, way); if (way) f.way = 1; let st = 0; while (st < d.n && d.ends[st].every(e => f[e])) st++; const limit = TIME[run.d] * d.time + ag * MORE, left = Math.max(0, limit - ms - bad * BAD - Math.min(TIPS, tips.size) * TIP), won = st === d.n, nav = d.mazes.find(m => m.st === st) ?? null, pilot = plays.get(cover || run.ps[lone(run) ? 0 : nav?.side ? 1 - w.side : w.side]?.u);
  return { w, d, st, split: !!d.stages[st]?.split, nav, f, bad, tips: [...tips], ag, limit, left, won, lost: !won && !left, pos: pilot && pilot.pos >= 0 ? pilot.pos : START, way, fork: st < d.n && left > 0 && d.ends[st].every(e => f[e] || e === 'way') };
}
/** Seed cho chuyến mới: trong 80 seed thử, lấy seed ít trùng nhất với các chuyến gần đây. Chuyến càng gần càng bị tránh. */
export function fresh(k: string, old: string[][]) { const any = () => Math.floor(Math.random() * 4294967296); let best = any(), low = Infinity; if (old.length) for (let i = 0; i < 80 && low; i++) { const s = any(), sig = defOf(k, s)[1].sig, n = old.reduce((a, o, j) => a + sig.filter(x => o.includes(x)).length / (old.length - j), 0); if (n < low) { low = n; best = s; } } return best; }
/** Người thứ mấy trong ps thì ngồi phía nào: 0 trái, 1 phải. */
export const sideOf = (run: Run, w: World, u: string) => run.ps.findIndex(p => p.u === u) === w.side ? 0 : 1;
export function bag(v: EView, side: number) { return v.d.items.filter(i => i.st === v.st && v.f[i.from] && !(i.gone && v.f[i.gone]) && (!v.split || (i.side + (v.f['to-' + i.id] ?? 0)) % 2 === side)); }
export const can = (v: EView, id: string, side: number) => { const s = v.d.steps.find(s => s.id === id); return !!s && !v.lost && s.st === v.st && !v.f[id] && (s.side === undefined || s.side === side) && (s.need ?? []).every(n => v.f[n]) && (!s.item || bag(v, side).some(i => i.id === s.item)); };
export const answerOf = (id: string, v: EView) => v.d.steps.find(s => s.id === id)?.want?.(v.w);
/** Việc kế tiếp nên làm: việc chưa xong đầu tiên mà mọi thứ cần trước đã xong. */
export const nextStep = (v: EView) => v.d.steps.find(s => s.st === v.st && !v.f[s.id] && !v.tips.includes(s.id) && (s.need ?? []).every(n => v.f[n]));
export const tipText = (id: string, v: EView) => v.d.steps.find(s => s.id === id)?.tip(v.w) ?? '';
export const stars = (v: EView) => v.ag ? 1 : v.left >= v.limit / 3 ? 3 : v.left >= v.limit / 8 ? 2 : 1;

/* ---------- Kiểm tra dữ liệu từ máy khác ---------- */
type Any = Record<string, any>; const obj = (v: unknown): Any | null => v && typeof v === 'object' && !Array.isArray(v) ? v as Any : null, int = (v: unknown, a: number, b: number) => typeof v === 'number' && Number.isFinite(v) ? Math.floor(Math.min(b, Math.max(a, v))) : a;
export function okE(v: unknown): EPlay {
  const o = obj(v), p = newE(); if (!o) return p; for (const [k, n] of Object.entries(obj(o.f) ?? {})) if (isFlag(k)) { const c = int(n, 0, 999); if (c) p.f[k] = c; }
  p.bad = int(o.bad, 0, 200); p.tip = [...new Set((Array.isArray(o.tip) ? o.tip : []).filter(t => typeof t === 'string' && isFlag(t)))].slice(0, TIPS) as string[]; p.ms = int(o.ms, 0, 1e8); p.ag = int(o.ag, 0, 50); p.h = ['pow0', 'pow1', 'go'].includes(o.h) ? o.h : ''; p.pos = int(o.pos, -1, GW * GH - 1); p.v = int(o.v, 0, 2); p.sw = o.sw === true; p.cv = o.cv === true; p.kp = ['pow0', 'pow1'].includes(o.kp) ? o.kp : ''; p.w = int(o.w, 0, 2); if (Array.isArray(o.xy) && o.xy.length === 3) p.xy = [int(o.xy[0], -800, 800), int(o.xy[1], -800, 800), int(o.xy[2], -315, 315)]; return p;
}
export function okRun(v: unknown, seat: (v: unknown) => Seat | null): Run | null {
  const o = obj(v); if (!o || typeof o.id !== 'string' || !/^e[\w-]{1,23}$/.test(o.id) || typeof o.at !== 'number' || !Number.isFinite(o.at)) return null; const ps = (Array.isArray(o.ps) ? o.ps : []).slice(0, 2).map(seat).filter((p): p is Seat => !!p); if (ps.length !== 2 || ps[0].u === ps[1].u || (o.b ?? '') !== VER) return null; return { b: VER, id: o.id, at: Math.max(0, o.at), seed: int(o.seed, 0, 4294967295), d: int(o.d, 0, 2), k: typeof o.k === 'string' && roomOf(o.k) ? o.k : 'tau', ps };
}
