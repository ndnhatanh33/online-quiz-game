// Thao tác trong trận Tỷ phú, dùng chung cho e2e tại chỗ và test trên trang thật.
import { PERMS } from '../src/rules.ts';
/** Chọn đáp án thứ k trong các đáp án còn bấm được. Câu sắp xếp thì chạm lần lượt từ mục k; mục cuối tự vào chỗ. */
export async function tap(p, k = 0) { if (await p.locator('.pad.sort').count()) for (const i of [0, 1, 2]) await p.locator('.a').nth((k + i) % 4).click(); else await p.locator('.a:not([disabled])').nth(k).click(); }
/** Chọn đúng một lượt trả lời theo số ghi trong trận: ô 0 đến 3, hoặc số thứ tự trong PERMS với câu sắp xếp. */
export async function put(p, sort, n) { for (const i of sort ? PERMS[n].slice(0, 3) : [n]) await p.locator('.a').nth(i).click(); }
/** Tắt câu lạ để trận chỉ có câu chọn đáp án. */
export async function plain(p) { const b = p.locator('#nums [data-m]'); if (await b.getAttribute('aria-pressed') === 'true') await b.click(); }
export const match = p => p.evaluate(() => { for (const k in localStorage) if (k.startsWith('ttp:room:') && !k.endsWith('-bot')) { const v = JSON.parse(localStorage[k]); if (v?.match) return v.match; } return null; });
