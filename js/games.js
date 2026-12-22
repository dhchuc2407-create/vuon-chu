/* 14 trò chơi. Mỗi trò: n lượt, cảnh nền, và hàm run(ctx). */

/* Hỏi một câu có nhiều lựa chọn. Trả về true nếu đúng ngay lần đầu. Sai hai lần thì gợi ý. */
function choose(ctx, root, right) {
  return new Promise(done => {
    let miss = 0, over = false;
    $$('[data-c]', root).forEach(b => b.addEventListener('pointerdown', () => {
      if (over || b.classList.contains('no')) return;
      if (b.dataset.c === String(right)) { over = true; b.classList.add('yes'); done(miss === 0); }
      else { miss++; b.classList.add('no'); ctx.again(); setTimeout(() => b.classList.remove('no'), 900); if (miss >= 2) $$('[data-c]', root).find(x => x.dataset.c === String(right))?.classList.add('hint'); }
    }));
    // bàn phím: Enter hoặc phím cách
    $$('button[data-c]', root).forEach(b => b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } }));
  });
}
const optRow = (opts, draw) => `<div class="opts3 c${opts.length}">${opts.map((o, i) => `<button class="opt" data-c="${o}" aria-label="${o}">${draw(o, i)}</button>`).join('')}</div>`;
const caseFor = (c, lv) => typeof c === 'string' && lv === 3 && Math.random() < .4 ? c.toUpperCase() : c;

/* Bóng bay và cá: vật bay hoặc bơi qua, bé chạm vào vật có chữ/số được đọc. */
async function movers(ctx, kind) {
  const fish = kind === 'fish', pool = ctx.items || (fish ? numberPool(ctx.lv) : letterPool(ctx.lv)); let last;
  for (let r = 0; r < ctx.n; r++) {
    const t = ctx.items ? ctx.items[r % ctx.items.length] : weighted(pool, last); last = t;
    const isL = typeof t === 'string', k = [2, 3, 4][ctx.lv - 1], list = shuffle([t, ...others(t, pool, k, ctx.lv)]), m = list.length, xs = shuffle(list.map((_, i) => .04 + .62 * i / (m - 1)));
    ctx.area.innerHTML = `<div class="sky ${fish ? 'swim' : 'rise'}" style="--m:${m}">${list.map((x, i) => {
      const c = toy(i + r), dur = 9 + rnd(4) - ctx.lv, dl = -dur * (fish ? (i % 2 ? xs[i] + .33 : 1 - xs[i]) / 1.33 * .92 : .22 + .4 * ((i * 2 + r) % m) / m);
      return `<button class="mv ${i % 2 && fish ? 'rev' : ''}" data-c="${x}" aria-label="${x}" style="--i:${i};--dur:${dur}s;--dl:${dl}s">${fish ? fishSvg(c) : balloonSvg(c)}${glyph(caseFor(x, ctx.lv), '#ffffff', { tight: true })}</button>`;
    }).join('')}</div>`;
    ctx.ask(isL ? findL(L[t], S.read) : findN(t));
    const ok = await ctx.guard(choose(ctx, ctx.area, t)); sfx.pop(); mark(t, ok); ctx.pip(ok);
    await ctx.cheer(isL ? letterSay(L[t], S.read) : numWord(t));
  }
}

/* Dòng nối giữa hai cột trong trò Nối cặp. */
async function pairsGame(ctx) {
  for (let r = 0; r < ctx.n; r++) {
    const m = [3, 4, 5][ctx.lv - 1], pool = letterPool(Math.max(2, ctx.lv)), set = []; while (set.length < m) { const x = weighted(pool.filter(p => !set.includes(p))); set.push(x); }
    const pics = r % 2 === 1, right = shuffle(set), w = Object.fromEntries(set.map(c => [c, pick(L[c].w)]));
    ctx.area.innerHTML = `<div class="pairs" style="--m:${m}"><svg class="wires"></svg><div class="col">${set.map((c, i) => `<button class="pc" data-s="0" data-k="${c}" aria-label="${c}">${glyph(pics ? c : c.toUpperCase(), toy(i))}</button>`).join('')}</div><div class="col">${right.map(c => `<button class="pc" data-s="1" data-k="${c}" aria-label="${c}">${pics ? pic(w[c][1]) + `<span>${markWord('|' + wordKey(w[c][0]), c, false)}</span>` : glyph(c, '#1c94e0')}</button>`).join('')}</div></div>`;
    const box_ = $('.pairs', ctx.area), svg = $('.wires', ctx.area); let from = null, left = m, miss = 0, live = null;
    const mid = b => { const a = box_.getBoundingClientRect(), q = b.getBoundingClientRect(); return [q.left - a.left + (b.dataset.s === '0' ? q.width - 8 : 8), q.top - a.top + q.height / 2]; };
    const line = c => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('stroke', c); svg.append(p); return p; };
    const curve = (p, a, b) => p.setAttribute('d', `M${a[0]} ${a[1]}C${(a[0] + b[0]) / 2} ${a[1]} ${(a[0] + b[0]) / 2} ${b[1]} ${b[0]} ${b[1]}`);
    ctx.ask(SAY_PAIR);
    await ctx.guard(new Promise(done => {
      const clear = () => { from?.classList.remove('sel'); live?.remove(); live = from = null; };
      const tryJoin = b => {
        if (!from || b === from || b.dataset.s === from.dataset.s || b.classList.contains('ok')) return false;
        const a = from, good = a.dataset.k === b.dataset.k;
        if (good) { const p = line(toy(set.indexOf(b.dataset.k))); const [x, y] = a.dataset.s === '0' ? [a, b] : [b, a]; curve(p, mid(x), mid(y)); a.classList.add('ok'); b.classList.add('ok'); const c = b.dataset.k; mark(c, true); sfx.good(); say(letterSay(L[c], S.read), ...(pics ? [clean(w[c][0])] : [])); clear(); if (!--left) setTimeout(() => done(), pics ? 2200 : 1100); }
        else { miss++; mark(a.dataset.k, false); [a, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 700); }); ctx.again(); clear(); }
        return true;
      };
      box_.addEventListener('pointerdown', e => { const b = e.target.closest('.pc'); if (!b || b.classList.contains('ok')) return; if (tryJoin(b)) return; clear(); from = b; b.classList.add('sel'); live = line('#ffb02e'); sfx.tap(); box_.setPointerCapture?.(e.pointerId); });
      box_.addEventListener('pointermove', e => { if (!from || !live || !e.buttons) return; const a = box_.getBoundingClientRect(); curve(live, mid(from), [e.clientX - a.left, e.clientY - a.top]); });
      box_.addEventListener('pointerup', e => { if (!from) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.pc'); if (b && b !== from) tryJoin(b); else live?.removeAttribute('d'); });
      box_.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); const b = e.target.closest('.pc'); if (b && !tryJoin(b)) { clear(); from = b; b.classList.add('sel'); } });
    }));
    ctx.pip(miss < 2); await ctx.cheer();
  }
}
const SAY_PAIR = GAMES.find(g => g.id === 'pairs').say;

async function missingGame(ctx) {
  const pool = ctx.items || letterPool(ctx.lv); let last;
  for (let r = 0; r < ctx.n; r++) {
    const t = ctx.items ? ctx.items[r % ctx.items.length] : weighted(pool, last); last = t; const w = pick(L[t].w);
    const list = shuffle([t, ...others(t, pool, [2, 3, 3][ctx.lv - 1], ctx.lv)]);
    ctx.area.innerHTML = `<div class="quiz"><button class="card" data-a="w">${pic(w[1])}<span class="wordbig">${markWord('|' + wordKey(w[0]), t, true)}</span></button>${optRow(list, (o, i) => glyph(o, toy(i + r)))}</div>`;
    on({ w: () => say(clean(w[0])) }, ctx.area); ctx.ask(clean(w[0]), SAY.missLetter);
    const ok = await ctx.guard(choose(ctx, ctx.area, t)); $('.wordbig', ctx.area).innerHTML = markWord('|' + wordKey(w[0]), t); bounce($('.card', ctx.area));
    mark(t, ok); ctx.pip(ok); await ctx.cheer(letterSay(L[t], S.read), clean(w[0]));
  }
}

async function buildGame(ctx) {
  const words = shuffle(BUILD_WORDS[ctx.lv - 1]).slice(0, ctx.n);
  for (const w of words) {
    const key = [...wordKey(w)], extra = ctx.lv > 1 ? shuffle([...'aoeiumntcbh'].filter(c => !key.includes(c))).slice(0, ctx.lv - 1) : [];
    let tiles = shuffle([...key, ...extra]); if (key.length === 2 && tiles.join('') === key.join('')) tiles.reverse();
    ctx.area.innerHTML = `<div class="quiz"><button class="card" data-a="w">${pic(WORD_IMG[w])}</button><div class="slots">${key.map(() => '<span class="sl"></span>').join('')}</div><div class="tilesr">${tiles.map((c, i) => `<button class="tl" data-t="${c}" style="--c:${toy(i)}">${c}</button>`).join('')}</div></div>`;
    on({ w: () => say(clean(w)) }, ctx.area); ctx.ask(clean(w)); let at = 0, miss = 0;
    await ctx.guard(new Promise(done => $$('.tl', ctx.area).forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('used') || at >= key.length) return;
      if (b.dataset.t === key[at]) { const s = $$('.sl', ctx.area)[at]; s.textContent = key[at]; s.style.setProperty('--c', b.style.getPropertyValue('--c')); s.classList.add('on'); b.classList.add('used'); sfx.step(at * 4); const l = L[base(key[at])]; if (++at === key.length) done(); else if (l) say(letterSay(l, S.read)); }
      else { miss++; b.classList.add('no'); sfx.bad(); setTimeout(() => b.classList.remove('no'), 600); if (miss > 1) $$('.tl:not(.used)', ctx.area).find(x => x.dataset.t === key[at])?.classList.add('hint'); }
    }))));
    ctx.pip(!miss); await ctx.cheer(clean(w));
  }
}

async function toneGame(ctx) {
  for (const w of shuffle(TONE_WORDS).slice(0, ctx.n)) {
    const key = wordKey(w), t = toneOf(key), ti = TONES.findIndex(x => x.m === t), rest = shuffle([1, 2, 3, 4, 5].filter(i => i !== ti)).slice(0, [2, 3, 4][ctx.lv - 1]);
    const list = [ti, ...rest].sort();
    ctx.area.innerHTML = `<div class="quiz"><button class="card" data-a="w">${pic(WORD_IMG[w])}<span class="wordbig"><b>${base(key)}</b></span></button><div class="opts3 c${list.length}">${list.map((i, j) => `<button class="opt tn" data-c="${i}" aria-label="${TONES[i].n}">${toneSvg(TONES[i].m, toy(j))}<small>${TONES[i].n.replace('dấu ', '')}</small></button>`).join('')}</div></div>`;
    on({ w: () => say(clean(w)) }, ctx.area); ctx.ask(clean(w), SAY.whichTone);
    const ok = await ctx.guard(choose(ctx, ctx.area, ti)); $('.wordbig', ctx.area).innerHTML = `<b><em>${key}</em></b>`; bounce($('.card', ctx.area)); ctx.pip(ok); await ctx.cheer(TONES[ti].n, clean(w));
  }
}

async function memoryGame(ctx) {
  for (let r = 0; r < ctx.n; r++) {
    const m = [3, 4, 6][ctx.lv - 1], num = r % 2 === 1, set = [];
    const pool = num ? Array.from({ length: 10 }, (_, i) => i + 1).slice(0, ctx.lv === 1 ? 5 : 10) : letterPool(Math.max(2, ctx.lv));
    while (set.length < m) set.push(weighted(pool.filter(x => !set.includes(x))));
    const w = num ? {} : Object.fromEntries(set.map(c => [c, pick(L[c].w)]));
    const cards = shuffle(set.flatMap((k, i) => [{ k, h: glyph(k, toy(i)) }, { k, p: 1, h: num ? `<span class="mini">${[...Array(k)].map(() => pic(COUNT[k][1])).join('')}</span>` : pic(w[k][1]) + `<span>${markWord('|' + wordKey(w[k][0]), k)}</span>` }]));
    ctx.area.innerHTML = `<div class="mem m${m}">${cards.map((c, i) => `<button class="mc" data-i="${i}" aria-label="Thẻ ${i + 1}"><span class="in"><span class="bk">${pic('2b50')}</span><span class="ft">${c.h}</span></span></button>`).join('')}</div>`;
    ctx.ask(GAMES.find(g => g.id === 'memory').say); let open = [], left = m, tries = 0;
    await ctx.guard(new Promise(done => $$('.mc', ctx.area).forEach(b => b.addEventListener('click', async () => {
      if (b.classList.contains('up') || open.length === 2) return;
      b.classList.add('up'); sfx.flip(); const c = cards[b.dataset.i]; open.push(b);
      say(c.p && !num ? clean(w[c.k][0]) : num ? numWord(c.k) : letterSay(L[c.k], S.read));
      if (open.length < 2) return; tries++;
      const [a, d] = open, hit = cards[a.dataset.i].k === c.k; await wait(hit ? 500 : 1300);
      if (hit) { a.classList.add('ok'); d.classList.add('ok'); mark(c.k, true); sfx.good(); left--; } else { a.classList.remove('up'); d.classList.remove('up'); }
      open = []; if (!left) setTimeout(done, 700);
    }))));
    ctx.pip(tries <= m * 2.2); await ctx.cheer();
  }
}

/* Rải n vật không chồng nhau trên một lưới. */
function scatter(n, img, attr = '') {
  const cols = n <= 4 ? Math.min(n, 2) : n <= 9 ? 3 : n <= 12 ? 4 : 5;
  return `<div class="scat" style="--k:${cols};--r:${Math.ceil(n / cols)}">${[...Array(n)].map((_, i) => `<button class="thing" ${attr} aria-label="Đếm" style="--x:${rnd(13) - 6}%;--y:${rnd(13) - 6}%">${pic(img)}</button>`).join('')}</div>`;
}
const COUNTABLE = ['1f41f', '1f98b', '1f34e', '2b50', '1f986', '1f353', '1f33a', '1f422', '1f41d', '1f388', '1f36a', '1f430', '1f697', '1f41e'];
async function countGame(ctx) {
  let last; const pool = ctx.items || (ctx.lv === 1 ? [1, 2, 3, 4, 5] : ctx.lv === 2 ? [2, 3, 4, 5, 6, 7, 8, 9, 10] : [6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  for (let r = 0; r < ctx.n; r++) {
    const t = ctx.items ? ctx.items[r % ctx.items.length] : weighted(pool, last); last = t;
    const list = shuffle([t, ...others(t, pool, 2, 3)]);
    ctx.area.innerHTML = `<div class="quiz side"><div class="field">${t ? scatter(t, pick(COUNTABLE)) : '<span class="plate"></span>'}</div><div class="ask">${CHIP}${optRow(list, (o, i) => glyph(o, toy(i + r)))}</div></div>`;
    let c = 0; $$('.thing', ctx.area).forEach(b => b.addEventListener('click', () => { if (b.classList.contains('ok')) return; b.classList.add('ok'); b.dataset.n = ++c; bounce(b); sfx.step(c); say(numWord(c)); }));
    ctx.ask(SAY.howMany); const ok = await ctx.guard(choose(ctx, $('.ask', ctx.area), t)); mark(t, ok); ctx.pip(ok); await ctx.cheer(numWord(t));
  }
}

async function feedGame(ctx) {
  const pool = [[1, 2, 3, 4], [2, 3, 4, 5, 6, 7], [4, 5, 6, 7, 8, 9, 10]][ctx.lv - 1]; let last;
  for (let r = 0; r < ctx.n; r++) {
    const t = weighted(pool, last), all = Math.min(12, t + 3); last = t; let k = 0, miss = 0;
    ctx.area.innerHTML = `<div class="feed"><div class="bear">${pic('1f43b')}<span class="wish">${glyph(t, toy(t))}${pic('1f34e')}</span></div><div class="dish"></div><div class="stock">${`<button class="ap" aria-label="Quả táo">${pic('1f34e')}</button>`.repeat(all)}</div><button class="big green" data-a="ok">${icon('check')}<span>Mời gấu ăn</span></button></div>`;
    const dish = $('.dish', ctx.area), stock = $('.stock', ctx.area);
    ctx.area.firstChild.addEventListener('click', e => { const a = e.target.closest('.ap'); if (!a) return; if (a.parentNode === stock) { dish.append(a); k++; sfx.step(k); say(numWord(k)); } else { stock.append(a); k--; sfx.tap(); if (k) say(numWord(k)); } bounce(a); });
    ctx.ask(feedSay(t));
    await ctx.guard(new Promise(done => on({ ok: () => { if (k === t) return done(); miss++; sfx.bad(); bounce($('.wish', ctx.area)); k > t ? say(SAY.tooMany) : say(pick(SAY.retry), feedSay(t)); } }, ctx.area)));
    dish.classList.add('eat'); bounce($('.bear', ctx.area)); mark(t, !miss); ctx.pip(!miss); await ctx.cheer(SAY.full);
  }
}

async function trainGame(ctx) {
  for (let r = 0; r < ctx.n; r++) {
    const m = ctx.area.clientWidth < 520 ? 3 : [3, 4, 4][ctx.lv - 1], s = ctx.lv === 1 ? 1 + rnd(5) : ctx.lv === 2 ? 1 + rnd(14) : 10 + rnd(80), back = ctx.lv > 1 && r % 3 === 2;
    let seq = [...Array(m)].map((_, i) => s + i); if (back) seq.reverse(); const g = rnd(m), t = seq[g];
    const list = shuffle([t, ...shuffle([t - 1, t + 1, t + 2, t - 2, t + 3].filter(x => x > 0 && !seq.includes(x))).slice(0, 2)]);
    ctx.area.innerHTML = `<div class="trainw"><div class="track"><div class="train in" style="--m:${m}"><span class="eng">${engineSvg}${CHIP}</span>${seq.map((n, i) => `<span class="wag">${wagonSvg(toy(i + 1))}<span class="nm">${i === g ? '<b class="q">?</b>' : glyph(n, toy(i + 1))}</span></span>`).join('')}</div></div>${optRow(list, (o, i) => glyph(o, toy(i + r)))}</div>`;
    sfx.choo(); ctx.ask(...seq.slice(0, g).map(numWord), SAY.missNum);
    const ok = await ctx.guard(choose(ctx, $('.opts3', ctx.area), t)); $('.wag .q', ctx.area).parentNode.innerHTML = glyph(t, toy(g + 1));
    if (t <= 20) mark(t, ok); ctx.pip(ok); await ctx.cheer(...seq.map(numWord)); sfx.choo(); $('.train', ctx.area).classList.replace('in', 'out'); await ctx.guard(wait(calm() ? 100 : 1100));
  }
}

async function compareGame(ctx) {
  for (let r = 0; r < ctx.n; r++) {
    const mx = [5, 9, 12][ctx.lv - 1], gap = [2, 1, 1][ctx.lv - 1]; let a, b; do { a = 1 + rnd(mx); b = 1 + rnd(mx); } while (Math.abs(a - b) < gap);
    const more = ctx.lv === 1 ? r % 4 !== 3 : r % 2 === 0, right = (a > b) === more ? 'a' : 'b', im = shuffle(COUNTABLE);
    const side = (n, k, i) => `<button class="sidec" data-c="${k}" aria-label="${n}">${scatter(n, i).replace(/<(\/?)button/g, '<$1span')}<span class="cnt">${glyph(n, toy(n))}</span></button>`;
    ctx.area.innerHTML = `<div class="cmp">${side(a, 'a', im[0])}<span class="sign">${more ? 'Nhiều hơn?' : 'Ít hơn?'}</span>${side(b, 'b', im[1])}</div>`;
    ctx.ask(more ? SAY.more : SAY.less); const ok = await ctx.guard(choose(ctx, ctx.area, right));
    $('.cmp', ctx.area).classList.add('told'); $('.sign', ctx.area).innerHTML = `<b>${a > b ? '&gt;' : '&lt;'}</b>`; ctx.pip(ok); await ctx.cheer(numWord(right === 'a' ? a : b)); await ctx.guard(wait(500));
  }
}

async function mathGame(ctx) {
  for (let r = 0; r < ctx.n; r++) {
    const mx = [5, 8, 10][ctx.lv - 1], sub = ctx.lv > 1 && r % 2 === 1; let a, b;
    if (sub) { a = 2 + rnd(mx - 1); b = 1 + rnd(a - 1); } else { a = 1 + rnd(mx - 1); b = 1 + rnd(mx - a); }
    const t = sub ? a - b : a + b, im = pick(COUNTABLE), g = (n, off) => `<span class="grp">${[...Array(n)].map((_, i) => pic(im, off != null && i >= n - off ? 'gone' : '')).join('')}</span>`;
    const list = shuffle([t, ...shuffle([t - 1, t + 1, t + 2, t - 2].filter(x => x >= 0 && x <= 10)).slice(0, 2)]);
    ctx.area.innerHTML = `<div class="quiz"><div class="mathp">${sub ? g(a, b) : `${g(a)}<b>+</b>${g(b)}`}</div><div class="eq">${glyph(a, toy(1))}<b>${sub ? '−' : '+'}</b>${glyph(b, toy(3))}<b>=</b><span class="ans">?</span></div>${optRow(list, (o, i) => glyph(o, toy(i + r)))}</div>`;
    ctx.ask(mathSay(a, sub ? '-' : '+', b)); const ok = await ctx.guard(choose(ctx, $('.opts3', ctx.area), t));
    $('.ans', ctx.area).innerHTML = glyph(t, toy(2)); mark(t, ok); ctx.pip(ok); await ctx.cheer(numWord(t));
  }
}

/* Nối điểm: tranh hiện ra khi nối xong. */
const DOTS = [
  { w: 'ngôi |sao', c: '#ffc727', p: [[50, 6], [62, 36], [95, 38], [69, 59], [79, 92], [50, 73], [21, 92], [31, 59], [5, 38], [38, 36]] },
  { w: 'con |cá', c: '#39a9ea', p: [[8, 50], [28, 26], [54, 24], [74, 42], [94, 22], [94, 78], [74, 58], [54, 76], [28, 74]] },
  { w: 'cái |cây', c: '#3fae49', p: [[50, 5], [76, 38], [92, 70], [61, 70], [61, 95], [39, 95], [39, 70], [8, 70], [24, 38]] },
  { w: 'cái |tên lửa', c: '#ff5a4e', p: [[50, 5], [66, 26], [68, 58], [88, 84], [62, 78], [50, 95], [38, 78], [12, 84], [32, 58], [34, 26]] },
  { w: 'cái |vương miện', c: '#ffb02e', p: [[10, 84], [6, 30], [29, 54], [50, 14], [71, 54], [94, 30], [90, 84]] },
  { w: 'cây |nấm', c: '#ff5a4e', p: [[8, 54], [22, 22], [50, 8], [78, 22], [92, 54], [62, 56], [66, 92], [34, 92], [38, 56]] },
  { w: 'củ |cà rốt', c: '#ff8a2e', p: [[24, 30], [50, 22], [76, 30], [72, 54], [62, 76], [50, 95], [38, 76], [28, 54]] },
  { w: 'quả |lê', c: '#9ccc3c', p: [[50, 8], [63, 22], [66, 42], [84, 66], [74, 90], [50, 95], [26, 90], [16, 66], [34, 42], [37, 22]] },
];
async function dotsGame(ctx) {
  const list = shuffle(DOTS).sort((a, b) => ctx.lv === 1 ? a.p.length - b.p.length : 0).slice(0, ctx.lv === 1 ? 5 : 8), set = shuffle(list).slice(0, ctx.n);
  for (const d of set) {
    const off = ctx.lv === 3 ? 10 : 0, P = d.p;
    ctx.area.innerHTML = `<div class="dots"><svg viewBox="-4 -4 108 108"><path class="fill" d="M${P.join('L')}Z" fill="${d.c}"/><path class="ln" d="" fill="none" stroke="${d.c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>${P.map((p, i) => `<button class="dt" data-i="${i}" style="left:${(p[0] + 4) / 1.08}%;top:${(p[1] + 4) / 1.08}%">${i + 1 + off}</button>`).join('')}${pic(WORD_IMG[d.w], 'show')}</div>`;
    let at = 0, miss = 0; const D = $$('.dt', ctx.area), ln = $('.ln', ctx.area); D[0].classList.add('next'); ctx.ask(GAMES.find(g => g.id === 'dots').say);
    await ctx.guard(new Promise(done => {
      const hit = b => { const i = +b.dataset.i; if (i < at) return; if (i === at) { b.classList.remove('next'); b.classList.add('ok'); at++; ln.setAttribute('d', 'M' + P.slice(0, at).join('L')); sfx.step(at); say(numWord(at + off)); if (at === P.length) { ln.setAttribute('d', `M${P.join('L')}Z`); setTimeout(done, 500); } else if (ctx.lv === 1 || at < 2) D[at].classList.add('next'); return 1; } };
      const root = $('.dots', ctx.area);
      root.addEventListener('pointerdown', e => { const b = e.target.closest('.dt'); if (b && !hit(b) && +b.dataset.i > at) { miss++; b.classList.add('no'); sfx.bad(); setTimeout(() => b.classList.remove('no'), 600); D[at].classList.add('next'); } });
      root.addEventListener('pointermove', e => { if (!e.buttons) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.dt'); if (b && +b.dataset.i === at) hit(b); });
      root.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const b = e.target.closest('.dt'); b && hit(b); } });
    }));
    $('.dots', ctx.area).classList.add('done'); ctx.pip(miss < 2); await ctx.cheer(clean(d.w)); await ctx.guard(wait(500));
  }
}

/* ---------- Tập viết ---------- */
function traceBox(area, ch, ci = 0) {
  const b = box(ch), pad = 46, col = toy(ci), P = STROKES[ch], NSp = 'http://www.w3.org/2000/svg';
  const vb = [b.x - pad, Math.min(b.y, 30) - pad, b.w + pad * 2, Math.max(b.y + b.h, 198) - Math.min(b.y, 30) + pad * 2];
  area.innerHTML = `<div class="tracew"><svg class="trace" viewBox="${vb.join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Tô chữ ${ch}">
  <g class="rule"><path d="M${vb[0] + 12} 198H${vb[0] + vb[2] - 12}"/><path d="M${vb[0] + 12} ${/[a-zăâđêôơư]/.test(ch) ? 102 : 30}H${vb[0] + vb[2] - 12}" stroke-dasharray="7 9"/></g>
  <g stroke="#cfe3ee" stroke-width="46">${P.map(d => `<path d="${d}"/>`).join('')}</g><g stroke="#fff" stroke-width="38">${P.map(d => `<path d="${d}"/>`).join('')}</g>
  <g class="mid" stroke="#9fc3d6" stroke-width="3.5" stroke-dasharray="1 10">${P.map(d => `<path d="${d}"/>`).join('')}</g><g class="ink" stroke="${col}" stroke-width="34">${P.map(d => `<path d="${d}"/>`).join('')}</g><g class="tips"></g><g class="ghost" opacity="0"><circle r="15" fill="#ffb02e" opacity=".5"/><circle r="8" fill="#ffb02e"/></g></svg></div>`;
  const svg = $('.trace', area), ink = $$('.ink path', svg), tips = $('.tips', svg), ghost = $('.ghost', svg), my = alive; let si = 0, pts, at, len, down = false, idle = Date.now();
  ink.forEach(p => { const l = p.getTotalLength(); p.style.strokeDasharray = `${l} ${l + 60}`; p.style.strokeDashoffset = l; p.style.visibility = 'hidden'; });
  return new Promise(done => {
    const start = () => {
      const p = ink[si]; len = p.getTotalLength(); const n = Math.max(1, Math.round(len / 5)); pts = [...Array(n + 1)].map((_, i) => { const q = p.getPointAtLength(len * i / n); return [q.x, q.y]; }); at = 0;
      let h = ''; for (let d = 30; d < len - 14; d += 44) { const a = p.getPointAtLength(d), c = p.getPointAtLength(d + 2), an = Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI; h += `<path d="M-5-7L5 0-5 7" transform="translate(${a.x} ${a.y}) rotate(${an})" stroke="#1c94e0" stroke-width="4.500"/>`; }
      tips.innerHTML = h.replace(/4\.500/g, '4.5') + `<circle class="st" cx="${pts[0][0]}" cy="${pts[0][1]}" r="15" fill="#2fae4e" stroke="#fff" stroke-width="4"/><text x="${pts[0][0]}" y="${pts[0][1] + 6.5}" text-anchor="middle" font-size="19" font-weight="800" fill="#fff" stroke="none">${si + 1}</text>`; idle = Date.now();
    };
    const at_ = e => { const m = svg.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
    const move = e => {
      if (!down || si >= P.length) return; idle = Date.now(); const [x, y] = at_(e); let best = -1;
      for (let i = at; i <= Math.min(at + 9, pts.length - 1); i++) if (Math.hypot(pts[i][0] - x, pts[i][1] - y) < 30) best = i;
      if (best < 0 || (best === at && len > 5)) return;
      at = best; const p = ink[si]; p.style.visibility = 'visible'; p.style.strokeDashoffset = len * (1 - at / (pts.length - 1));
      if (at >= pts.length - 3) { p.style.strokeDashoffset = 0; sfx.step(si * 4 + 3); down = len < 5 ? false : down; tips.innerHTML = ''; if (++si < P.length) start(); else { svg.classList.add('fin'); clearInterval(tm); setTimeout(done, 550); } }
    };
    svg.addEventListener('pointerdown', e => { e.preventDefault(); down = true; svg.setPointerCapture?.(e.pointerId); move(e); });
    svg.addEventListener('pointermove', e => { for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) move(x); });
    ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => down = false));
    /* Bé ngừng tay vài giây: chấm vàng chạy mẫu dọc theo nét. */
    let g = 0; const tm = setInterval(() => {
      if (my !== alive) return clearInterval(tm);
      if (down || Date.now() - idle < 2200) { ghost.setAttribute('opacity', 0); g = at || 0; return; }
      g = g >= pts.length - 1 ? at : g + 1; ghost.setAttribute('opacity', 1); ghost.setAttribute('transform', `translate(${pts[g][0]} ${pts[g][1]})`);
    }, 34);
    start();
  });
}
async function traceGame(ctx) {
  let last; const pool = [...letterPool(ctx.lv), ...numberPool(1), 6, 7, 8, 9];
  for (let r = 0; r < ctx.n; r++) {
    const t = weighted(pool, last), isL = typeof t === 'string', ch = isL && ctx.lv === 3 && r % 2 ? t.toUpperCase() : String(t); last = t;
    ctx.ask(isL ? thisL(L[t], S.read) : thisN(t), SAY.traceIt); await ctx.guard(traceBox(ctx.area, ch, isL ? LETTERS.findIndex(l => l.c === t) : t));
    ctx.pip(true); await ctx.cheer(isL ? letterSay(L[t], S.read) : numWord(t));
  }
}

const PLAY = {
  balloon: { n: 6, bg: 'sky', run: c => movers(c, 'balloon') }, fish: { n: 6, bg: 'sea', run: c => movers(c, 'fish') },
  missing: { n: 6, bg: 'meadow', run: missingGame }, pairs: { n: 2, bg: 'sky', run: pairsGame }, build: { n: 5, bg: 'meadow', run: buildGame }, tone: { n: 5, bg: 'sky', run: toneGame },
  memory: { n: 2, bg: 'meadow', run: memoryGame }, count: { n: 5, bg: 'meadow', run: countGame }, feed: { n: 4, bg: 'meadow', run: feedGame }, train: { n: 5, bg: 'meadow', run: trainGame },
  compare: { n: 6, bg: 'meadow', run: compareGame }, math: { n: 5, bg: 'sky', run: mathGame }, dots: { n: 3, bg: 'sky', run: dotsGame }, trace: { n: 4, bg: 'sky', run: traceGame },
};
