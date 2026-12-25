// Manh mối của Thoát tàu mà người bên này phải kể cho người bên kia. Các phòng mới tự sinh manh mối trong rooms/build.ts.
import { GAUGE, levers, pinOf } from './escape.ts'; import type { Clue } from './rooms/build.ts'; import { Z } from './zoo.ts';
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), words = (s: string) => plain(s).match(/[a-z]+/g) ?? [], digits = (s: string) => s.replace(/\D/g, ''), has = (s: string, code: string) => digits(s).includes(code);
const animals = Z.map(z => plain(z[0]));
export const CLUES: Clue[] = [
  { o: 'roster', st: 0, side: 0, for: 'lockb', say: w => 'Bảng trực ca: ' + w.ord.map((z, i) => `ca ${i + 1} ${Z[z][0]}`).join(', '), ok: (s, w) => words(s).filter(x => animals.includes(x)).join() === w.ord.map(z => animals[z]).join() },
  { o: 'gauges', st: 0, side: 1, for: 'doora', say: w => 'Ba đồng hồ: ' + GAUGE.map((n, i) => `${n} ${w.gau[i]}`).join(', '), ok: (s, w) => has(s, w.gau.join('')) || has(s, [w.gau[1], w.gau[2], w.gau[0]].join('')) },
  { o: 'poster', st: 0, side: 1, for: 'drawer', need: 'poster', say: w => 'Áp phích qua kính đỏ hiện số ' + [...w.code].join(' '), ok: (s, w) => has(s, w.code) },
  { o: 'beds', st: 0, side: 0, for: 'doorb', say: w => 'Đèn 5 buồng ngủ từ trái qua: ' + w.pods.map(p => p ? 'sáng' : 'tắt').join(', '), ok: (s, w) => { const a = words(s).filter(x => ['sang', 'bat', 'tat'].includes(x)).map(x => x === 'tat' ? 0 : 1); return a.join() === w.pods.join() || digits(s) === w.pods.join(''); } },
  { o: 'rule', st: 3, side: 0, for: 'engine', say: w => w.tw.form ? `Công thức: Nhiên liệu = 9 - Oxy, Động cơ = Oxy + ${w.add}, Lá chắn = Động cơ - ${w.sub}` : `Công thức: Nhiên liệu = Oxy + ${w.add}, Động cơ = Nhiên liệu - ${w.sub}, Lá chắn = 9 - Oxy`, ok: (s, w) => digits(s) === (w.tw.form ? `9${w.add}${w.sub}` : `${w.add}${w.sub}9`) || has(s, levers(w).join('')) },
  { o: 'it-half', st: 3, side: 0, for: 'pin', need: 'nav', say: w => `Nửa mã: số thứ nhất là ${w.pin[0]}, số thứ ba là ${w.pin[2]}`, ok: (s, w) => digits(s) === w.pin[0] + w.pin[2] || has(s, w.pin) || has(s, pinOf(w)) },
];
