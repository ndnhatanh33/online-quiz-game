// Kiểu dữ liệu và hàm dùng chung của các trò hai người. Mỗi máy chỉ ghi phần CỦA MÌNH vào từng lượt, rồi hai máy tự ghép ra cùng một thế cờ.
// Mỗi lượt có đúng một người giữ đồng hồ, nên hai máy lệch giờ hay mạng chậm cũng không ra hai kết quả khác nhau.
import { hash, type Seat } from '../rules.ts';
export type Kind = 've' | 'bom' | 'hieu' | 'cam' | 'noi'; export const KINDS: Kind[] = ['ve', 'bom', 'hieu', 'cam', 'noi'];
export interface Duo { b: string; id: string; at: number; k: Kind; /** mức 0 đến 2 */ lv: number; seed: string; ps: [Seat, Seat]; /** câu do hai người tự soạn, chỉ dùng cho Hiểu nhau cỡ nào */ q: string[][] }
/** Phần của một người trong một lượt. Trường nào nghĩa gì thì do từng trò quy định. */
export interface Rec { a?: number; /** kết thúc lượt */ e?: number; /** số mili giây còn lại, chỉ người giữ đồng hồ ghi */ l?: number; /** đã bấm Tiếp */ n?: number; x?: number; s?: string; v?: string; w?: string[] }
export interface DPlay { r: Rec[]; /** nét vẽ của lượt đang chơi: số lượt, rồi các nét */ k: string }
export interface DView { /** lượt mấy */ i: number; n: number; st: 'pick' | 'play' | 'show' | 'end'; /** ghế giữ đồng hồ, -1 là không tính giờ */ own: number; /** thời gian cả lượt */ ms: number; /** điểm riêng của mỗi ghế */ sc: [number, number]; /** đang chờ ghế nào */ wait: number[]; /** đổi là đồng hồ chạy lại từ đầu; không có thì theo lượt */ tk?: string }
export interface Rules { n: (d: Duo) => number; view: (d: Duo, r: [Rec[], Rec[]]) => DView; /** hết giờ thì người giữ đồng hồ ghi gì */ late: (d: Duo, r: [Rec[], Rec[]], v: DView) => Rec }
/** Trộn theo hạt giống: hai máy ra cùng một thứ tự. */
export const mix = <T,>(a: readonly T[], seed: string): T[] => a.map((x, i) => [hash(seed + '/' + i), x] as const).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export const pickOf = <T,>(a: readonly T[], seed: string): T => a[Math.floor(hash(seed) * a.length)];
/** Các dòng nội dung, bỏ dòng trống và dòng chú thích. */
export const lines = (t: string) => t.split('\n').map(s => s.trim()).filter(s => s && s[0] !== '#');
