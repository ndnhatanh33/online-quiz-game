// Escape room "Tàu Con Giáp 12": luật thuần, không đụng giao diện hay mạng.
// Mỗi chuyến sinh từ một seed nên hai máy tự ra cùng mật mã. Trạng thái là TỔNG việc đã làm của cả hai: gộp theo thứ tự nào cũng ra một kết quả.
import { hash, type Seat } from './rules.ts';

export const MIN = 60000, TIME = [25 * MIN, 18 * MIN, 12 * MIN], BAD = 30000, TIP = MIN, TIPS = 3, MORE = 10 * MIN, HOLD = { pow: 1500, go: 3000 } as const, ELV = ['Dễ', 'Vừa', 'Khó'];
export const STAGES = ['Khoang ngủ đông', 'Phòng máy', 'Phòng thuyền trưởng', 'Buồng lái'], SPLIT = [true, false, false, true];
/** Chơi một mình: ghế thứ hai là nhân vật này, cũng do người chơi điều khiển. */
export const TWIN = 'nhan-vat-2'; export const lone = (r: Run) => r.ps[1].u === TWIN;
export interface Run { id: string; at: number; seed: number; /** mức */ d: number; ps: Seat[] }
export interface EPlay { /** việc đã làm; với "gửi đồ" là số lần gửi */ f: Record<string, number>; bad: number; tip: string[]; /** ms đã chơi */ ms: number; /** số lần xin thêm giờ */ ag: number; /** đang giữ cần nào */ h: string; /** ô đang đứng trong bãi thiên thạch */ pos: number; /** đang nhìn góc nào */ v: number; /** chỗ đứng trong bản 3D: x, z, hướng, nhân 100; null là đang chơi 2D */ xy: [number, number, number] | null; /** một mình: đang điều khiển nhân vật thứ hai */ sw: boolean; /** một mình: cầu dao nào đã chốt */ kp: string }
export const newE = (): EPlay => ({ f: {}, bad: 0, tip: [], ms: 0, ag: 0, h: '', pos: -1, v: 0, xy: null, sw: false, kp: '' });

/* ---------- Thế giới của một chuyến ---------- */
export const GAUGE = ['Oxy', 'Nhiệt độ', 'Áp suất'], SPOTS = ['Thùng đồ nghề', 'Nắp sàn', 'Ống dẫn', 'Thùng hàng'], SHAPES = ['Tam giác', 'Tròn', 'Vuông', 'Ngôi sao'], LOADS = ['Bơm nước', 'Quạt gió', 'Radar'], FUSES = ['5A', '10A', '20A'], WIRES = ['Đỏ', 'Vàng', 'Xanh', 'Trắng'], DIRS = ['Lên', 'Phải', 'Xuống', 'Trái'], SETS = ['Nhiên liệu', 'Động cơ', 'Lá chắn'];
export const BOOKS: [title: string, about: string][] = [['Đại dương sâu', 'cuốn kể chuyện dưới nước'], ['Bản đồ sao', 'cuốn để nhìn lên trời đêm'], ['Nghệ thuật pha trà', 'cuốn dạy pha đồ uống'], ['Vườn trên mái', 'cuốn dạy trồng cây'], ['Bếp không trọng lực', 'cuốn dạy nấu ăn'], ['Lâu đài cổ', 'cuốn nói về nhà của vua chúa']];
export const GW = 5, GH = 6, START = GW * (GH - 1) + 2;
export interface World { side: number; ord: number[]; keys: number[]; code: string; gau: number[]; pods: number[]; bat: number[]; dig: number[]; sym: number[]; load: number[]; fuse: number[]; wire: number[]; shelf: number[]; books: number[]; gone: number[]; photo: number[]; star: number[]; watch: number; late: number; oxy: number; add: number; sub: number; rock: number[]; goal: number; pin: string }
/** Đi được từ ô a tới ô b qua các ô trống trong bao nhiêu bước, -1 nếu không tới được. */
export function steps(rock: number[], a: number, b: number) { const d = new Map([[a, 0]]), q = [a]; for (const c of q) { if (c === b) return d.get(c)!; for (let k = 0; k < 4; k++) { const n = step(c, k); if (n >= 0 && !d.has(n) && !rock.includes(n)) { d.set(n, d.get(c)! + 1); q.push(n); } } } return -1; }
export function step(c: number, k: number) { const x = c % GW + [0, 1, 0, -1][k], y = Math.floor(c / GW) + [-1, 0, 1, 0][k]; return x < 0 || y < 0 || x >= GW || y >= GH ? -1 : y * GW + x; }
export function world(seed: number): World {
  const r = (k: string, n: number) => Math.floor(hash(seed + '/' + k) * n), mix = <T,>(k: string, a: readonly T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = r(k + i, i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }, up = (n: number) => [...Array(n).keys()];
  const zo = mix('zo', up(12)), ord = zo.slice(0, 4), load = mix('load', [120, 260, 540, 380, 750]).slice(0, 3), sorted = [...load].sort((a, b) => a - b), pods = up(5).map(i => r('pod' + i, 2)); if (new Set(pods).size < 2) pods[r('pod', 5)] ^= 1;
  let wire = mix('wire', up(4)); if (wire.every((w, i) => w === i)) wire = [1, 2, 3, 0];
  // đường sao: 4 đoạn, không cắt lại chính nó
  let star: number[] = []; for (let t = 0; star.length < 4; t++) { star = []; const seen = new Set(['0,0']); let x = 0, y = 0; for (let i = 0; i < 4; i++) { const d = r('st' + t + '/' + i, 4); x += [0, 1, 0, -1][d]; y += [-1, 0, 1, 0][d]; if (seen.has(x + ',' + y)) break; seen.add(x + ',' + y); star.push(d); } }
  let rock: number[] = [], goal = 0; for (let t = 0; ; t++) { goal = r('goal' + t, GW); rock = up(GW * GH).filter(c => c !== START && c !== goal && r('rock' + t + '/' + c, 100) < 42); if (steps(rock, START, goal) >= 8) break; }
  const oxy = 1 + r('oxy', 4), add = 2 + r('add', 3);
  return { side: r('side', 2), ord, keys: mix('keys', zo.slice(0, 6)), code: mix('code', up(10)).slice(0, 3).join(''), gau: GAUGE.map((_, i) => 1 + r('g' + i, 9)), pods, bat: mix('bat', up(4)).slice(0, 2), dig: mix('dig', up(10)).slice(0, 4), sym: mix('sym', up(4)), load, fuse: load.map(l => sorted.indexOf(l)), wire,
    shelf: mix('shelf', up(6)), books: mix('books', up(6)).slice(0, 3), gone: mix('gone', up(9)).slice(0, 3).sort((a, b) => a - b), photo: mix('photo', up(12)), star, watch: 60 * (1 + r('h', 11)) + 5 * r('m', 12), late: 10 + 5 * r('late', 4), oxy, add, sub: 1 + r('sub', 3), rock, goal, pin: up(4).map(i => r('pin' + i, 10)).join('') };
}
export const clock12 = (m: number) => { m = (m + 720) % 720; return [Math.floor(m / 60) || 12, m % 60]; };

/* ---------- Việc cần làm ----------
   side: chỉ người ở phía đó làm được. need: việc phải xong trước. item: đồ phải cầm. want: đáp án đúng của ổ khoá. */
export interface Step { id: string; st: number; side?: number; need?: string[]; item?: string; want?: (w: World) => string; tip: (w: World) => string }
export const STEPS: Step[] = [
  { id: 'lockb', st: 0, side: 1, want: w => w.ord.join(), tip: () => 'Tủ có phím con giáp ở khoang phải: thứ tự bấm nằm trên bảng trực ca ở khoang trái.' },
  { id: 'vent', st: 0, side: 0, need: ['lockb'], item: 'driver', tip: () => 'Tua vít trong tủ khoang phải mở được tấm lưới gió ở khoang trái. Gửi qua ống chuyển đồ.' },
  { id: 'poster', st: 0, side: 1, need: ['vent'], item: 'red', tip: () => 'Gửi tấm kính đỏ sang khoang phải rồi đặt lên tấm áp phích loạn màu.' },
  { id: 'drawer', st: 0, side: 0, want: w => w.code, tip: () => 'Mã ngăn kéo ở khoang trái là 3 số hiện ra trên áp phích khoang phải.' },
  { id: 'crank', st: 0, side: 1, need: ['drawer'], item: 'handle', tip: () => 'Cửa khoang phải kẹt vì thiếu tay quay. Tay quay nằm trong ngăn kéo khoang trái.' },
  { id: 'doora', st: 0, side: 0, want: w => [w.gau[1], w.gau[2], w.gau[0]].join(), tip: () => 'Bảng cửa khoang trái cần đúng 3 chỉ số trên đồng hồ ở khoang phải. Để ý tên từng đồng hồ.' },
  { id: 'doorb', st: 0, side: 1, need: ['crank'], want: w => w.pods.join(), tip: () => 'Năm công tắc ở cửa khoang phải bật tắt giống năm đèn buồng ngủ ở khoang trái.' },

  { id: 'torch', st: 1, tip: () => 'Có một chiếc đèn pin treo trên tường phòng máy.' },
  { id: 'bat0', st: 1, tip: w => 'Lục kỹ: ' + SPOTS[w.bat[0]] + '.' }, { id: 'bat1', st: 1, tip: w => 'Lục kỹ: ' + SPOTS[w.bat[1]] + '.' },
  { id: 'lamp', st: 1, need: ['torch', 'bat0', 'bat1'], tip: () => 'Trong túi: chọn cục pin rồi chạm vào đèn pin để lắp.' },
  { id: 'box', st: 1, want: w => w.sym.map(s => w.dig[s]).join(''), tip: () => 'Cầm đèn pin lên thì tường hiện số cạnh các hình. Thứ tự hình ghi trên hộp cầu chì.' },
  { id: 'fuse', st: 1, need: ['box'], want: w => w.fuse.join(), tip: () => 'Máy nào ăn nhiều điện hơn thì lắp cầu chì lớn hơn. Số điện ghi ở bảng công suất.' },
  { id: 'wire', st: 1, want: w => w.wire.join(), tip: () => 'Nối dây theo bản vẽ treo ở góc khác của phòng.' },
  { id: 'pow', st: 1, need: ['fuse', 'wire'], tip: () => 'Hai cầu dao ở hai đầu phòng. Mỗi người giữ một cái cùng lúc.' },

  { id: 'books', st: 2, want: w => w.books.join(), tip: () => 'Nhật ký trên bàn nói ba cuốn sách và thứ tự đọc. Bấm đúng thứ tự đó trên kệ.' },
  { id: 'desk', st: 2, need: ['books'], item: 'key', tip: () => 'Chìa khoá sau kệ sách mở ngăn bàn thuyền trưởng.' },
  { id: 'safe1', st: 2, want: w => w.gone.map(i => i + 1).join(''), tip: () => 'Tìm ba con giáp không có trong ảnh. Chuột là 1, Trâu là 2, cứ thế đếm tới.' },
  { id: 'safe2', st: 2, need: ['safe1'], want: w => w.star.join(), tip: () => 'Đi theo đường nối sao trên bản đồ, bắt đầu từ ngôi sao vàng.' },
  { id: 'safe3', st: 2, need: ['safe2'], want: w => clock12(w.watch + w.late).join(), tip: () => 'Đồng hồ quả quýt chạy trễ. Lật mặt sau để biết trễ bao nhiêu rồi cộng vào.' },
  { id: 'exit', st: 2, need: ['safe3'], item: 'card', tip: () => 'Thẻ từ trong két mở cửa ra buồng lái.' },

  { id: 'engine', st: 3, side: 1, want: w => [w.oxy + w.add, w.oxy + w.add - w.sub, 9 - w.oxy].join(), tip: () => 'Ghế phải đọc mức oxy, ghế trái có công thức tính ba cần gạt.' },
  { id: 'nav', st: 3, side: 0, need: ['engine'], tip: () => 'Ghế phải thấy thiên thạch, ghế trái lái. Đọc đường đi từng bước một.' },
  { id: 'pin', st: 3, side: 1, need: ['nav'], want: w => [...w.pin].reverse().join(''), tip: () => 'Ghép hai nửa mã theo thứ tự 1, 2, 3, 4 rồi nhập ngược từ cuối lên đầu.' },
  { id: 'go', st: 3, need: ['pin'], tip: () => 'Cả hai cùng giữ cần phóng 3 giây.' },
];
const BY = new Map(STEPS.map(s => [s.id, s])), ENDS = [['doora', 'doorb'], ['pow'], ['exit'], ['go']];
/** from: xong việc nào thì có đồ. gone: xong việc nào thì hết. st: dùng ở màn nào. side: nằm bên nào khi hai người bị tách. */
export const ITEMS: { id: string; n: string; from: string; gone: string; st: number; side: number }[] = [
  { id: 'driver', n: 'Tua vít', from: 'lockb', gone: 'vent', st: 0, side: 1 }, { id: 'red', n: 'Kính đỏ', from: 'vent', gone: 'poster', st: 0, side: 0 }, { id: 'handle', n: 'Tay quay', from: 'drawer', gone: 'crank', st: 0, side: 0 },
  { id: 'torch', n: 'Đèn pin', from: 'torch', gone: '', st: 1, side: 0 }, { id: 'bat0', n: 'Pin', from: 'bat0', gone: 'lamp', st: 1, side: 0 }, { id: 'bat1', n: 'Pin', from: 'bat1', gone: 'lamp', st: 1, side: 0 }, { id: 'fuses', n: 'Cầu chì', from: 'box', gone: 'fuse', st: 1, side: 0 },
  { id: 'key', n: 'Chìa khoá', from: 'books', gone: 'desk', st: 2, side: 0 }, { id: 'watch', n: 'Đồng hồ', from: 'desk', gone: 'safe3', st: 2, side: 0 }, { id: 'card', n: 'Thẻ từ', from: 'safe3', gone: 'exit', st: 2, side: 0 }, { id: 'half', n: 'Nửa mã', from: 'safe3', gone: 'pin', st: 3, side: 0 },
];
const FLAGS = new Set([...STEPS.map(s => s.id), ...ITEMS.map(i => 'to-' + i.id)]);

/* ---------- Tình hình chuyến đi ---------- */
export interface EView { w: World; /** màn, 4 là đã thoát */ st: number; f: Record<string, number>; bad: number; tips: string[]; ag: number; limit: number; left: number; lost: boolean; won: boolean; /** máy bay đang ở ô nào */ pos: number }
let memo: [number, World] | null = null; const worldOf = (s: number) => (memo?.[0] === s ? memo : memo = [s, world(s)] as [number, World])[1];
export function eview(run: Run, plays: Map<string, EPlay>): EView {
  const w = worldOf(run.seed), f: Record<string, number> = {}, tips = new Set<string>(); let bad = 0, ms = 0, ag = 0; for (const s of run.ps) { const p = plays.get(s.u); if (!p) continue; for (const k in p.f) f[k] = (f[k] ?? 0) + p.f[k]; bad += p.bad; ms = Math.max(ms, p.ms); ag = Math.max(ag, p.ag); for (const t of p.tip) tips.add(t); }
  let st = 0; while (st < 4 && ENDS[st].every(e => f[e])) st++; const limit = TIME[run.d] + ag * MORE, left = Math.max(0, limit - ms - bad * BAD - Math.min(TIPS, tips.size) * TIP), won = st === 4, pilot = plays.get(run.ps[lone(run) ? 0 : w.side]?.u);
  return { w, st, f, bad, tips: [...tips], ag, limit, left, won, lost: !won && !left, pos: pilot && pilot.pos >= 0 ? pilot.pos : START };
}
/** Người thứ mấy trong ps thì ngồi phía nào: 0 trái, 1 phải. */
export const sideOf = (run: Run, w: World, u: string) => run.ps.findIndex(p => p.u === u) === w.side ? 0 : 1;
export function bag(v: EView, side: number) { return ITEMS.filter(i => i.st === v.st && v.f[i.from] && !(i.gone && v.f[i.gone]) && (!SPLIT[v.st] || (i.side + (v.f['to-' + i.id] ?? 0)) % 2 === side)); }
export const can = (v: EView, id: string, side: number) => { const s = BY.get(id); return !!s && !v.lost && s.st === v.st && !v.f[id] && (s.side === undefined || s.side === side) && (s.need ?? []).every(n => v.f[n]) && (!s.item || bag(v, side).some(i => i.id === s.item)); };
export const answerOf = (id: string, w: World) => BY.get(id)?.want?.(w);
/** Việc kế tiếp nên làm: việc chưa xong đầu tiên mà mọi thứ cần trước đã xong. */
export const nextStep = (v: EView) => STEPS.find(s => s.st === v.st && !v.f[s.id] && !v.tips.includes(s.id) && (s.need ?? []).every(n => v.f[n]));
export const tipText = (id: string, w: World) => BY.get(id)?.tip(w) ?? '';
export const stars = (v: EView) => v.ag ? 1 : v.left >= v.limit / 3 ? 3 : v.left >= v.limit / 8 ? 2 : 1;

/* ---------- Kiểm tra dữ liệu từ máy khác ---------- */
type Any = Record<string, any>; const obj = (v: unknown): Any | null => v && typeof v === 'object' && !Array.isArray(v) ? v as Any : null, int = (v: unknown, a: number, b: number) => typeof v === 'number' && Number.isFinite(v) ? Math.floor(Math.min(b, Math.max(a, v))) : a;
export function okE(v: unknown): EPlay {
  const o = obj(v), p = newE(); if (!o) return p; for (const [k, n] of Object.entries(obj(o.f) ?? {})) if (FLAGS.has(k)) { const c = int(n, 0, 999); if (c) p.f[k] = c; }
  p.bad = int(o.bad, 0, 200); p.tip = [...new Set((Array.isArray(o.tip) ? o.tip : []).filter(t => BY.has(t)))].slice(0, TIPS) as string[]; p.ms = int(o.ms, 0, 1e8); p.ag = int(o.ag, 0, 50); p.h = ['pow0', 'pow1', 'go'].includes(o.h) ? o.h : ''; p.pos = int(o.pos, -1, GW * GH - 1); p.v = int(o.v, 0, 2); p.sw = o.sw === true; p.kp = ['pow0', 'pow1'].includes(o.kp) ? o.kp : ''; if (Array.isArray(o.xy) && o.xy.length === 3) p.xy = [int(o.xy[0], -800, 800), int(o.xy[1], -800, 800), int(o.xy[2], -315, 315)]; return p;
}
export function okRun(v: unknown, seat: (v: unknown) => Seat | null): Run | null {
  const o = obj(v); if (!o || typeof o.id !== 'string' || !/^e[\w-]{1,23}$/.test(o.id) || typeof o.at !== 'number' || !Number.isFinite(o.at)) return null; const ps = (Array.isArray(o.ps) ? o.ps : []).slice(0, 2).map(seat).filter((p): p is Seat => !!p); if (ps.length !== 2 || ps[0].u === ps[1].u) return null; return { id: o.id, at: Math.max(0, o.at), seed: int(o.seed, 0, 4294967295), d: int(o.d, 0, 2), ps };
}
