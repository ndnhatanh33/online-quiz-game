// Lưới mê cung 5 x 6 dùng cho bãi thiên thạch, sàn bẫy, hành lang laser.
export const GW = 5, GH = 6, START = GW * (GH - 1) + 2;
/** Đi được từ ô a tới ô b qua các ô trống trong bao nhiêu bước, -1 nếu không tới được. */
export function steps(rock: number[], a: number, b: number) { const d = new Map([[a, 0]]), q = [a]; for (const c of q) { if (c === b) return d.get(c)!; for (let k = 0; k < 4; k++) { const n = step(c, k); if (n >= 0 && !d.has(n) && !rock.includes(n)) { d.set(n, d.get(c)! + 1); q.push(n); } } } return -1; }
export function step(c: number, k: number) { const x = c % GW + [0, 1, 0, -1][k], y = Math.floor(c / GW) + [-1, 0, 1, 0][k]; return x < 0 || y < 0 || x >= GW || y >= GH ? -1 : y * GW + x; }
/** Sinh một mê cung: ô chặn và đích, đường ngắn nhất ít nhất 8 bước. */
export function maze(r: (n: number) => number) { for (;;) { const goal = r(GW), rock = [...Array(GW * GH).keys()].filter(c => c !== START && c !== goal && r(100) < 42); if (steps(rock, START, goal) >= 8) return { rock, goal }; } }
