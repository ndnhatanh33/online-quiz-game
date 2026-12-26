// Lịch hù dọa của một chuyến, sinh từ seed nên hai máy ra giống nhau.
import { hash } from '../rules.ts';
export type Kind = 'flicker' | 'knock' | 'whisper' | 'shadow' | 'face'; export interface Fright { at: number; k: Kind }
const SOFT: Kind[] = ['flicker', 'knock', 'whisper', 'shadow'], MINUTE = 60000;
/** Lịch của một chuyến: món nhẹ cách nhau 45 tới 100 giây, mặt ma cách nhau 3 tới 5 phút và không sớm hơn 2 phút rưỡi. mild: mặt ma thưa bằng nửa. */
export function plan(seed: number, mild = false, until = 40 * MINUTE): Fright[] { const r = (k: string) => hash(seed + '/hu/' + k), out: Fright[] = []; const far = mild ? 2 : 1; let big = (2.5 + r('b') * 1.5) * far * MINUTE; for (let t = 30000 + r('a') * 30000, i = 0; t < until; i++) { if (t >= big) { out.push({ at: t, k: 'face' }); big = t + (3 + r('g' + i) * 2) * far * MINUTE; } else out.push({ at: t, k: SOFT[Math.floor(r('k' + i) * SOFT.length)] }); t += 45000 + r('t' + i) * 55000; } return out; }
