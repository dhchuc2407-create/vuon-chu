/* Các màn hình: bìa, trang chính, học chữ, học số, trò chơi, bản đồ, vườn, góc phụ huynh. */
const app = $('#app');
let hush_ = false;
let alive = 0; // tăng mỗi lần đổi màn hình, để việc đang chạy của màn cũ tự dừng
const NEVER = new Promise(() => {});
function show(html, bg, cls = '') {
  alive++; if (!hush_) hush();
  app.onpointerdown = app.onpointermove = app.onpointerup = app.onpointercancel = null;
  app.className = cls; app.innerHTML = (bg ? scene(bg) : '') + html; app.scrollTop = 0;
}
/* Gắn việc cho nút: <button data-a="tên" data-v="giá trị"> */
function on(map, root = app) {
  $$('[data-a]', root).forEach(b => { if (!b._on) { b._on = 1; b.addEventListener('click', e => { sfx.tap(); map[b.dataset.a]?.(b.dataset.v, b, e); }); } });
}
const btn = (a, ic, label, cls = '', v = '') => `<button class="rb ${cls}" data-a="${a}" data-v="${v}" aria-label="${label}">${icon(ic)}</button>`;
const stars = () => `<span class="stars" aria-label="${S.stars} ngôi sao">${pic('2b50')}<b>${S.stars}</b></span>`;
const bar = (title, right = '') => `<header class="bar">${btn('back', 'back', 'Quay lại')}<h1>${title}</h1><div class="right">${right || stars()}</div></header>`;

/* ---------- Bìa ---------- */
function cover() {
  show(`<div class="cover"><h1 class="logo" aria-label="Vườn chữ và số"><span>${[...'Vườn'].map((c, i) => `<b style="--c:${toy(i)}">${c}</b>`).join('')}</span><span class="l2">${[...'chữ và số'].map((c, i) => c === ' ' ? '&nbsp;' : `<b style="--c:${toy(i + 3)}">${c}</b>`).join('')}</span></h1>
  <div class="float f1">${glyph('a', toy(0))}</div><div class="float f2">${glyph('3', toy(3))}</div><div class="float f3">${glyph('b', toy(2))}</div><div class="float f4">${glyph('ơ', toy(4))}</div><div class="float f5">${glyph('8', toy(1))}</div>
  <div class="hero">${CHIP}</div><button class="big go" data-a="go">${icon('play')}<span>Vào học</span></button></div>`, 'hill', 'full');
  on({ go: () => { unlock(); home(true); } });
}

/* ---------- Trang chính ---------- */
const itemGlyph = (x, i = 0) => glyph(x, toy(i));
function home(hi) {
  const done = S.path >= PATH.length, st = PATH[Math.min(S.path, PATH.length - 1)];
  show(`<header class="bar homebar"><div class="hello">${CHIP}<span>Chào ${S.name ? esc(S.name) : 'bé'}!</span></div><div class="right">${stars()}${btn('parent', 'lock', 'Góc phụ huynh', 'soft')}</div></header>
  <div class="home"><button class="lesson" data-a="lesson"><span class="tag">${done ? 'Ôn tập' : `Bài ${S.path + 1}`}</span><span class="trio">${(done ? ['a', 'b', 'c'] : st.i).map(itemGlyph).join('')}</span><span class="lt"><b>Bài học hôm nay</b><span class="pl">${icon('play')}</span></span></button>
  <nav class="tiles">${[['letters', 'Chữ cái', '1f524', '#ff6b5e', glyph('ă', '#ffffff')], ['numbers', 'Con số', '', '#1f94dc', glyph('5', '#ffffff')], ['games', 'Trò chơi', '1f3aa', '#ffa726'], ['trace', 'Tập viết', '270f-fe0f', '#2fae5e'], ['map', 'Bản đồ', '1f5fa-fe0f', '#12a594'], ['garden', 'Vườn của bé', '1f33b', '#e6559f']].map(t => `<button class="tile" style="--c:${t[3]}" data-a="${t[0]}">${t[4] || pic(t[2])}<b>${t[1]}</b></button>`).join('')}</nav></div>`, 'hill', 'full');
  on({ lesson: () => done ? review() : lesson(S.path), letters: () => letters(), numbers: () => numbers(), games, map, garden, parent: gate, trace: () => play('trace') });
  if (hi === true) say(SAY.hello);
}

/* ---------- Học chữ ---------- */
let upper = false;
const pips = k => `<span class="pips">${[1, 3, 5].map(n => `<i class="${mast(k) >= n ? 'on' : ''}"></i>`).join('')}</span>`;
function letters(tab = 'c') {
  const body = tab === 'c' ? `<div class="grid gl">${LETTERS.map((l, i) => `<button class="cell" data-a="open" data-v="${l.c}" aria-label="Chữ ${l.c}">${glyph(upper ? l.c.toUpperCase() : l.c, toy(i))}${pips(l.c)}</button>`).join('')}</div>`
    : `<div class="grid gt">${TONES.map((t, i) => { const w = t.ex[0]; return `<button class="cell tonec" data-a="tone" data-v="${i}">${toneSvg(t.m, toy(i))}<b>${t.n}</b><span class="tw">${pic(WORD_IMG[w])}${wordKey(w)}</span></button>`; }).join('')}</div>`;
  show(bar('Chữ cái', tab === 'c' ? `<button class="seg" data-a="case" aria-label="Đổi chữ hoa, chữ thường"><span class="${upper ? '' : 'on'}">a</span><span class="${upper ? 'on' : ''}">A</span></button>` : stars()) +
    `<div class="tabs"><button class="${tab === 'c' ? 'on' : ''}" data-a="tab" data-v="c">29 chữ cái</button><button class="${tab === 't' ? 'on' : ''}" data-a="tab" data-v="t">Dấu thanh</button></div><div class="scrolly">${body}</div>`, 'sky');
  on({ back: () => home(), open: v => letter(v), tab: v => letters(v), case: () => { upper = !upper; letters('c'); }, tone: (v, b) => { bounce(b); const t = TONES[v]; say(t.n, clean(t.ex[0])); } });
  say(tab === 'c' ? SAY.letters : SAY.tones);
}
function bounce(el) { el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce'); }
function letterCard(l, i) {
  return `<div class="learn"><button class="face" data-a="hear" aria-label="Nghe chữ ${l.c}">${glyph(l.c.toUpperCase(), toy(i))}${glyph(l.c, toy(i))}</button>
  <div class="words">${l.w.map((w, j) => `<button class="word" data-a="word" data-v="${j}">${pic(w[1])}<span>${markWord(w[0], l.c)}</span></button>`).join('')}</div></div>`;
}
async function letterTalk(l, root = app) {
  const f = $('.face', root), w = $$('.word', root); f && bounce(f);
  if (!await say(thisL(l, S.read))) return false;
  for (let j = 0; j < 3; j++) { w[j] && bounce(w[j]); if (!await say(clean(l.w[j][0]))) return false; }
  f && bounce(f); return say(letterSay(l, S.read));
}
const letterActs = l => ({ hear: (v, b) => { bounce(b); say(letterSay(l, S.read)); }, word: (v, b) => { bounce(b); say(clean(l.w[v][0])); } });
function letter(c) {
  const i = LETTERS.findIndex(l => l.c === c), l = LETTERS[i], go = d => letter(LETTERS[(i + d + 29) % 29].c);
  S.seen[c] = 1; save();
  show(bar(`Chữ ${c}`) + `<div class="stage">${letterCard(l, i)}</div><footer class="foot">${btn('prev', 'back', 'Chữ trước')}<button class="big" data-a="all">${icon('sound')}<span>Nghe</span></button><button class="big green" data-a="write">${icon('pen')}<span>Tập viết</span></button>${btn('next', 'next', 'Chữ sau')}</footer>`, 'sky');
  on({ back: () => letters(), prev: () => go(-1), next: () => go(1), all: () => letterTalk(l), write: () => writeOne(c, () => letter(c)), ...letterActs(l) });
  letterTalk(l);
}
function writeOne(x, back) {
  const forms = typeof x === 'string' ? [x, x.toUpperCase()] : [...String(x)];
  let k = 0;
  const run = async () => {
    show(bar(typeof x === 'string' ? `Viết chữ ${forms[k]}` : `Viết số ${x}`) + `<div class="stage"></div>`, 'sky'); on({ back });
    const my = alive; say(SAY.traceIt);
    await traceBox($('.stage'), forms[k], LETTERS.findIndex(l => l.c === x) + k); if (my !== alive) return;
    burst(); sfx.good(); await say(pick(SAY.praise), typeof x === 'string' ? letterSay(L[x], S.read) : numWord(x)); if (my !== alive) return;
    S.stars++; save(); if (++k < forms.length) run(); else back();
  }; run();
}

/* ---------- Học số ---------- */
function numbers(tab = 'n') {
  const body = tab === 'n' ? `<div class="grid gl">${numberPool(3).map(n => `<button class="cell" data-a="open" data-v="${n}" aria-label="Số ${n}">${glyph(n, toy(n))}${pips(n)}</button>`).join('')}</div>`
    : `<div class="hund">${[...Array(100)].map((_, i) => `<button data-a="n" data-v="${i + 1}" style="--c:${toy(Math.floor(i / 10))}">${i + 1}</button>`).join('')}</div>`;
  show(bar('Con số') + `<div class="tabs"><button class="${tab === 'n' ? 'on' : ''}" data-a="tab" data-v="n">Số 0 đến 20</button><button class="${tab === 'h' ? 'on' : ''}" data-a="tab" data-v="h">Bảng 100 số</button></div><div class="scrolly">${body}</div>`, 'meadow');
  on({ back: () => home(), open: v => number(+v), tab: v => numbers(v), n: (v, b) => { bounce(b); $$('.hund .on').forEach(x => x.classList.remove('on')); b.classList.add('on'); say(numWord(+v)); } });
  say(tab === 'n' ? SAY.numbers : SAY.hundred);
}
function countArt(n) {
  if (n > 10) return `<div class="frames">${[10, n - 10].map((m, k) => `<div class="ten">${[...Array(10)].map((_, i) => `<span class="${i < m ? 'dot' : ''}" style="--c:${k ? '#1c94e0' : '#ff5a4e'}"></span>`).join('')}</div>`).join('')}</div>`;
  if (!n) return `<div class="things"><span class="plate"></span></div>`;
  return `<div class="things n${n}">${[...Array(n)].map((_, i) => `<button class="thing" data-a="cnt" data-v="${i}" aria-label="Đếm">${pic(COUNT[n][1])}</button>`).join('')}</div>`;
}
const numberCard = n => `<div class="learn num"><button class="face" data-a="hear" aria-label="Nghe số ${n}">${glyph(n, toy(n))}</button><div class="cap">${countArt(n)}<p>${countPhrase(n)}</p></div></div>`;
function numberActs(n) {
  let c = 0;
  return { hear: (v, b) => { bounce(b); say(numWord(n)); }, cnt: (v, b) => { if (b.classList.contains('ok')) return; if (!c) $$('.thing').forEach(x => x.classList.remove('ok')); c++; b.classList.add('ok'); b.dataset.n = c; bounce(b); say(numWord(c)); if (c === n) { c = 0; setTimeout(() => $$('.thing').forEach(x => x.classList.remove('ok')), 1800); } } };
}
async function numberTalk(n) {
  const my = alive, f = $('.face'); f && bounce(f);
  if (!await say(thisN(n))) return false;
  if (n > 0 && n <= 10) for (const [i, t] of $$('.thing').entries()) { bounce(t); if (!await say(numWord(i + 1)) || my !== alive) return false; }
  return say(countPhrase(n));
}
function number(n) {
  S.seen[n] = 1; save();
  show(bar(`Số ${n}`) + `<div class="stage">${numberCard(n)}</div><footer class="foot">${btn('prev', 'back', 'Số trước')}<button class="big" data-a="all">${icon('sound')}<span>Nghe</span></button><button class="big green" data-a="write">${icon('pen')}<span>Tập viết</span></button>${btn('next', 'next', 'Số sau')}</footer>`, 'meadow');
  on({ back: () => numbers(), prev: () => number((n + 20) % 21), next: () => number((n + 1) % 21), all: () => numberTalk(n), write: () => writeOne(n, () => number(n)), ...numberActs(n) });
  numberTalk(n);
}

/* ---------- Trò chơi ---------- */
function games() {
  const sec = (t, k) => `<h2>${t}</h2><div class="grid gg">${GAMES.filter(g => k.includes(g.k)).map(g => `<button class="game" style="--c:${g.col}" data-a="play" data-v="${g.id}">${pic(g.img)}<b>${g.t}</b></button>`).join('')}</div>`;
  show(bar('Trò chơi') + `<div class="scrolly">${sec('Chơi với chữ', 'c')}${sec('Chơi với số', 'n')}${sec('Chữ và số', 'b')}</div>`, 'sky');
  on({ back: () => home(), play: v => play(v, games) }); say(SAY.games);
}
/* Khung chung của mọi lượt chơi. opt.items: chỉ hỏi các chữ/số này (dùng trong bài học). */
async function runGame(id, opt = {}) {
  const g = GAMES.find(x => x.id === id), spec = PLAY[id], n = opt.n || spec.n, lv = opt.lv || level(id);
  show(bar(opt.title || g.t, `<span class="prog">${'<i></i>'.repeat(n)}</span>${btn('replay', 'sound', 'Nghe lại', 'soft')}`) + `<div class="stage game-${id}"></div>`, spec.bg, 'play');
  const my = alive; let asked = [], done = 0, first = 0;
  const ctx = {
    lv, n, area: $('.stage'), items: opt.items, live: () => my === alive,
    ask: (...t) => { asked = t; return say(...t); },
    guard: async p => { const r = await p; return my === alive ? r : NEVER; },
    pip: ok => { const p = $$('.prog i')[done++]; p?.classList.add(ok ? 'ok' : 'mid'); if (ok) first++; },
    cheer: async (...t) => { sfx.good(); burst(); chipHop(); await Promise.all([say(pick(SAY.praise), ...t), wait(900)]); return my === alive ? true : NEVER; },
    again: () => { sfx.bad(); return say(pick(SAY.retry)); },
  };
  on({ back: opt.back || (() => home()), replay: () => asked.length && say(...asked) });
  if (!opt.quiet) await ctx.guard(say(g.say));
  await spec.run(ctx); if (!ctx.live()) return NEVER;
  return first / n;
}
async function play(id, back = home) {
  const r = await runGame(id, { back: () => back() });
  if (id !== 'trace') { S.glv[id] = clamp((S.glv[id] || 0) + (r >= .9 ? 1 : r < .5 ? -1 : 0), -1, 1); }
  reward(r, () => play(id, back), back);
}
function burst(n = 18) {
  if (calm()) return;
  const b = document.createElement('div'); b.className = 'burst';
  b.innerHTML = [...Array(n)].map((_, i) => `<i style="--a:${i * 360 / n + rnd(20)}deg;--d:${26 + rnd(30)}vmin;background:${toy(i)}"></i>`).join('');
  document.body.append(b); setTimeout(() => b.remove(), 1100);
}
const chipHop = () => $$('.chip').forEach(bounce);

const STICKERS = '1f43c 1f984 1f996 1f995 1f427 1f42c 1f433 1f419 1f41e 1f40a 1f428 1f98a 1f436 1f994 1f9a5 1f43f-fe0f 1f9a9 1f99c 1f9a2 1f41b 1f42f 1f981 1f438 1f430 1f98b 1f992 1f418 1f422 1f33b 1f33a 1f344 1f308 1f3f0 1f3aa 1f682 1f692 1f69c 1f681 1f680 26f5 1f381 1f382 1f9f8 1fa81 1f941 1f451 1f352 1f36d 1f349 1f31f 2600-fe0f 1f3e0'.split(' ');
function reward(r, again, back) {
  const st = r >= .85 ? 3 : r >= .5 ? 2 : 1, left = STICKERS.filter(s => !S.stickers[s]), s = pick(left.length ? left : STICKERS);
  S.stars += st; S.stickers[s] = (S.stickers[s] || 0) + 1; save();
  show(`<div class="reward"><div class="three">${[1, 2, 3].map(i => `<span class="${i <= st ? 'on' : ''}" style="animation-delay:${i * .25}s">${pic('2b50')}</span>`).join('')}</div>
  <div class="gift"><div class="rays"></div>${pic(s, 'stk')}</div><p>Bé được một hình dán mới!</p>${CHIP}
  <div class="acts">${again ? `<button class="big" data-a="again">${icon('again')}<span>Chơi nữa</span></button>` : ''}<button class="big pink" data-a="garden">${pic('1f33b')}<span>Dán vào vườn</span></button><button class="big green" data-a="ok">${icon('check')}<span>Xong</span></button></div></div>`, 'hill', 'full');
  on({ again, ok: () => back(), garden }); sfx.win(); burst(30); setTimeout(() => burst(24), 700); say(pick(SAY.done));
}

/* ---------- Bài học theo lộ trình ---------- */
async function lesson(i) {
  const st = PATH[i], isL = st.k === 'c', back = () => home();
  for (const [k, x] of st.i.entries()) {
    const idx = isL ? LETTERS.findIndex(l => l.c === x) : x;
    show(bar(`Bài ${i + 1}`, `<span class="prog">${st.i.map((_, j) => `<i class="${j < k ? 'ok' : ''}"></i>`).join('')}</span>`) + `<div class="stage">${isL ? letterCard(L[x], idx) : numberCard(x)}</div><footer class="foot"><button class="big" data-a="all">${icon('sound')}<span>Nghe lại</span></button><button class="big green" data-a="go">${icon('pen')}<span>Viết thử</span></button></footer>`, isL ? 'sky' : 'meadow');
    let my = alive; S.seen[x] = 1; save();
    await new Promise(async go => {
      on({ back, all: () => isL ? letterTalk(L[x]) : numberTalk(x), go, ...(isL ? letterActs(L[x]) : numberActs(x)) });
      if (!k) await say(SAY.lesson); if (my === alive) await (isL ? letterTalk(L[x]) : numberTalk(x)); if (my === alive) $('.foot .green')?.classList.add('pulse');
    });
    if (my !== alive) return;
    show(bar(isL ? `Viết chữ ${x}` : `Viết số ${x}`) + '<div class="stage"></div>', isL ? 'sky' : 'meadow'); on({ back }); my = alive; say(SAY.traceIt);
    for (const ch of String(x)) { await traceBox($('.stage'), ch, idx); if (my !== alive) return; sfx.good(); }
    burst(); await say(pick(SAY.praise), isL ? letterSay(L[x], S.read) : numWord(x)); if (my !== alive) return;
  }
  const o = { items: st.i, back, title: `Bài ${i + 1}` }, a = await runGame(isL ? 'balloon' : 'fish', { ...o, n: Math.max(4, st.i.length + 2), lv: 1 });
  const b = await runGame(isL ? 'missing' : 'count', { ...o, n: 3, lv: 1 });
  if (S.path === i) S.path = i + 1; save();
  reward((a + b) / 2, null, map);
}
function review() { play(pick(GAMES.filter(g => g.id !== 'trace')).id); }

function map() {
  const pos = PATH.map((_, i) => [50 + 30 * Math.sin(i * .95), (PATH.length - 1 - i) * 118 + 90]), H = PATH.length * 118 + 60;
  show(bar('Bản đồ bài học') + `<div class="scrolly mapy"><div class="map" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M${pos.map((p, i) => i ? `C${pos[i - 1][0]} ${pos[i - 1][1] - 60} ${p[0]} ${p[1] + 60} ${p[0]} ${p[1]}` : `${p[0]} ${p[1]}`).join('')}" fill="none" stroke="#fff3c4" stroke-width="22" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>
  ${PATH.map((p, i) => `<button class="stop ${i < S.path ? 'done' : i === S.path ? 'now' : 'lock'}" style="left:${pos[i][0]}%;top:${pos[i][1]}px;--c:${toy(i)}" data-a="go" data-v="${i}" aria-label="Bài ${i + 1}: ${p.i.join(', ')}"><span>${p.i.join(' ')}</span>${i < S.path ? pic('2b50') : ''}${i === S.path ? CHIP : ''}</button>`).join('')}</div></div>`, 'meadow');
  on({ back: () => home(), go: (v, b) => { if (+v > S.path) { bounce(b); sfx.bad(); } else lesson(+v); } });
  $('.stop.now')?.scrollIntoView({ block: 'center' });
}

/* ---------- Vườn hình dán ---------- */
function garden() {
  const own = STICKERS.filter(s => S.stickers[s]);
  show(bar('Vườn của bé', btn('clear', 'again', 'Dọn vườn', 'soft')) + `<div class="plot"></div><div class="tray">${own.length ? own.map(s => `<button class="tk" data-s="${s}" aria-label="Hình dán">${pic(s)}</button>`).join('') : '<p>Chơi xong mỗi trò, bé được một hình dán để trang trí vườn.</p>'}</div>`, 'hill', 'gardeny');
  const plot = $('.plot');
  const draw = () => { plot.innerHTML = S.garden.map((g, i) => `<img class="put" src="${src(g.i)}" data-i="${i}" style="left:${g.x * 100}%;top:${g.y * 100}%;--s:${.55 + g.y * .75}" draggable="false" alt="">`).join(''); };
  draw();
  on({ back: () => home(), clear: () => { S.garden = []; save(); draw(); } });
  let d = null;
  const place = e => { const r = plot.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width, .03, .97), (e.clientY - r.top) / r.height]; };
  app.onpointerdown = e => {
    const p = e.target.closest('.put'), t = e.target.closest('.tk');
    if (p) { d = { g: S.garden[p.dataset.i] }; S.garden.push(S.garden.splice(p.dataset.i, 1)[0]); }
    else if (t) d = { from: t.dataset.s, x0: e.clientX, y0: e.clientY }; else return;
    if (p) { draw(); app.setPointerCapture?.(e.pointerId); }
  };
  app.onpointermove = e => {
    if (!d) return;
    if (d.from && !d.g) { if (d.y0 - e.clientY < 14) return; d.g = { i: d.from, x: .5, y: .5 }; S.garden.push(d.g); if (S.garden.length > 60) S.garden.shift(); app.setPointerCapture?.(e.pointerId); sfx.pop(); }
    [d.g.x, d.g.y] = place(e); draw();
  };
  app.onpointerup = e => {
    if (!d) return;
    if (d.from && !d.g && Math.abs(e.clientX - d.x0) < 12) { S.garden.push({ i: d.from, x: .2 + Math.random() * .6, y: .5 + Math.random() * .4 }); if (S.garden.length > 60) S.garden.shift(); sfx.pop(); }
    else if (d.g) { if (d.g.y > 1) S.garden.splice(S.garden.indexOf(d.g), 1); else d.g.y = Math.max(.04, d.g.y); sfx.tap(); }
    d = null; save(); draw();
  };
  app.onpointercancel = () => { if (d?.g) { d.g.y = clamp(d.g.y, .04, .96); save(); draw(); } d = null; };
  say(SAY.garden);
}

/* ---------- Góc phụ huynh ---------- */
function gate() {
  const a = 6 + rnd(4), b = 3 + rnd(6); let v = '';
  show(bar('Góc phụ huynh', ' ') + `<div class="gate"><p>Phần này dành cho bố mẹ. Kết quả phép tính là bao nhiêu?</p><div class="sum">${a} × ${b} = <output>?</output></div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="k" data-v="${n}">${n}</button>`).join('')}<button data-a="del" aria-label="Xoá">${icon('del')}</button><button data-a="k" data-v="0">0</button><button class="ok" data-a="ok" aria-label="Xong">${icon('check')}</button></div></div>`, 'hill');
  const out = $('output'), draw = () => out.textContent = v || '?', ok = () => { if (+v === a * b) parent(); else { v = ''; draw(); bounce($('.sum')); } };
  on({ back: () => home(), k: n => { if (v.length < 3) v += n; draw(); if (+v === a * b) ok(); }, del: () => { v = v.slice(0, -1); draw(); }, ok });
}
function parent() {
  const seg = (k, opts) => `<div class="opts" role="group">${opts.map(o => `<button class="${S[k] === o[0] ? 'on' : ''}" data-a="set" data-v='${JSON.stringify([k, o[0]])}'>${o[1]}</button>`).join('')}</div>`;
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return [['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()], Math.round(S.log[k] || 0)]; }), mx = Math.max(10, ...days.map(d => d[1]));
  const cls = k => !S.seen[k] ? '' : mast(k) >= 4 ? 'm3' : mast(k) >= 2 ? 'm2' : 'm1';
  const known = [...LETTERS.map(l => l.c)].filter(k => mast(k) >= 4).length, kn = numberPool(3).filter(k => mast(k) >= 4).length;
  const weak = Object.keys(S.seen).filter(k => S.mast[k] != null && mast(k) < 2 && (k in L || !isNaN(k))).slice(0, 8);
  show(bar('Góc phụ huynh', '<claude-share></claude-share>') + `<div class="scrolly paper"><section class="rep"><h2>Bé đã thuộc ${known} trên 29 chữ và ${kn} trên 21 số</h2>
  <p>${weak.length ? `Nên ôn thêm: <b>${weak.map(esc).join(', ')}</b>. App tự hỏi lại những chữ này nhiều hơn.` : 'Khi bé bắt đầu chơi, những chữ cần ôn thêm sẽ hiện ở đây.'}</p>
  <div class="chips">${LETTERS.map(l => `<i class="${cls(l.c)}">${l.c}</i>`).join('')}</div><div class="chips">${numberPool(3).map(n => `<i class="${cls(n)}">${n}</i>`).join('')}</div>
  <p class="key"><i class="m1"></i>mới gặp <i class="m2"></i>đang nhớ <i class="m3"></i>đã thuộc</p>
  <h3>Số phút học 7 ngày qua</h3><div class="days">${days.map(d => `<div><b>${d[1] || ''}</b><i style="height:${d[1] / mx * 70 + 3}px"></i><span>${d[0]}</span></div>`).join('')}</div></section>
  <section class="set"><h2>Cài đặt</h2>
  <label for="nm">Tên ở nhà của bé</label><input id="nm" maxlength="14" autocomplete="off" placeholder="Ví dụ: Bống" value="${esc(S.name)}">
  <h3>Độ khó theo tuổi</h3>${seg('age', [[1, '3 đến 4 tuổi'], [2, '4 đến 5 tuổi'], [3, '5 đến 6 tuổi']])}<p>App tự tăng hoặc giảm một mức theo kết quả của bé.</p>
  <h3>Cách đọc chữ</h3>${seg('read', [['am', 'a, bờ, cờ'], ['ten', 'a, bê, xê']])}<p>Trường thường dạy trẻ đọc theo âm: a, bờ, cờ.</p>
  <h3>Nhắc nghỉ mắt</h3>${seg('rest', [[10, '10 phút'], [20, '20 phút'], [30, '30 phút'], [0, 'Tắt']])}
  <h3>Nhạc nền</h3>${seg('music', [[true, 'Bật'], [false, 'Tắt']])}<h3>Tiếng hiệu ứng</h3>${seg('sfx', [[true, 'Bật'], [false, 'Tắt']])}
  <h3>Mở khoá bài học</h3><p>Bé đang ở bài ${Math.min(S.path + 1, PATH.length)} trên ${PATH.length}.</p><div class="opts"><button data-a="open">Mở tất cả bài</button><button class="danger" data-a="reset">Xoá tiến độ</button></div></section>
  <p class="credit">Hình minh hoạ: Fluent Emoji của Microsoft (giấy phép MIT). Giọng đọc tổng hợp bằng Supertonic. Phông chữ Baloo 2 (giấy phép OFL).</p></div>`, 'hill');
  let sure = false;
  on({ back: () => home(), set: v => { const [k, x] = JSON.parse(v); S[k] = x; if (k === 'age') S.glv = {}; save(); if (k === 'music') music(); if (k === 'read') say(...['a', 'b', 'c'].map(c => letterSay(L[c], x))); rerender($('.scrolly').scrollTop); },
    open: () => { S.path = PATH.length; save(); parent(); }, reset: (v, b) => { if (!sure) { sure = true; b.textContent = 'Chạm lần nữa để xoá hết'; return; } S = { ...fresh(), epoch: Date.now(), name: S.name, age: S.age, read: S.read }; save(); music(); parent(); } });
  $('#nm').addEventListener('input', e => { S.name = e.target.value.trim(); save(); });
}
/* Vẽ lại cài đặt mà không ngắt giọng đọc đang phát. */
function rerender(y) { const h = hush_; hush_ = true; parent(); hush_ = h; $('.scrolly').scrollTop = y; }

/* ---------- Nhắc nghỉ mắt và đếm phút học ---------- */
let sat = 0, lastTouch = 0; addEventListener('pointerdown', () => lastTouch = Date.now(), true);
setInterval(() => {
  if (document.hidden || Date.now() - lastTouch > 90000) return;
  S.log[today()] = (S.log[today()] || 0) + .25; sat += .25; if (Math.round(sat * 4) % 4 === 0) save();
  if (S.rest && sat >= S.rest && !$('.rest')) rest();
}, 15000);
function rest() {
  sat = 0; const r = document.createElement('div'); r.className = 'rest'; let n = 20;
  r.innerHTML = scene('night') + `<div>${CHIP}<h2>Mình nghỉ mắt một chút nhé!</h2><p>Bé nhìn ra xa và chớp mắt nào.</p><b class="cd">${n}</b></div>`; document.body.append(r); say(SAY.rest);
  const t = setInterval(() => { $('.cd', r).textContent = --n; if (n <= 0) { clearInterval(t); r.remove(); } }, 1000);
}
