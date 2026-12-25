import '@fontsource-variable/unbounded/index.css'; import '@fontsource-variable/lexend/index.css'; import './icons.css'; import './style.css';
import gsap from 'gsap'; import confetti from 'canvas-confetti'; import qrcode from 'qrcode-generator';
import { COUNTS, GAP, LAST, LEVELS, LIMIT, MONEY, NUDGES, OWN, OWN_MAX, STREAK, STREAK_FROM, TIES, TOPICS, dare, halved, losers, money, options, right, worth, type Q, type View } from './rules.ts';
import { EMO, Game, okCfg, okQ, qid, text, ZOO, type Ev, type Store } from './sync.ts';
import { newCode, okCode, p2pRoom, secret, type RoomLike } from './p2p.ts';
import { cells, fromFile, questions } from './import.ts'; import { parse } from './bank.ts'; import { bgm, music, play, snd } from './sound.ts'; import { Bot, LEVEL, pair } from './bot.ts'; import { balloon, face, Z } from './zoo.ts';

const $ = <T extends HTMLElement = HTMLElement>(i: string) => document.getElementById(i) as T, H = <T,>(a: readonly T[], f: (x: T, i: number) => string) => a.map(f).join('');
const esc = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), ic = (n: string) => `<i class="ph ph-${n}"></i>`, all = <T extends HTMLElement = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (calm) gsap.globalTimeline.timeScale(50);
const POOL: Q[] = Object.values(import.meta.glob('../data/*.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>).flatMap(s => parse(s).qs);
const DARES = ['Hát một đoạn bài người thắng chọn', 'Bao người thắng một ly nước', 'Gọi người thắng là "đại gia" hết hôm nay', 'Kể một chuyện xấu hổ hồi đi học', 'Bắt chước tiếng con giáp của mình', 'Khen người thắng ba câu thật lòng', 'Để người thắng chọn món ăn lần tới', 'Gửi một tấm hình selfie mặt xấu'];
const SOLO_DARES = ['Hít đất 10 cái', 'Uống hết một ly nước', 'Đứng dậy vươn vai 30 giây', 'Hát to một câu nhạc Tết', 'Nhắn tin khen một người bạn', 'Cất điện thoại 10 phút', 'Dọn gọn bàn trong 2 phút', 'Bắt chước tiếng con giáp của mình'];
const TICONS = ['globe-hemisphere-east', 'bank', 'mask-happy', 'palette', 'chart-line-up', 'soccer-ball', 'hourglass-medium', 'film-slate', 'music-notes', 'book-open', 'microphone-stage', 'smiley-wink', 'heart', 'game-controller', 'bowl-food', 'airplane-tilt', 'robot', 'puzzle-piece'];

/* ---------- Lưu trên máy ---------- */
const db = { get: (k: string): any => { try { return JSON.parse(localStorage.getItem('ttp:' + k) ?? 'null'); } catch { return null; } }, set: (k: string, v: unknown) => { try { localStorage.setItem('ttp:' + k, JSON.stringify(v)); } catch { /* máy chặn lưu */ } } };
const uid: string = /^[\w-]{12}$/.test(db.get('uid') ?? '') ? db.get('uid') : newCode().slice(0, 12); db.set('uid', uid); snd.on = db.get('snd') !== false; bgm.on = db.get('bgm') !== false;
let own: Q[] = (db.get('own') ?? []).map(okQ).filter(Boolean).slice(0, OWN_MAX), dares: string[] = (db.get('dares') ?? []).map((d: unknown) => text(d, 90)).filter(Boolean), extra: Q[] = (db.get('extra') ?? []).map(okQ).filter(Boolean), only = db.get('only') === true; const seen = new Set<string>(db.get('seen') ?? []);
let zoo = Number.isInteger(db.get('z')) ? Math.min(ZOO - 1, Math.max(0, db.get('z'))) : Math.floor(Math.random() * ZOO), code = '', g: Game | null = null, room: RoomLike | null = null, stopped = false, bot: Bot | null = null, level = [0, 1, 2].includes(db.get('lv')) ? db.get('lv') as number : 1;

/* ---------- Cảnh nền, thông báo ---------- */
all('.beams').forEach(b => { b.innerHTML = '<i></i><i></i><i></i>'; [...b.children].forEach((x, i) => calm ? gsap.set(x, { rotation: -32 + i * 32 }) : gsap.fromTo(x, { rotation: -44 + i * 32 }, { rotation: -20 + i * 32, duration: 5 + i, yoyo: true, repeat: -1, ease: 'sine.inOut' })); });
$('wins').innerHTML = H([...Array(33)], (_, i) => `<rect x="${27 + i % 3 * 12}" y="${46 + Math.floor(i / 3) * 18.5}" width="7" height="9" fill="${i * 7 % 5 < 2 ? '#ffcb3d' : '#2b7bd0'}"/>`);
const toast = (s: string) => { $('toast').textContent = s; gsap.killTweensOf('#toast'); gsap.timeline().fromTo('#toast', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: .25 }).to('#toast', { opacity: 0, duration: .3, delay: calm ? 120 : 2.4 }); };
const boom = (y = .35) => void confetti({ particleCount: 70, spread: 75, origin: { y }, colors: ['#ffcb3d', '#fff', '#49c5f5', '#ff6a55'], disableForReducedMotion: true });
const name = (u: string) => u === uid ? 'Bạn' : g?.match?.ps.find(p => p.u === u)?.n ?? g?.others.get(u)?.s.n ?? 'Ai đó', names = (a: string[]) => a.map(name).join(', ');

/* ---------- Ngăn kéo ---------- */
let sheet = '', back: HTMLElement | null = null;
function open(k: string, title: string, html: string) { back = document.activeElement as HTMLElement; sheet = k; $('sh').textContent = title; $('sb').innerHTML = html; $('sheet').hidden = $('shade').hidden = false; gsap.fromTo('#sheet', { yPercent: 100 }, { yPercent: 0, duration: .32, ease: 'power3.out' }); ($('sb').querySelector<HTMLElement>('[autofocus]') ?? $('sx')).focus(); }
const shut = () => { if (!sheet) return; sheet = ''; $('sheet').hidden = $('shade').hidden = true; $('sb').innerHTML = ''; back?.focus(); };
$('sx').onclick = $('shade').onclick = shut; addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

/* ---------- Chọn con giáp ---------- */
$('pick').innerHTML = H(Z, (z, i) => `<button data-i="${i}">${face(i)}<span>${z[0]}</span></button>`);
const paint = () => { const taken = g ? g.here().filter(s => s.u !== uid).map(s => s.z) : []; [...$('pick').children].forEach((b, k) => { b.setAttribute('aria-pressed', String(k === zoo)); b.classList.toggle('busy', taken.includes(k)); }); };
const slide = (i: number, smooth = true) => $('pick').scrollTo({ left: i * 180, behavior: smooth && !calm ? 'smooth' : 'instant' }); let settle = 0;
function choose(i: number) { if (i === zoo) return; if (g?.here().some(s => s.u !== uid && s.z === i)) { toast(Z[i][0] + ' có người chọn rồi'); return; } zoo = i; db.set('z', i); if (g) { g.me.z = i; g.touch(); } paint(); gsap.fromTo($('pick').children[i].firstElementChild, { rotation: -10 }, { rotation: 0, duration: .7, ease: 'elastic.out(1.2,.4)' }); }
$('pick').addEventListener('scroll', () => { clearTimeout(settle); settle = window.setTimeout(() => { if (!$('lobby').hidden) choose(Math.max(0, Math.min(ZOO - 1, Math.round($('pick').scrollLeft / 180)))); }, 120); }, { passive: true });
$('pick').onclick = e => { const b = (e.target as Element).closest('button'); if (b) { slide(+b.dataset.i!); choose(+b.dataset.i!); play('tap'); } };

/* ---------- Vào phòng ---------- */
const hashCode = () => { const c = new URLSearchParams(location.hash.slice(1)).get('r') ?? ''; return okCode(c) ? c : ''; };
code = hashCode(); const setHome = () => { $('hint').textContent = code ? 'Bạn được mời vào phòng. Chọn con giáp và đặt tên.' : 'Chọn con giáp, đặt tên rồi rủ bạn vào chơi.'; $('join').textContent = code ? 'Vào phòng' : 'Tạo phòng'; $<HTMLInputElement>('name').value = db.get('name') ?? ''; $('solo').hidden = !!code; }; setHome();
const nick = () => { const n = text($<HTMLInputElement>('name').value, 14); if (!n) { toast('Bạn chưa đặt tên'); $('name').focus(); } else db.set('name', n); return n; };
$('enter').onsubmit = e => { e.preventDefault(); const n = nick(); if (!n) return; const host = !code; if (host) { code = newCode(); history.replaceState(null, '', '#r=' + code); } void enter(n, host); };
addEventListener('hashchange', () => { if (hashCode() !== code) location.reload(); });
async function enter(n: string, host: boolean) {
  $<HTMLButtonElement>('join').disabled = true; let s: Awaited<ReturnType<typeof secret>>; try { s = await secret(code); room = await p2pRoom(s); } catch (e) { console.error(e); $<HTMLButtonElement>('join').disabled = false; toast('Trình duyệt này không mở được phòng. Hãy dùng link https.'); return; }
  // chỉ giữ dữ liệu của 5 phòng gần nhất
  const list: string[] = [s.topic, ...(db.get('rooms') ?? []).filter((r: string) => r !== s.topic)]; for (const r of list.splice(5)) try { localStorage.removeItem('ttp:room:' + r); } catch { /* bỏ qua */ } db.set('rooms', list); sit(n, host, s.topic); if (host) invite();
}
/** Đấu với máy: không dùng mạng, phòng nằm trong trang. #may trên địa chỉ để tải lại trang vẫn vào đúng trận. */
function solo(n: string, fresh: boolean) {
  if (fresh) for (const k of ['may', 'may-bot']) db.set('room:' + k, null); history.replaceState(null, '', '#may'); const [a, b] = pair('chơi với máy, không cần mạng'); room = a; sit(n, true, 'may');
  bot = new Bot(b, { get: () => db.get('room:may-bot'), set: (_k, v) => db.set('room:may-bot', v) }, (zoo + 6) % ZOO, okCfg(null), g!.me.jo, () => level); $('invite').hidden = $('town').hidden = true; $('lv').hidden = false; loop();
}
$('solo').onclick = () => { const n = nick(); if (n) solo(n, true); };
$('lv').onclick = () => { if (g?.match) return; level = (level + 1) % 3; db.set('lv', level); play('tap'); draw(); };
function sit(n: string, host: boolean, topic: string) {
  const store: Store = { get: () => db.get('room:' + topic), set: (_k, v) => db.set('room:' + topic, v) };
  g = new Game(room!, store, { u: uid, n, z: zoo, h: host, cfg: okCfg(db.get('cfg')), own, dr: dares }); g.me.xn = extra.length; g.onNote = toast; g.onEvent = onEvent; g.onLine = l => { if (l.u !== uid) play('msg'); bubble(l.s, l.u); if (sheet === 'chat') drawLog(); else if (l.u !== uid) { all('#oc,#lchat,#echat').forEach(b => b.classList.add('new')); if ($('game').hidden) toast(l.n + ': ' + l.s); } };
  // cùng một người mở hai tab: tab mới chơi tiếp, tab cũ dừng
  try { const me = newCode(), bc = new BroadcastChannel('ttp-' + topic); bc.onmessage = e => { if (e.data !== me && !stopped) { stopped = true; open('dup', 'Đang mở ở tab khác', '<p>Game đang chạy ở một tab khác trên máy này.</p><button class="go" id="here">Chơi ở tab này</button>'); $('here').onclick = () => location.reload(); } }; bc.postMessage(me); } catch { /* trình duyệt cũ */ }
  $('home').hidden = true; $('room').hidden = false; setInterval(loop, 100); loop();
}
let lamp: { release(): Promise<void> } | null = null; const wake = async () => { try { if (g?.match && !lamp && document.visibilityState === 'visible') { const l = await (navigator as any).wakeLock?.request('screen'); if (l) { lamp = l; l.addEventListener('release', () => lamp = null); } } } catch { /* máy không cho giữ sáng */ } };

/* ---------- Sảnh ---------- */
$('topics').innerHTML = `<button data-i="-1">${ic('shuffle')}Ngẫu nhiên</button>` + H(TOPICS, (t, i) => `<button data-i="${i}">${ic(TICONS[i])}${esc(t)}</button>`); $('nums').innerHTML = H(COUNTS, c => `<button data-c="${c}">${c} câu</button>`);
const edit = (f: (c: { t: number[]; c: number }) => void) => { if (!g) return; if (!g.mine) { toast('Chủ phòng chọn phần này'); return; } const c = structuredClone(g.cfg()); f(c); g.me.cfg = c; db.set('cfg', c); g.touch(); play('tap'); draw(); };
// Danh sách chủ đề rỗng là "Ngẫu nhiên": game tự phối mọi chủ đề
$('topics').onclick = e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (b) edit(c => { const i = +b.dataset.i!, next = c.t.includes(i) ? c.t.filter(k => k !== i) : [...c.t, i]; c.t = i < 0 || next.length === TOPICS.length ? [] : next; }); };
$('nums').onclick = e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (b) edit(c => { c.c = +b.dataset.c!; }); };
$('start').onclick = () => { if (!g) return; if (g.mine && g.here().length < 2) return invite(); if (g.start(POOL, extra, only, seen, bot ? SOLO_DARES : DARES)) play('next'); };
let railT: string | null = null; // chủ đề khách thấy lần trước: đổi thì cuộn tới chỗ đang chọn
function drawLobby() {
  const s = g!, h = s.here(), cfg = s.cfg(), boss = s.boss(), mine = s.mine;
  $('crew').innerHTML = H(h, p => `<div class="m"><span style="background:${Z[p.z][1]}">${face(p.z)}</span><small>${p.u === boss ? ic('crown') : ''}${esc(p.u === uid ? 'Bạn' : p.n)}</small></div>`) + (h.length < 2 ? '<p>Chưa có ai khác. Bấm mã QR để mời.</p>' : '');
  [...$('topics').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i ? cfg.t.includes(i - 1) : !cfg.t.length))); if (!mine && railT !== (railT = cfg.t.join())) { const r = $('topics'), b = r.querySelector<HTMLElement>('[aria-pressed=true]'); if (b) r.scrollLeft += b.getBoundingClientRect().left - r.getBoundingClientRect().left - 16; } [...$('nums').children].forEach(b => b.setAttribute('aria-pressed', String(+(b as HTMLElement).dataset.c! === cfg.c)));
  $('room').classList.toggle('guest', !mine); $('town').lastElementChild!.textContent = `Đố nhau (${own.length})`; $('tdare').lastElementChild!.textContent = `Thử thách (${dares.length})`; $('lv').lastElementChild!.textContent = 'Máy: ' + LEVEL[level]; $('txls').hidden = !mine; $('txls').lastElementChild!.textContent = `Excel (${extra.length})`;
  const b = $<HTMLButtonElement>('start'); b.disabled = !mine; b.textContent = mine ? h.length < 2 ? 'Mời bạn vào phòng' : 'Cất cánh' : boss ? `Chờ ${h.find(p => p.u === boss)?.n ?? 'chủ phòng'} bắt đầu` : room!.connected() ? 'Đang tìm chủ phòng' : 'Đang kết nối';
  const z = s.me.z; if (z !== zoo) { zoo = z; db.set('z', z); slide(z); } paint();
}
function invite() {
  const q = qrcode(0, 'M'); q.addData(location.href); q.make();
  open('invite', 'Mời bạn vào phòng', `<div class="qr">${q.createSvgTag({ cellSize: 4, margin: 8, scalable: true })}</div><p>Quét mã hoặc gửi link. Không cần tài khoản. Ai có link này đều vào được phòng.</p><div class="two"><button class="alt" id="cp">${ic('link')} Copy link</button><button class="go" id="shr">Gửi link</button></div>`);
  $('cp').onclick = async () => { try { await navigator.clipboard.writeText(location.href); toast('Đã copy link'); } catch { toast('Không copy được, hãy copy trên thanh địa chỉ'); } }; if (navigator.share) $('shr').onclick = () => void navigator.share({ title: 'Trở thành Tỷ phú', text: 'Vào đấu với mình nè', url: location.href }).catch(() => {}); else { $('shr').textContent = 'Xong'; $('shr').onclick = shut; }
}
$('invite').onclick = invite;
$('town').onclick = editOwn;
function editOwn() {
  open('own', 'Câu hỏi đố nhau', `<p>Soạn tối đa ${OWN_MAX} câu về bản thân hay kỷ niệm. Bạn không trả lời câu của mình. Mỗi người góp số câu bằng nhau nên ai cũng cần soạn thì mới dùng.</p><div class="list" id="ol"></div><form id="of" class="stack"><input id="oq" maxlength="240" placeholder="Câu hỏi" aria-label="Câu hỏi"><input id="oa" class="good" maxlength="90" placeholder="Đáp án đúng" aria-label="Đáp án đúng"><input id="o1" maxlength="90" placeholder="Đáp án sai 1" aria-label="Đáp án sai 1"><input id="o2" maxlength="90" placeholder="Đáp án sai 2" aria-label="Đáp án sai 2"><input id="o3" maxlength="90" placeholder="Đáp án sai 3" aria-label="Đáp án sai 3"><button class="go">Thêm câu</button></form>`);
  const put = () => { db.set('own', own); if (g) { g.me.own = own; g.touch(); } $('ol').innerHTML = H(own, (q, i) => `<div><span>${esc(q.q)}<small>${esc(q.a)}</small></span><button class="ic" data-i="${i}" aria-label="Xóa câu ${i + 1}">${ic('trash')}</button></div>`); $('of').hidden = own.length >= OWN_MAX; }; put();
  $('ol').onclick = e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (b) { own = own.filter((_, i) => i !== +b.dataset.i!); put(); } };
  $('of').onsubmit = e => { e.preventDefault(); const v = (i: string) => $<HTMLInputElement>(i).value, q = okQ({ id: qid(v('oq') + uid), t: 'Đố nhau', l: 2, q: v('oq'), a: v('oa'), w: [v('o1'), v('o2'), v('o3')], e: '' }); if (!q) return toast('Điền đủ câu hỏi và 4 đáp án khác nhau'); own = [...own, q]; $<HTMLFormElement>('of').reset(); put(); $('oq').focus(); };
}
$('tdare').onclick = () => {
  open('dare', 'Thử thách người thua', `<p>Danh sách của mọi người được gộp lại. Không ai nhập thì game dùng danh sách có sẵn.</p><div class="list" id="dl"></div><form id="df" class="line"><input id="dq" maxlength="90" placeholder="Ví dụ: hát một bài" aria-label="Thử thách mới"><button class="ic" aria-label="Thêm">${ic('plus')}</button></form>`);
  const put = () => { db.set('dares', dares); if (g) { g.me.dr = dares; g.touch(); } $('dl').innerHTML = H(dares, (d, i) => `<div><span>${esc(d)}</span><button class="ic" data-i="${i}" aria-label="Xóa">${ic('trash')}</button></div>`); $('df').hidden = dares.length >= 12; }; put();
  $('dl').onclick = e => { const b = (e.target as Element).closest<HTMLElement>('button'); if (b) { dares = dares.filter((_, i) => i !== +b.dataset.i!); put(); } }; $('df').onsubmit = e => { e.preventDefault(); const d = text($<HTMLInputElement>('dq').value, 90); if (d && !dares.includes(d)) { dares = [...dares, d]; put(); } $<HTMLInputElement>('dq').value = ''; };
};
$('txls').onclick = () => {
  open('xls', 'Câu hỏi từ Excel', `<p id="xi"></p><label class="check"><input type="checkbox" id="xo"> Chỉ dùng câu từ Excel</label><p>Copy các ô trong Excel rồi dán vào đây, hoặc chọn file .xlsx. Thứ tự cột: chủ đề, độ khó, câu hỏi, A, B, C, D, đáp án đúng, giải thích. <a href="./mau-cau-hoi.xlsx" download>Tải file mẫu</a></p><textarea id="xt" rows="3" placeholder="Dán vào đây" aria-label="Dán ô từ Excel"></textarea><input type="file" id="xf" accept=".xlsx" aria-label="Chọn file Excel"><div id="xe" class="errs" role="status"></div><div class="two"><button class="alt" id="xd">Xóa hết</button><button class="go" id="xa">Nhập</button></div>`);
  const put = () => { db.set('extra', extra); db.set('only', only); if (g) { g.me.xn = extra.length; g.touch(); } $('xi').textContent = extra.length ? `Đang có ${extra.length} câu từ Excel trên máy này.` : 'Chưa có câu nào từ Excel.'; const c = $<HTMLInputElement>('xo'); c.checked = only && !!extra.length; c.disabled = !extra.length; }; put();
  const take = (r: { qs: Q[]; errors: string[] }) => { const have = new Set(extra.map(q => q.id)), add = r.qs.filter(q => !have.has(q.id)); extra = [...extra, ...add].slice(0, 500); put(); $('xe').textContent = `Đã thêm ${add.length} câu.` + (r.errors.length ? '\n' + r.errors.slice(0, 12).join('\n') + (r.errors.length > 12 ? `\nvà ${r.errors.length - 12} lỗi khác` : '') : ''); };
  $('xo').onchange = () => { only = $<HTMLInputElement>('xo').checked; put(); }; $('xd').onclick = () => { extra = []; only = false; put(); $('xe').textContent = 'Đã xóa.'; };
  $('xa').onclick = async () => { const f = $<HTMLInputElement>('xf').files?.[0], s = $<HTMLTextAreaElement>('xt').value; if (!f && !s.trim()) return toast('Dán ô hoặc chọn file trước'); try { take(f ? await fromFile(f) : questions(cells(s))); $<HTMLInputElement>('xf').value = $<HTMLTextAreaElement>('xt').value = ''; } catch (e) { console.warn(e); $('xe').textContent = 'Không đọc được file này. Hãy lưu lại dạng .xlsx.'; } };
};
// số trong luật lấy thẳng từ rules.ts để không lệch với cách game tính
const flipBgm = () => { bgm.on = !bgm.on; db.set('bgm', bgm.on); music(); paintBgm(); }, paintBgm = () => { $('bgm').classList.toggle('off', !bgm.on); $('bgm').setAttribute('aria-pressed', String(bgm.on)); }; paintBgm(); $('bgm').onclick = flipBgm;
const law = () => { const sec = (ms: number) => ms / 1000, part = (i: string, t: string, l: string[], tag = 'ul') => `<section><h3>${ic(i)}${t}</h3><${tag}>${H(l, x => `<li>${x}</li>`)}</${tag}></section>`; open('law', 'Luật chơi', `<div class="law">${[
  part('game-controller', 'Cách chơi', ['Tạo phòng rồi gửi link hoặc mã QR cho bạn. Chơi một mình thì bấm <b>Đấu với máy</b>.', 'Chủ phòng chọn chủ đề, số câu rồi bấm <b>Cất cánh</b>.', 'Chọn đáp án rồi <b>nhấn giữ</b> nút ở giữa để chốt.', 'Mọi người chốt xong thì lật đáp án. Ai cũng bấm <b>Tiếp</b> mới sang câu sau.'], 'ol'),
  part('trophy', 'Tính điểm', [`Đúng câu dễ, vừa, khó: <b>${MONEY[1]}, ${MONEY[2]}, ${MONEY[3]} triệu</b>. Câu đố nhau: <b>${OWN} triệu</b>.`, `Đúng từ câu thứ ${STREAK_FROM} liên tiếp: thêm <b>${STREAK} triệu</b> mỗi câu.`, `Hoà điểm cao nhất thì có tối đa ${TIES} câu phụ.`, 'Người thua quay thử thách.']),
  part('hourglass-medium', 'Thời gian và nhắc', [`Mỗi câu tối đa <b>${sec(LIMIT)} giây</b>. Chưa chốt thì 0 điểm.`, `Chốt rồi thì nhắc được bạn, tối đa <b>${NUDGES} lần</b>, cách nhau ${sec(GAP)} giây.`, `Bị nhắc lần ${NUDGES} mà ${sec(LAST)} giây sau chưa chốt thì mất điểm câu đó. Phòng 2 người: người kia <b>trả lời đúng</b> thì nhận luôn phần điểm này.`]),
  part('lightning', 'Trợ giúp, mỗi thứ 1 lần mỗi trận', ['<b>50:50</b>: bỏ 2 đáp án sai.', '<b>x2</b>: đúng thì nhân đôi điểm của mình. Bấm trước khi chốt.']),
].join('')}</div><button class="go" id="lawok">Đã hiểu</button>`); $('lawok').onclick = shut; };
$('how').onclick = law;
const menu = () => { open('menu', 'Menu', `<p>Kết nối: ${room!.via()}. ${H(g!.here(), p => esc(p.u === uid ? 'Bạn' : p.n)).length ? 'Trong phòng: ' + g!.here().map(p => esc(p.u === uid ? 'Bạn' : p.n)).join(', ') + '.' : ''}</p><div class="menu-l"><button id="ms">${ic(snd.on ? 'speaker-high' : 'speaker-slash')} Âm thanh: ${snd.on ? 'bật' : 'tắt'}</button><button id="mb">${ic('music-notes')} Nhạc nền: ${bgm.on ? 'bật' : 'tắt'}</button>${bot ? '' : `<button id="mi">${ic('share-network')} Mời bạn</button>`}<button id="ml">${ic('book-open')} Luật chơi</button>${g!.match && g!.mine ? `<button id="me">${ic('arrows-clockwise')} Dừng trận này</button>` : ''}<button id="mh">${ic('house')} Rời phòng</button></div>`);
  $('ms').onclick = () => { snd.on = !snd.on; db.set('snd', snd.on); shut(); menu(); }; $('mb').onclick = () => { flipBgm(); shut(); menu(); }; if (!bot) $('mi').onclick = () => { shut(); invite(); }; $('ml').onclick = () => { shut(); law(); }; if ($('me')) $('me').onclick = e => { const b = e.currentTarget as HTMLElement; if (b.dataset.sure) { g!.close(); shut(); } else { b.dataset.sure = '1'; b.textContent = 'Bấm lần nữa để dừng, tiền trận này sẽ mất'; } }; $('mh').onclick = () => { history.replaceState(null, '', location.pathname); location.reload(); }; };
$('lmenu').onclick = $('gmenu').onclick = menu;

/* ---------- Bàn chơi ---------- */
let sel = -1, dbl = false, qk = '', shown = '', until = 0, hold: gsap.core.Tween | null = null, lastNudge = 0; const pads = all<HTMLButtonElement>('.a'), holdB = $<HTMLButtonElement>('hold'), prg = { v: 0 };
const setP = () => holdB.style.setProperty('--p', String(prg.v)); const seats = () => { const p = g!.match!.ps, i = p.findIndex(x => x.u === uid); return i > 0 ? [p[i], ...p.filter((_, k) => k !== i)] : p; };
function bals(v: View, anim: boolean) {
  const s = seats(), n = s.length, key = g!.match!.id, box = $('bals'); if (box.dataset.k !== key) { box.dataset.k = key; box.className = n > 4 ? 'xs' : n > 2 ? 'sm' : ''; box.innerHTML = H(s, (p, i) => `<div class="bal${i >= n / 2 ? ' r' : ''}" data-u="${p.u}" style="left:${n < 3 ? [21, 79][i] : (i + .5) * 100 / n}%">${balloon(p.z)}<div class="tag">${esc(p.u === uid ? 'Bạn' : p.n)}<b></b></div><span class="stt"></span></div>`); if (!calm) gsap.to('.bal>svg', { rotation: 2.5, transformOrigin: '50% 0%', yoyo: true, repeat: -1, duration: 2.2, ease: 'sine.inOut', stagger: .4 }); anim = false; }
  const top = Math.max(1100, ...v.rows.map(r => r.score * 1.08)), H0 = $('sky').clientHeight, bh = (box.firstElementChild as HTMLElement).offsetHeight, run = Math.max(0, H0 - bh - 26), y = (m: number) => -m / top * run;
  for (const r of v.rows) { const b = bal(r.u); if (!b) continue; gsap.to(b, { y: y(r.score), duration: anim ? 1.6 : 0, ease: 'power2.inOut' }); b.querySelector('.tag b')!.textContent = short(r.score, v.rows.length); const on = g!.online(r.u), ok = v.stage !== 'end' && !v.wait.includes(r.u), st = b.querySelector<HTMLElement>('.stt')!; st.className = 'stt' + (!on ? ' x' : ok ? ' k' : ''); st.innerHTML = ic(!on ? 'wifi-slash' : ok ? 'check-fat' : 'hourglass-medium'); st.title = !on ? 'Mất kết nối' : ok ? 'Xong' : 'Đang chờ'; b.classList.toggle('gone', !on); }
  for (const [id, m] of [['m1', 1000], ['m5', 500]] as const) gsap.to('#' + id, { bottom: 14 + bh * .45 - y(m), duration: anim ? 1.6 : 0 });
}
const bal = (u: string) => document.querySelector<HTMLElement>(`.bal[data-u="${u}"]`);
function drawGame(v: View) {
  const m = g!.match!, i = v.i, it = m.items[i], key = m.id + '/' + i, st = key + v.stage; if (key !== qk) { qk = key; sel = -1; dbl = false; hold?.kill(); hold = null; }
  const ask = v.stage === 'ask', was = shown; if (!ask && was === key + 'ask' && !until) { until = Date.now() + (calm ? 50 : 750); play('drum'); gsap.to('.a', { scale: .93, duration: .6, stagger: .04 }); } if (!ask && was === key + 'ask' && Date.now() < until) return; until = 0;
  const flip = !ask && was === key + 'ask', fresh = ask && was !== st; shown = st; const mine = v.need.includes(uid), waiting = v.wait.includes(uid), lock = ask && mine && !waiting, turn = ask ? null : v.turns[i], my = turn?.[uid], opt = options(m, i), ok = right(m, i), off = g!.me.p.f === i && g!.playing ? halved(m, i, uid) : [], rest = v.wait.filter(u => u !== uid), skip = v.wait.filter(u => g!.canSkip(u)), author = it.by === uid;
  if (lock) sel = g!.me.p.a[i]; $('prog').innerHTML = H(m.items.slice(0, Math.max(m.base, i + 1)), (_, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}"></i>`);
  const lead = v.tie ? `Câu phụ ${i - m.base + 1}, phân thắng bại` : `${it.by ? (author ? 'Bạn' : name(it.by)) + ' đố' : it.t + ', ' + LEVELS[it.l].toLowerCase()}, câu ${i + 1} trên ${m.base}, giá ${money(worth(it))}`;
  let html: string; if (ask) html = `<small>${esc(lead)}</small><p>${esc(it.q)}</p>`; else { const hd = !my ? author ? 'Câu của bạn: ' + it.a : 'Đáp án: ' + it.a : my.late ? 'Bị nhắc 3 lần, mất điểm câu này' : my.pick < 0 ? 'Hết giờ, bạn chưa chốt' : my.ok ? 'Đúng, thêm ' + money(my.got) + (my.gift ? `, có ${money(my.gift)} của ${names(v.need.filter(u => u !== uid))}` : '') : 'Tiếc quá, chưa đúng'; seen.add(it.id); db.set('seen', [...seen].slice(-3000)); html = `<b class="${my && !my.ok ? 'no' : ''}">${esc(hd)}</b><p>${esc(it.e || it.q)}</p>`; }
  const note = skip.length ? `<button class="skip" data-u="${skip[0]}">${esc(name(skip[0]))} mất kết nối. Bỏ qua ${ask ? 'câu này' : 'lượt chờ'}</button>` : ask && !mine ? `<small>${author ? 'Bạn soạn câu này. ' : g!.playing ? 'Bạn xem câu này. ' : 'Trận đang diễn ra, bạn xem nhé. '}Đang chờ ${esc(names(v.wait))}</small>` : ''; $('q').className = 'q' + (ask ? '' : ' w'); if ($('q').dataset.h !== html + note) { $('q').dataset.h = html + note; $('q').innerHTML = html + note; $('q').scrollTop = 0; }
  $('pad').classList.toggle('long', opt.some(o => o.length > 26 || o.split(' ').some(w => w.length > 11)));
  pads.forEach((b, k) => { const gone = off.includes(k); b.className = 'a ' + (!ask ? k === ok ? 'ok' : 'no' : author && k === ok ? 'ok' : gone ? 'off' : k === sel ? 'on' : ''); b.disabled = !ask || !waiting || gone; b.setAttribute('aria-pressed', String(k === sel)); const who = turn ? m.ps.filter(p => turn[p.u]?.pick === k) : [], h = `<i>${'ABCD'[k]}</i><span>${esc(opt[k])}</span>` + (who.length ? `<span class="who">${H(who, p => face(p.z))}</span>` : ''); if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; } });
  const rdy = !ask && !waiting, last = i + 1 >= m.base, cool = Math.ceil(g!.cool() / 1000), full = ask && g!.nudges() >= NUDGES, away = ask && full ? `đủ ${NUDGES} lần` : ask && cool ? `sau ${cool}s` : rest[0] ? esc(name(rest[0])) + (rest.length > 1 ? ` +${rest.length - 1}` : '') : ''; holdB.className = ask ? '' : 'go2'; holdB.disabled = ask ? waiting ? sel < 0 : !g!.canNudge() : rdy && !rest.length; prg.v = lock ? 1 : hold ? prg.v : 0; setP();
  const lab = ask ? waiting ? sel < 0 ? 'Chọn<small>đáp án</small>' : 'Chốt<small>nhấn giữ</small>' : `Nhắc<small>${away}</small>` : waiting && g!.playing ? `Tiếp<small>${last ? 'xem kết quả' : 'câu ' + (i + 2)}</small>` : `Nhắc<small>${away}</small>`; if (holdB.dataset.h !== lab) { holdB.dataset.h = lab; holdB.innerHTML = `<svg viewBox="0 0 94 94"><circle cx="47" cy="47" r="42"/><circle class="ring" cx="47" cy="47" r="42"/></svg><em></em><span>${lab}</span>`; }
  const h = $<HTMLButtonElement>('half'), d = $<HTMLButtonElement>('dbl'), can = ask && waiting && !v.tie; h.disabled = !can || g!.me.p.f >= 0; d.disabled = !can || g!.me.p.d >= 0; d.setAttribute('aria-pressed', String(dbl || lock && g!.me.p.d === i)); bals(v, flip);
  if (fresh && was) { play('next'); gsap.fromTo('.a', { y: 50, opacity: 0, scale: 1 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }); }
  if (flip) { gsap.killTweensOf('.a'); gsap.fromTo('.a', { scale: .9 }, { scale: 1, duration: .6, ease: 'back.out(2.4)', stagger: .05, clearProps: 'transform' }); gsap.from('.who svg', { y: -60, opacity: 0, duration: .6, ease: 'bounce.out', stagger: .12, delay: .1 }); if (my?.ok) { play('yes'); boom(); } else if (my) { play('no'); gsap.fromTo('#q', { x: -9 }, { x: 0, duration: .6, ease: 'elastic.out(1.5,.2)' }); } else play('next'); }
}
$('q').onclick = e => { const b = (e.target as Element).closest<HTMLElement>('.skip'); if (b) g!.skip(b.dataset.u!); };
pads.forEach((b, i) => b.onclick = () => { sel = i; play('tap'); draw(); gsap.fromTo(b, { scale: .94 }, { scale: 1, duration: .5, ease: 'elastic.out(1,.5)', clearProps: 'transform' }); });
const lockIn = () => { if (g!.answer(sel, dbl)) { play('lock'); navigator.vibrate?.(30); draw(); } }, nudge = () => { if (g!.view()?.stage === 'ask') { if (g!.nudge()) { play('tap'); toast(`Đã nhắc ${g!.nudges()}/${NUDGES}`); draw(); } return; } if (Date.now() - lastNudge < 3000) return toast('Từ từ, vừa nhắc xong'); lastNudge = Date.now(); g!.event('n', ''); play('tap'); toast('Đã nhắc'); };
const mayLock = () => { const v = g?.view(); return v?.stage === 'ask' && v.wait.includes(uid) && sel >= 0; }; let justLocked = 0;
holdB.onpointerdown = e => { if (!mayLock()) return; try { holdB.setPointerCapture(e.pointerId); } catch { /* chuột ảo */ } prg.v = 0; hold = gsap.to(prg, { v: 1, duration: calm ? 25 : .6, ease: 'none', onUpdate: setP, onComplete: () => { hold = null; justLocked = Date.now(); lockIn(); } }); };
holdB.onpointerup = holdB.onpointercancel = () => { if (hold) { hold.kill(); hold = null; prg.v = 0; setP(); justLocked = Date.now(); toast('Nhấn giữ để chốt'); } }; holdB.oncontextmenu = e => e.preventDefault();
holdB.onclick = e => { if (!g) return; const v = g.view(); if (mayLock()) { if (e.detail === 0) lockIn(); return; } if (!v || Date.now() - justLocked < 400) return; if (v.stage === 'show' && v.wait.includes(uid) && g.playing) { g.ready(); play('tap'); draw(); } else nudge(); };
$('half').onclick = () => { g!.half(); play('tap'); const v = g!.view(); if (v && halved(g!.match!, v.i, uid).includes(sel)) sel = -1; draw(); }; $('dbl').onclick = () => { dbl = !dbl; play('tap'); if (dbl) toast('Trả lời đúng thì nhận gấp đôi'); draw(); };

/* ---------- Emoji, nhắc, chat ---------- */
const short = (m: number, n: number) => n > 4 ? money(m).replace(' triệu', ' tr') : money(m);
function fly(x: string, u: string) { const b = (!$('game').hidden && bal(u)) || document.querySelector<HTMLElement>(`#fin [data-u="${u}"]`) || $('crew'), r = b.getBoundingClientRect(); for (let k = 0; k < 4; k++) { const d = document.createElement('div'); d.className = 'fly'; d.textContent = x; document.body.append(d); if (calm) { gsap.set(d, { x: Math.min(innerWidth - 192, Math.max(4, r.left + r.width / 2 - 92)) + k * 46, y: Math.max(60, r.top - 10) }); setTimeout(() => d.remove(), 1600); continue; } gsap.fromTo(d, { x: r.left + r.width / 2 - 22, y: r.bottom - 60, scale: .3 }, { x: '+=' + (k - 1.5) * 46, y: '-=' + (110 + k % 2 * 50), scale: 1.1, rotation: (k - 1.5) * 14, opacity: 0, duration: 1.7, delay: k * .08, ease: 'power2.out', onComplete: () => d.remove() }); } }
// bong bóng mới đẩy các bong bóng cũ bị đè lên trên, hết chỗ thì bỏ cái cũ
function lift(d: HTMLElement) { let low = d.getBoundingClientRect(); for (const x of all('.say').filter(x => x !== d).sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)) { const r = x.getBoundingClientRect(); if (r.right <= low.left || r.left >= low.right || r.bottom <= low.top || r.top >= low.bottom) continue; const up = r.bottom - low.top + 6; if (r.top - up < 14) { x.remove(); continue; } x.style.marginBottom = (parseFloat(x.style.marginBottom) || 0) + up + 'px'; low = x.getBoundingClientRect(); } }
function bubble(s: string, u: string) { const b = bal(u); if (!b || $('game').hidden) return; b.querySelector('.say')?.remove(); const d = document.createElement('div'); d.className = 'say'; d.textContent = s.length > 42 ? s.slice(0, 40) + '…' : s; b.append(d); lift(d); gsap.from(d, { scale: 0, duration: .4, ease: 'back.out(2)' }); setTimeout(() => d.remove(), 6000); }
const onEvent = (u: string, e: Ev) => { if (e[1] === 'e') { fly(e[2], u); play('tap'); } else { const v = g!.view(); if (!v?.wait.includes(uid)) return; const n = g!.nudges(); toast(v.stage !== 'ask' ? name(u) + ' đang nhắc bạn' : n < NUDGES ? `${name(u)} nhắc bạn lần ${n}/${NUDGES}` : 'Nhắc lần cuối, chốt ngay kẻo mất điểm!'); play('nudge'); navigator.vibrate?.([60, 60, 60]); const b = bal(uid); if (b) gsap.fromTo(b, { rotation: -8 }, { rotation: 0, duration: .8, ease: 'elastic.out(1.6,.25)' }); } };
$('oe').onclick = () => { open('emo', 'Thả emoji', `<div class="emo">${H(EMO, x => `<button aria-label="Thả ${x}">${x}</button>`)}</div>`); $('sb').firstElementChild!.addEventListener('click', e => { const b = (e.target as Element).closest('button'); if (b) { const x = b.textContent!; shut(); g!.event('e', x); fly(x, uid); } }); };
const drawLog = () => { const l = $('log'); if (!l) return; l.innerHTML = H(g!.log, m => `<p class="${m.u === uid ? 'me' : ''}">${m.u === uid ? '' : `<small>${esc(m.n)}</small>`}${esc(m.s)}</p>`) || '<p>Chưa có tin nhắn nào.</p>'; l.scrollTop = 1e6; };
const chat = () => { all('.new').forEach(b => b.classList.remove('new')); open('chat', 'Chat', `<div class="log" id="log"></div><div class="tease">${H(['Dễ mà!', 'Ăn may thôi', 'Chờ hoài luôn', 'Nhanh lên nào', 'Chịu thua chưa?'], x => `<button>${x}</button>`)}</div><form id="cf" class="line"><input id="msg" maxlength="140" placeholder="Nhắn gì đó" aria-label="Tin nhắn" autocomplete="off"><button class="ic" aria-label="Gửi">${ic('paper-plane-right')}</button></form>`); drawLog(); const send = (s: string) => { if (!text(s, 140)) return; g!.chat(s); if (!$('game').hidden) shut(); }; $('sb').querySelector<HTMLElement>('.tease')!.onclick = e => { const b = (e.target as Element).closest('button'); if (b) send(b.textContent!); }; $('cf').onsubmit = e => { e.preventDefault(); const i = $<HTMLInputElement>('msg'), s = i.value; i.value = ''; send(s); }; if (matchMedia('(hover:hover)').matches) $('msg').focus(); };
$('oc').onclick = $('lchat').onclick = $('echat').onclick = chat;

/* ---------- Kết quả ---------- */
let ek = '', dk = '';
function drawEnd(v: View) {
  const m = g!.match!, r = [...v.rows].sort((a, b) => a.rank - b.rank), win = r.filter(x => x.rank === 1), lose = losers(v.rows).sort((a, b) => +(b === uid) - +(a === uid)), plays = g!.plays();
  if (ek !== m.id) { ek = m.id; dk = ''; const n = r.length, two = win.length > 1; $('wt').textContent = two ? 'Đồng hạng nhất' : 'Tỷ phú hôm nay'; $('wn').textContent = win.map(x => x.u === uid && !two ? 'Là bạn!' : name(x.u)).join(', '); $('wn').className = two ? 'mini' : ''; const top = Math.max(1, r[0].score); $('fin').className = 'fin' + (n > 4 ? ' xs' : n > 2 ? ' sm' : ''); $('fin').innerHTML = H(r, (x, i) => `<div class="f" data-u="${x.u}" style="left:${(i + .5) * 100 / n}%;top:${Math.round((1 - x.score / top) * 24)}%">${balloon(x.z)}<b>${short(x.score, n)}</b><span>${esc(name(x.u))}</span></div>`); gsap.from('.fin .f', { y: 300, duration: 1.4, ease: 'power2.out', stagger: .15 }); play('win'); if (win.some(x => x.u === uid)) { boom(.3); setTimeout(() => boom(.45), 500); }
    $('facts').innerHTML = `<table><tr><th></th><th>Đúng</th><th>Chuỗi</th><th>Mạnh nhất</th></tr>${H(r, x => `<tr><th>${esc(name(x.u))}</th><td>${x.right}/${v.turns.filter(t => t[x.u]).length}</td><td>${x.best}</td><td>${esc(Object.entries(x.by).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Chưa có')}</td></tr>`)}</table>`; }
  $('dt').textContent = !lose.length ? 'Ngang tài ngang sức, không ai chịu phạt' : lose.includes(uid) ? 'Thử thách cho bạn' : 'Thử thách cho ' + names(lose);
  const k = lose.map(u => u + (plays.get(u)?.sp ?? 0)).join(); if (dk !== m.id + k) { const first = dk === ''; dk = m.id + k; $('dares').innerHTML = H(lose, u => { const sp = plays.get(u)?.sp ?? 0, t = dare(m, u, sp); return `<div class="dare" data-u="${u}" data-s="${sp}">${lose.length > 1 ? `<small>${esc(name(u))}</small>` : ''}<div class="reel"><div>${sp ? H([...Array(13)], (_, i) => `<div>${esc(i === 12 ? t : m.dares[i % m.dares.length])}</div>`) : `<div>${u === uid ? 'Bấm quay để xem số phận' : 'Chờ ' + esc(name(u)) + ' quay'}</div>`}</div></div>${u === uid && sp < (m.dares.length > 1 ? 2 : 1) ? `<button class="alt spin">${sp ? 'Đổi 1 lần' : 'Quay thử thách'}</button>` : ''}</div>`; }); for (const d of all('.dare')) if (d.dataset.s !== '0') { const w = d.querySelector('.reel>div')!; if (first) gsap.set(w, { y: -74 * 12 }); else gsap.fromTo(w, { y: 0 }, { y: -74 * 12, duration: 2.2, ease: 'power3.out', onComplete: () => boom(.6) }); } }
  const b = $<HTMLButtonElement>('again'); b.disabled = !g!.mine; b.textContent = g!.mine ? 'Trận mới' : 'Chờ chủ phòng';
}
$('dares').onclick = e => { if ((e.target as Element).closest('.spin')) { g!.spin(); play('drum'); draw(); } }; $('again').onclick = () => g!.close();

/* ---------- Vòng lặp ---------- */
let sig = '';
function draw() {
  if (!g) return; const v = g.view(), s = !v ? 'lobby' : v.stage === 'end' && !(shown.endsWith('ask') && until) ? 'end' : 'game';
  for (const id of ['lobby', 'game', 'end']) $(id).hidden = id !== s; if (bgm.low !== (s === 'game')) { bgm.low = s === 'game'; music(); } if (s === 'lobby') { if (shown || ek) { shown = qk = ek = ''; requestAnimationFrame(() => slide(zoo, false)); } drawLobby(); } else if (s === 'game') { ek = ''; drawGame(v!); } else drawEnd(v!);
}
let sec = -1;
function clock() {
  const c = $('clock'), v = g!.view(); c.hidden = v?.stage !== 'ask' || !!until; if (c.hidden || !v) { sec = -1; return; } const s = Math.ceil(g!.left() / 1000), n = g!.nudges(), me = v.wait.includes(uid), t = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if (c.firstElementChild!.textContent !== t) c.firstElementChild!.textContent = t; const l = n ? `${me ? 'Bị nhắc' : 'Đã nhắc'} ${n}/${NUDGES}` : ''; if (c.lastElementChild!.textContent !== l) c.lastElementChild!.textContent = l; c.classList.toggle('hot', s <= 10);
  if (s !== sec) { sec = s; if (me && s <= 5 && s) play('tap'); }
}
function loop() {
  if (!g || stopped) return; bot?.tick(); g.tick(); const v = g.view(), k = JSON.stringify([g.match?.id, v?.i, v?.stage, v?.wait, v?.rows.map(r => r.score), g.here().map(p => [p.u, p.n, p.z, p.own.length]), g.cfg(), g.boss(), g.me.p.f, g.plays().size, [...g.plays().values()].map(p => p.sp), v?.wait.filter(u => g!.canSkip(u)), !g.match && room!.connected(), extra.length, own.length, dares.length, v?.stage === 'ask' && [Math.ceil(g.cool() / 1000), g.nudges()]]);
  if (k !== sig || until) { sig = k; draw(); } clock(); void wake();
}
addEventListener('resize', () => { if (g?.match && !$('game').hidden) bals(g.view()!, false); else if (!$('lobby').hidden) slide(zoo, false); });
requestAnimationFrame(() => { slide(zoo, false); paint(); }); if (location.hash === '#may' && db.get('name')) solo(db.get('name'), false); else if (code && db.get('name')) void (async () => { const t = (await secret(code)).topic; if (db.get('room:' + t)) await enter(db.get('name'), false); })().catch(() => {});
