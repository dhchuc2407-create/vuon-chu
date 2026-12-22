/* Trạng thái đã lưu, âm thanh và các hàm dùng chung. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Lưu tiến độ: trong máy, và (khi mở trên claude.ai) đồng bộ giữa các máy ---------- */
const KEY = 'vuon-chu-v1';
const fresh = () => ({ epoch: 0, t: 0, name: '', age: 2, read: 'am', music: false, sfx: true, rest: 20, stars: 0, path: 0, mast: {}, seen: {}, glv: {}, stickers: {}, garden: [], log: {} });
let S = fresh();
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* máy chặn lưu: vẫn chơi được */ }
let cloud_ = null, cloudReady = false, saveT;
function save() {
  S.t = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* bỏ qua */ }
  clearTimeout(saveT); saveT = setTimeout(pushCloud, 2500);
}
let pushing = false;
async function pushCloud() {
  if (!cloud_ || !cloudReady || pushing) return;
  pushing = true;
  try { await cloud_.set(JSON.parse(JSON.stringify(S))); } catch { /* lần lưu sau sẽ gửi lại */ }
  pushing = false;
}
function merge(a, b) {
  if ((a.epoch || 0) !== (b.epoch || 0)) return { ...fresh(), ...((a.epoch || 0) > (b.epoch || 0) ? a : b) };
  const [o, n] = a.t > b.t ? [b, a] : [a, b], r = { ...fresh(), ...o, ...n };
  for (const k of ['mast', 'seen', 'stickers', 'log']) { r[k] = { ...o[k] }; for (const i in n[k]) r[k][i] = Math.max(n[k][i], r[k][i] ?? -9); }
  r.stars = Math.max(o.stars || 0, n.stars || 0); r.path = Math.max(o.path || 0, n.path || 0);
  return r;
}
async function linkCloud(onChange) {
  try {
    const db = await window.claude?.use?.('db'); if (!db) return;
    cloud_ = db.doc('progress/main');
    const s = await cloud_.get();
    if (s.metadata?.fromCache && !s.exists) return;
    cloudReady = true;
    if (s.exists) { S = merge(S, JSON.parse(JSON.stringify(s.data()))); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* bỏ qua */ } onChange(); }
    if (S.t) pushCloud();
  } catch { /* không có đồng bộ: dùng bản trong máy */ }
}

/* ---------- Âm thanh ---------- */
let AC = null, VOICE = window.INLINE_VOICE || null, voiceLoad = null, token = 0, curSrc = null, mus = null;
const cache = new Map();
function loadVoice() {
  return voiceLoad ||= VOICE ? Promise.resolve() : fetch('voice.json').then(r => r.json()).then(j => { VOICE = j; }).catch(() => { voiceLoad = null; });
}
function unlock() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* iOS cũ */ }
  }
  if (AC.state !== 'running') AC.resume().catch(() => {});
}
addEventListener('pointerdown', unlock, true); addEventListener('touchend', unlock, true); addEventListener('keydown', unlock, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); AC?.suspend?.(); } else if (AC) AC.resume().catch(() => {}); });

async function clip(text) {
  if (cache.has(text)) return cache.get(text);
  await loadVoice();
  const b = VOICE?.[text]; if (!b) { console.error('Thiếu giọng đọc:', text); return null; }
  const bin = atob(b), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const buf = await new Promise((ok, no) => AC.decodeAudioData(u.buffer, ok, no));
  cache.set(text, buf); if (cache.size > 80) cache.delete(cache.keys().next().value);
  return buf;
}
function hush() { token++; try { curSrc?.stop(); } catch { /* đã dừng */ } curSrc = null; document.body.classList.remove('talk'); }
/* Đọc một hoặc nhiều câu nối nhau. Câu mới luôn ngắt câu cũ. Trả về true nếu đọc trọn. */
async function say(...texts) {
  hush(); const my = token; spoken.push(...texts.flat());
  if (!AC) return false;
  for (const t of texts.flat()) {
    const buf = await clip(t).catch(() => null); if (my !== token) return false;
    if (!buf) continue;
    await new Promise(done => {
      const s = AC.createBufferSource(); s.buffer = buf; s.connect(AC.destination); s.onended = done; curSrc = s;
      document.body.classList.add('talk'); s.start();
      setTimeout(done, buf.duration * 1000 + 400); // phòng khi trình duyệt không báo kết thúc
    });
    if (my !== token) return false;
    document.body.classList.remove('talk');
    await wait(110); if (my !== token) return false;
  }
  return true;
}
const spoken = []; // nhật ký câu đã đọc, dùng khi kiểm tra
function tone(f, at, len, vol = .16, type = 'sine') {
  if (!AC || !S.sfx) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02); return o;
}
const sfx = {
  tap: () => tone(620, 0, .09, .1), pop: () => { const o = tone(300, 0, .14, .22, 'triangle'); o?.frequency.exponentialRampToValueAtTime(980, AC.currentTime + .1); },
  good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .35)), bad: () => { tone(300, 0, .18, .12, 'triangle'); tone(240, .13, .26, .12, 'triangle'); },
  flip: () => tone(440, 0, .08, .08, 'triangle'), win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .5, .15)),
  step: i => tone(392 * 2 ** (((i || 0) % 12) / 12), 0, .16, .1), choo: () => { [0, .22].forEach(t => { tone(520, t, .2, .08, 'square'); tone(655, t, .2, .06, 'square'); }); },
};
/* Nhạc nền hộp nhạc: "Kìa con bướm vàng" và "Twinkle Twinkle", hai giai điệu dân gian. */
const TUNES = [[0, 2, 4, 0, 0, 2, 4, 0, 4, 5, 7, -1, 4, 5, 7, -1, 7, 9, 7, 5, 4, 0, 7, 9, 7, 5, 4, 0, 0, -5, 0, -1, 0, -5, 0, -1], [0, 0, 7, 7, 9, 9, 7, -1, 5, 5, 4, 4, 2, 2, 0, -1, 7, 7, 5, 5, 4, 4, 2, -1, 7, 7, 5, 5, 4, 4, 2, -1, 0, 0, 7, 7, 9, 9, 7, -1, 5, 5, 4, 4, 2, 2, 0, -1]];
function music() {
  clearInterval(mus); mus = null; if (!S.music) return;
  let i = 0, k = 0;
  mus = setInterval(() => {
    if (!AC || AC.state !== 'running' || document.hidden) return;
    const n = TUNES[k][i++]; if (i >= TUNES[k].length) { i = 0; k = 1 - k; }
    if (n === -1) return;
    const v = document.body.classList.contains('talk') ? .008 : .03, sf = S.sfx; S.sfx = true;
    tone(523 * 2 ** (n / 12), 0, .9, v); if (i % 4 === 1) tone(262 * 2 ** (n / 12), 0, 1.2, v * .8); S.sfx = sf;
  }, 420);
}

/* ---------- Việc học: mức độ và chọn câu hỏi ---------- */
const mast = k => S.mast[k] || 0;
function mark(k, ok) { if (k == null) return; k = String(k); S.mast[k] = clamp(mast(k) + (ok ? 1 : -1), 0, 5); S.seen[k] = 1; save(); }
const level = g => clamp(S.age + (S.glv[g] || 0), 1, 3);
function letterPool(lv) {
  if (lv === 3) return LETTERS.map(l => l.c);
  const need = lv === 1 ? 6 : 12, out = [];
  PATH.forEach((p, i) => { if (p.k === 'c' && (i <= S.path || out.length < need)) out.push(...p.i); });
  return out;
}
const numberPool = lv => lv === 1 ? [1, 2, 3, 4, 5] : lv === 2 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : [...Array(21).keys()];
/* Chữ còn yếu được hỏi nhiều hơn. */
function weighted(pool, avoid) {
  const p = pool.filter(x => x !== avoid), w = p.map(x => 6 - mast(x)); let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < p.length; i++) if ((r -= w[i]) <= 0) return p[i];
  return p[p.length - 1] ?? pool[0];
}
function others(t, pool, n, lv) {
  const isL = typeof t === 'string', all = isL ? LETTERS.map(l => l.c) : numberPool(3), bad = isL && lv < 3 ? CONFUSE[t] || '' : '';
  const ok = x => x !== t && !(isL && bad.includes(x));
  let a = shuffle(pool.filter(ok));
  if (isL && lv === 3) a = [...shuffle([...(CONFUSE[t] || '')]).slice(0, 2), ...a];
  if (!isL && lv === 3) a = [t - 1, t + 1, ...a].filter(x => x >= 0 && x !== t);
  return [...new Set([...a, ...shuffle(all.filter(ok))])].slice(0, n);
}
const wordKey = w => w.split('|')[1];
const base = s => s.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC');
const toneOf = s => (s.normalize('NFD').match(/[\u0300\u0301\u0303\u0309\u0323]/) || [''])[0];
const WORD_IMG = Object.fromEntries(LETTERS.flatMap(l => l.w));
/* Tô màu chữ đang học trong từ. */
function markWord(w, c, blank) {
  const [pre, key] = w.split('|'), ch = [...key], i = ch.findIndex(x => base(x) === c);
  return `${pre ? `<i>${pre.trim()}</i> ` : ''}<b>${ch.map((x, j) => j === i ? (blank ? '<u class="slot"></u>' : `<em>${x}</em>`) : x).join('')}</b>`;
}
