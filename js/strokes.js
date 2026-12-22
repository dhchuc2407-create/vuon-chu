/* Khung nét của từng chữ, theo đúng thứ tự viết. Vừa dùng để vẽ chữ to, vừa dùng cho phần Tập viết. */
const O = 'M60 102 A48 48 0 1 0 60 198 A48 48 0 1 0 60 102';
const OR = 'M108 150 A48 48 0 1 0 12 150 A48 48 0 1 0 108 150';
const BOWL = 'M16 150 A48 48 0 1 1 112 150 A48 48 0 1 1 16 150';
const HAT = 'M34 58 L60 34 L86 58', BREVE = 'M34 34 C40 62 80 62 86 34';
const OU = 'M84 30 A70 84 0 1 0 84 198 A70 84 0 1 0 84 30';
const AU = ['M74 30 L10 198', 'M74 30 L138 198', 'M34 138 H114'];
const PU = 'M18 30 H64 C124 30 124 120 64 120 H18';
const hatAt = (x, y) => `M${x - 28} ${y} L${x} ${y - 24} L${x + 28} ${y}`;
const EL = 'M14 150 H108 A48 48 0 1 0 94 184';
const EU = ['M18 30 V198', 'M18 30 H104', 'M18 112 H92', 'M18 198 H104'];
const CU = 'M132 53 A70 84 0 1 0 132 175';
const DU = ['M20 30 V198', 'M20 30 H50 C152 30 152 198 50 198 H20'];
const UL = ['M14 102 V152 C14 212 98 212 98 152 V102', 'M98 102 V198'];
const UU = 'M18 30 V134 C18 220 126 220 126 134 V30';
const STROKES = {
  a: [OR, 'M108 102 V198'], ă: [OR, 'M108 102 V198', BREVE], â: [OR, 'M108 102 V198', HAT],
  b: ['M16 20 V198', BOWL], c: ['M98 118 A48 48 0 1 0 98 182'],
  d: [OR, 'M108 20 V198'], đ: [OR, 'M108 20 V198', 'M76 52 H136'],
  e: [EL], ê: [EL, HAT],
  g: [OR, 'M108 102 V218 C108 280 34 284 16 246'],
  h: ['M16 20 V198', 'M16 146 C16 86 100 86 100 146 V198'],
  i: ['M20 102 V198', 'M20 58 V59'], k: ['M16 20 V198', 'M88 102 L16 160', 'M44 138 L94 198'], l: ['M20 20 V198'],
  m: ['M16 102 V198', 'M16 142 C16 88 84 88 84 142 V198', 'M84 142 C84 88 152 88 152 142 V198'],
  n: ['M16 102 V198', 'M16 146 C16 86 100 86 100 146 V198'],
  o: [O], ô: [O, HAT], ơ: [O, 'M96 114 C120 112 130 94 120 74'],
  p: ['M16 102 V276', BOWL], q: [OR, 'M108 102 V276'],
  r: ['M16 102 V198', 'M16 146 C18 110 46 94 74 104'],
  s: ['M86 118 C74 94 20 94 22 124 C24 152 90 146 90 174 C90 206 26 206 14 180'],
  t: ['M40 44 V168 C40 196 62 204 82 192', 'M10 102 H76'],
  u: UL, ư: [...UL, 'M98 112 C122 112 132 94 122 74'],
  v: ['M10 102 L54 198 L98 102'], x: ['M14 102 L90 198', 'M90 102 L14 198'],
  y: ['M12 102 L56 196', 'M100 102 L24 268'],
  A: AU, Ă: [...AU, 'M46 -38 C52 -8 96 -8 102 -38'], Â: [...AU, hatAt(74, 2)],
  B: ['M18 30 V198', 'M18 30 H62 C112 30 112 108 62 108 H18', 'M18 108 H66 C128 108 128 198 66 198 H18'],
  C: [CU], D: DU, Đ: [...DU, 'M-10 114 H58'],
  E: EU, Ê: [...EU, hatAt(61, -14)], G: [CU, 'M90 122 H132 V198'],
  H: ['M18 30 V198', 'M126 30 V198', 'M18 112 H126'], I: ['M20 30 V198'],
  K: ['M18 30 V198', 'M116 30 L18 126', 'M54 94 L120 198'], L: ['M18 30 V198 H100'],
  M: ['M18 30 V198', 'M18 30 L84 150 L150 30 V198'], N: ['M18 30 V198', 'M18 30 L126 198', 'M126 30 V198'],
  O: [OU], Ô: [OU, hatAt(84, -14)], Ơ: [OU, 'M136 68 C162 66 174 44 162 20'],
  P: ['M18 30 V198', PU], Q: [OU, 'M100 152 L150 208'], R: ['M18 30 V198', PU, 'M62 120 L118 198'],
  S: ['M112 58 C98 18 20 22 22 70 C24 120 122 104 122 154 C122 210 32 212 14 164'],
  T: ['M12 30 H128', 'M70 30 V198'], U: [UU], Ư: [UU, 'M126 60 C154 60 166 40 154 14'],
  V: ['M12 30 L74 198 L136 30'], X: ['M16 30 L120 198', 'M120 30 L16 198'], Y: ['M14 30 L70 118', 'M126 30 L70 118 V198'],
  0: ['M66 30 A52 84 0 1 0 66 198 A52 84 0 1 0 66 30'], 1: ['M22 70 L66 30 V198'],
  2: ['M18 76 C18 14 114 14 114 76 C114 116 50 150 16 198 H118'],
  3: ['M20 54 C38 16 108 22 106 70 C104 106 72 110 54 110 C86 110 118 118 114 156 C110 210 32 210 14 168'],
  4: ['M82 30 L14 146 H124', 'M92 92 V198'], 5: ['M36 30 L26 106 C58 80 118 92 116 144 C114 208 36 212 14 174', 'M36 30 H106'],
  6: ['M96 32 C48 52 16 100 16 148 A50 50 0 0 0 116 148 A50 50 0 0 0 16 148'], 7: ['M14 30 H118 L52 198'],
  8: ['M104 66 C96 20 26 22 28 70 C30 112 116 108 116 152 C116 212 16 212 16 152 C16 108 102 110 104 66'],
  9: ['M112 82 A48 48 0 1 0 16 82 A48 48 0 1 0 112 82', 'M112 82 C112 140 92 182 44 198'],
};
const VB = {}; // khung bao của từng chữ, đo một lần
function box(ch) {
  if (VB[ch]) return VB[ch];
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden');
  s.innerHTML = `<path d="${STROKES[ch].join(' ')}"/>`;
  document.body.append(s);
  const b = s.firstChild.getBBox(); s.remove();
  return VB[ch] = { x: b.x, y: b.y, w: b.width, h: b.height };
}
const dark = (c, k = .7) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/* Vẽ chữ hoặc số kiểu đồ chơi. tall: giữ chung một khung cao để các chữ thẳng hàng. */
const TOY = ['#ff5a4e', '#ff9a1f', '#2fae4e', '#1c94e0', '#e6489a', '#8a5be0', '#12a594'];
const toy = i => TOY[((i % TOY.length) + TOY.length) % TOY.length];
function glyph(text, color = TOY[0], { tight = false, cls = '' } = {}) {
  let x = 0, y0 = 1e3, y1 = -1e3, parts = [];
  for (const ch of String(text)) {
    const b = box(ch);
    parts.push([STROKES[ch].join(' '), x - b.x]);
    x += b.w + 52; y0 = Math.min(y0, b.y); y1 = Math.max(y1, b.y + b.h);
  }
  x -= 52;
  if (!tight) { y0 = Math.min(y0, 30); y1 = Math.max(y1, 198); }
  const layer = (extra) => parts.map(p => `<path d="${p[0]}" transform="translate(${p[1]} 0)" ${extra}/>`).join('');
  return `<svg class="glyph ${cls}" viewBox="${-24} ${y0 - 24} ${x + 48} ${y1 - y0 + 56}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <g stroke="${dark(color)}" stroke-width="38" transform="translate(0 8)">${layer('')}</g>
  <g stroke="${color}" stroke-width="38">${layer('')}</g>
  <g stroke="#fff" stroke-opacity=".42" stroke-width="7" transform="translate(-6 -8)">${layer('')}</g></svg>`;
}
