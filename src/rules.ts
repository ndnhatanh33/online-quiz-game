// Luật chơi, toán thuần, không đụng tới mạng hay giao diện. Có test ở tests/rules.test.ts.
// Không máy nào làm trọng tài: mỗi máy tự tính ra trận đang ở đâu từ trạng thái của mọi người, nên cùng dữ liệu thì cùng kết quả.

declare const __VER__: string;
/** Mã bản game, tính từ luật và nội dung lúc đóng gói. Hai máy khác mã thì không chơi chung được. */
export const VER = typeof __VER__ === 'string' ? __VER__ : 'thu';
export type Level = 1 | 2 | 3;
/** a: đáp án đúng, w: ba đáp án sai, e: giải thích */
export interface Q { id: string; t: string; l: Level; q: string; a: string; w: [string, string, string]; e: string; /** 1: đoán emoji, dãy emoji ở p. 2: sắp xếp, thứ tự đúng là a rồi tới w */ k?: 1 | 2; p?: string }
/** by: id người soạn, nếu là câu đố nhau */
export interface Item extends Q { by?: string }
export interface Seat { u: string; n: string; z: number }
export interface Match { id: string; /** giờ bắt đầu, trận mới hơn thắng */ at: number; ps: Seat[]; /** số câu chính, phần sau là câu phụ */ base: number; items: Item[]; dares: string[] }
/** Phần chơi của một người trong một trận. a: câu -> vị trí đã chọn; r: đã sẵn sàng qua bao nhiêu câu; sk: [câu, người, 0 hết giờ hoặc bị bỏ qua | 1 bỏ qua lúc chờ sẵn sàng | 2 bị nhắc đủ lần mà không chốt]; n: [câu, số lần đã nhắc] */
export interface Play { a: Record<number, number>; r: number; sk: [number, string, 0 | 1 | 2][]; n: [number, number]; /** câu dùng 50:50 */ f: number; /** câu dùng nhân đôi */ d: number; /** số lần đã quay thử thách */ sp: number; /** câu -> ms từ lúc câu hiện ra trên máy mình tới lúc chốt */ ms: Record<number, number> }
export const newPlay = (): Play => ({ a: {}, r: 0, sk: [], n: [-1, 0], f: -1, d: -1, sp: 0, ms: {} });

export const MONEY: Record<Level, number> = { 1: 100, 2: 200, 3: 300 };
export const OWN = 200, STREAK_FROM = 3, STREAK = 50, /** thưởng cho người trả lời đúng nhanh nhất */ FAST = 50, TIES = 3, MAX = 8, COUNTS = [10, 15, 20], OWN_MAX = 5;
export const TOPICS = ['Xã hội', 'Lịch sử', 'Giải trí', 'Hội hoạ', 'Kinh tế', 'Thể thao', 'Thời gian', 'Phim ảnh', 'Ca nhạc', 'Sách & tạp chí',
  // Phòng chơi lưu chủ đề theo số thứ tự: chỉ thêm vào cuối
  'Showbiz Việt', 'Meme & Gen Z', 'K-pop & phim Hàn', 'Game & anime', 'Ẩm thực', 'Du lịch', 'Công nghệ & AI', 'Đố mẹo & ca dao', 'Đoán emoji', 'Sắp xếp'];
/** Mọi cách xếp bốn mục; lượt trả lời câu sắp xếp là số thứ tự trong bảng này. */
export const PERMS: number[][] = [0, 1, 2, 3].flatMap(a => [0, 1, 2, 3].flatMap(b => [0, 1, 2, 3].flatMap(c => new Set([a, b, c]).size === 3 ? [[a, b, c, 6 - a - b - c]] : [])));
export const permOf = (s: readonly number[]) => PERMS.findIndex(p => p.join() === s.join());
/** Câu này có bao nhiêu cách trả lời. */
export const ways = (q: Q) => q.k === 2 ? PERMS.length : 4;
/** Mỗi câu tối đa LIMIT ms; nhắc tối đa NUDGES lần, cách nhau GAP; sau lần cuối còn LAST ms để chốt. */
export const LIMIT = 60000, NUDGES = 3, GAP = 10000, LAST = 10000;
export const LEVELS = ['', 'Dễ', 'Vừa', 'Khó'];

/** Số giả ngẫu nhiên 0..1 từ một chuỗi, giống nhau trên mọi máy. */
export function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
export const worth = (it: Item) => it.by ? OWN : MONEY[it.l];
/** Thứ tự 4 đáp án của câu i: 0 là đáp án đúng, 1..3 là sai. */
export function order(m: Match, i: number) { const o = [0, 1, 2, 3]; for (let k = 3; k > 0; k--) { const j = Math.floor(hash(m.id + '/' + i + '/' + k) * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; } return o; }
export const options = (m: Match, i: number) => order(m, i).map(k => k ? m.items[i].w[k - 1] : m.items[i].a);
/** Đáp án đúng: vị trí của nó, hoặc với câu sắp xếp là số thứ tự trong PERMS của dãy vị trí đúng. */
export const right = (m: Match, i: number) => { const o = order(m, i); return m.items[i].k === 2 ? permOf([0, 1, 2, 3].map(k => o.indexOf(k))) : o.indexOf(0); };
/** Hai vị trí bị 50:50 bỏ đi. */
export function halved(m: Match, i: number, u: string) { if (m.items[i].k === 2) return []; const keep = 1 + Math.floor(hash(m.id + '/50/' + i + '/' + u) * 3); return order(m, i).map((k, p) => k && k !== keep ? p : -1).filter(p => p >= 0); }

export interface Row extends Seat { score: number; streak: number; best: number; right: number; rank: number; /** đúng theo chủ đề */ by: Record<string, number> }
export interface Turn { /** vị trí đã chọn, -1 nếu không trả lời */ pick: number; ok: boolean; got: number; dbl: boolean; /** bị nhắc đủ lần mà không chốt */ late: boolean; /** phần tiền nhận từ người bị nhắc, đã nằm trong got */ gift: number; /** đúng và nhanh nhất, tiền thưởng đã nằm trong got */ fast: boolean }
export interface View { i: number; stage: 'ask' | 'show' | 'end'; tie: boolean; rows: Row[]; /** ai phải trả lời câu này */ need: string[]; /** đang chờ ai */ wait: string[]; /** kết quả từng câu đã lật */ turns: Record<string, Turn>[] }

export function view(m: Match, plays: ReadonlyMap<string, Play>): View {
  const rows: Row[] = m.ps.map(p => ({ ...p, score: 0, streak: 0, best: 0, right: 0, rank: 1, by: {} })), all = m.ps.map(p => p.u), turns: View['turns'] = [], sk = new Set<string>();
  for (const p of plays.values()) for (const [i, u, k] of p.sk) sk.add(i + '/' + u + '/' + k);
  const done = (x: Omit<View, 'rows' | 'turns'>): View => { for (const r of rows) r.rank = 1 + rows.filter(o => o.score > r.score).length; return { ...x, rows, turns }; };
  for (let i = 0; i < m.items.length; i++) {
    const it = m.items[i], tie = i >= m.base; let need = all.filter(u => u !== it.by), next = all;
    if (tie) { const top = Math.max(...rows.map(r => r.score)); need = next = rows.filter(r => r.score === top).map(r => r.u); if (need.length < 2) return done({ i, stage: 'end', tie, need: [], wait: [] }); }
    const cut = (u: string) => sk.has(i + '/' + u + '/0'), late = (u: string) => !cut(u) && sk.has(i + '/' + u + '/2'), out = (u: string) => cut(u) || late(u), pick = (u: string) => plays.get(u)?.a[i];
    const wait = need.filter(u => !out(u) && pick(u) === undefined); if (wait.length) return done({ i, stage: 'ask', tie, need, wait });
    const ok = right(m, i), turn: Record<string, Turn> = {};
    // mỗi máy tự đo từ lúc câu hiện trên máy mình, nên mạng chậm không bị thiệt; bằng nhau thì cùng được thưởng
    const took = (u: string) => !out(u) && pick(u) === ok ? plays.get(u)?.ms[i] ?? Infinity : Infinity, first = need.length > 1 ? Math.min(...need.map(took)) : Infinity;
    for (const r of rows) {
      if (!need.includes(r.u)) continue; const p = out(r.u) ? -1 : pick(r.u)!, good = p === ok, dbl = !tie && plays.get(r.u)?.d === i; let got = 0;
      // phòng 2 người: người kia bị nhắc đủ lần mà không chốt thì tiền câu đó về mình, miễn là mình đúng
      const gift = good && rows.length === 2 && need.some(u => u !== r.u && late(u)) ? worth(it) : 0;
      if (good) { r.right++; r.by[it.t] = (r.by[it.t] ?? 0) + 1; if (!tie) r.best = Math.max(r.best, ++r.streak); got = worth(it) * (dbl ? 2 : 1) + (!tie && r.streak >= STREAK_FROM ? STREAK : 0); } else r.streak = 0; got += gift; const fast = first < Infinity && took(r.u) === first; if (fast) got += FAST;
      r.score += got; turn[r.u] = { pick: p, ok: good, got, dbl, late: late(r.u), gift, fast };
    }
    turns.push(turn); const slow = next.filter(u => !sk.has(i + '/' + u + '/1') && (plays.get(u)?.r ?? 0) <= i); if (slow.length) return done({ i, stage: 'show', tie, need, wait: slow });
  }
  return done({ i: m.items.length, stage: 'end', tie: false, need: [], wait: [] });
}
/** Người bét bảng phải quay thử thách. Tất cả bằng điểm thì không ai. */
export const losers = (rows: Row[]) => { const low = Math.min(...rows.map(r => r.score)); return rows.some(r => r.score > low) ? rows.filter(r => r.score === low).map(r => r.u) : []; };
export function dare(m: Match, u: string, spin: number) { const n = m.dares.length; if (!n || spin < 1) return ''; const first = Math.floor(hash(m.id + '/dare/' + u) * n); return m.dares[spin < 2 || n < 2 ? first : (first + 1 + Math.floor(hash(m.id + '/dare2/' + u) * (n - 1))) % n]; }

/* ---------- Dựng một trận ---------- */
const words = (s: string) => new Set(s.toLowerCase().replace(/[^\p{L}\d ]/gu, '').split(' ').filter(x => x.length > 1));
/** Hai câu hỏi gần như một, chỉ khác năm hay tên: không cho ra chung một trận. */
export function alike(a: string, b: string) { const x = words(a), y = words(b); let n = 0; for (const w of x) if (y.has(w)) n++; return n / (x.size + y.size - n) > .6; }
export interface Setup { id: string; at: number; ps: Seat[]; count: number; topics: string[]; /** câu có sẵn */ pool: Q[]; /** câu import */ extra: Q[]; /** chỉ dùng câu import */ only: boolean; /** câu tự soạn của từng người */ own: Record<string, Q[]>; dares: string[]; seen: ReadonlySet<string>; /** không xen câu emoji và câu sắp xếp khi để chủ đề ngẫu nhiên */ plain?: boolean; rnd?: () => number }
export function build(o: Setup): Match {
  const rnd = o.rnd ?? Math.random, mix = <T,>(a: T[]) => { const b = [...a]; for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b; };
  const pool = mix([...(o.only && o.extra.length ? [] : o.pool.filter(q => o.topics.length ? o.topics.includes(q.t) : !o.plain || !q.k)), ...o.extra]), used = new Set<string>(), times: Record<string, number> = {};
  // ưu tiên: đúng độ khó, chưa ra lần nào, chủ đề ít xuất hiện nhất
  const got: string[] = [], find = (l: Level, not: Set<string>, k?: number) => { let best: Q | null = null, cost = 1e9; for (const q of pool) { if (used.has(q.id) || not.has(q.id)) continue; const c = (k === undefined || (q.k ?? 0) === k ? 0 : 1e5) + Math.abs(q.l - l) * 1000 + (o.seen.has(q.id) ? 100 : 0) + (times[q.t] ?? 0); if (c < cost) { cost = c; best = q; } } return best; };
  const take = (l: Level, k?: number) => { const not = new Set<string>(); let best = find(l, not, k); while (best && !best.k && got.some(x => alike(x, best!.q))) { not.add(best.id); best = find(l, not, k); } best ??= find(l, new Set(), k); if (best) { if (!best.k) got.push(best.q); used.add(best.id); times[best.t] = (times[best.t] ?? 0) + 1; } return best; };
  const n3 = Math.floor(o.count / 3), n2 = Math.floor((o.count - n3) / 2), main: Item[] = [], wish = mix([...Array(o.count)].map((_, i) => i < Math.round(o.count / 8) ? 1 : i < Math.round(o.count / 4) ? 2 : 0)); /* để ngẫu nhiên thì khoảng 1/4 số câu là dạng mới */ for (const [l, n] of [[1, o.count - n3 - n2], [2, n2], [3, n3]] as [Level, number][]) for (let k = 0; k < n; k++) { const q = take(l, o.topics.length ? undefined : wish.pop()); if (q) main.push(q); }
  main.sort((a, b) => a.l - b.l);
  // câu đố nhau: mỗi người góp số câu bằng nhau, xen đều vào giữa trận
  const each = Math.min(OWN_MAX, Math.floor(10 / o.ps.length), ...o.ps.map(p => o.own[p.u]?.length ?? 0)), own: Item[] = []; const lists = o.ps.map(p => mix(o.own[p.u] ?? []).map(q => ({ ...q, by: p.u }))); for (let k = 0; k < each; k++) for (const l of lists) own.push(l[k]);
  const items: Item[] = [...main]; own.forEach((q, k) => items.splice(Math.min(items.length, Math.round((k + 1) * main.length / (own.length + 1)) + k), 0, q));
  const base = items.length; for (let k = 0; k < TIES; k++) { const q = take(3, o.topics.length ? undefined : 0); if (q) items.push(q); }
  return { id: o.id, at: o.at, ps: o.ps, base, items, dares: o.dares };
}
export const money = (n: number) => n >= 1000 ? (n / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ' : n + ' triệu';
