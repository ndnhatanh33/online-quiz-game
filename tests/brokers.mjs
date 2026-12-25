// Thử từng máy chủ MQTT công cộng: nối, đăng ký, gửi rồi nhận lại. Chạy: node tests/brokers.mjs [wss://...]
const list = process.argv.slice(2); if (!list.length) list.push('wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt', 'wss://test.mosquitto.org:8081/', 'wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker-cn.emqx.io:8084/mqtt');
const str = s => { const b = Buffer.from(s); return Buffer.concat([Buffer.from([b.length >> 8, b.length & 255]), b]); }, pack = (h, ...x) => { const b = Buffer.concat(x); return Buffer.concat([Buffer.from([h, b.length]), b]); };
const probe = url => new Promise(res => {
  const t0 = Date.now(), topic = 'ttp/thu/' + Math.random().toString(36).slice(2), seen = {}, ws = new WebSocket(url, 'mqtt'); ws.binaryType = 'arraybuffer'; let sent = 0;
  const end = (ok, why = '') => { clearTimeout(tm); try { ws.close(); } catch {} res({ url, ok, why, ...seen }); }, tm = setTimeout(() => end(false, 'quá 15 giây'), 15000);
  ws.onopen = () => { seen.open = Date.now() - t0; ws.send(pack(0x10, str('MQTT'), Buffer.from([4, 2, 0, 30]), str('ttp' + Math.random().toString(36).slice(2, 12)))); }; ws.onerror = e => end(false, e.message || 'lỗi kết nối'); ws.onclose = e => end(false, 'bị đóng ' + e.code);
  ws.onmessage = e => { const b = Buffer.from(e.data), k = b[0] >> 4; if (k === 2) { if (b[3]) return end(false, 'từ chối ' + b[3]); ws.send(pack(0x82, Buffer.from([0, 1]), str(topic), Buffer.from([0]))); } else if (k === 9) { sent = Date.now(); ws.send(pack(0x30, str(topic), Buffer.from('xin chao'))); } else if (k === 3) { seen.echo = Date.now() - sent; end(true); } };
});
for (let i = 0; i < 3; i++) for (const r of await Promise.all(list.map(probe))) console.log(r.ok ? 'ĐẠT ' : 'HỎNG', r.url, '| mở', r.open ?? '-', 'ms | gửi và nhận lại', r.echo ?? '-', 'ms', r.why);
