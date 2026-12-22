/* Nội dung học. Mọi câu app đọc lên đều nằm trong file này (xem allSpeech ở cuối),
   và mỗi câu có một đoạn ghi âm cùng tên trong voice.json. */

/* c: chữ, am: cách đọc theo âm (bờ), ten: cách đọc theo tên (bê),
   w: [lời đọc, mã hình]. Dấu | đứng trước từ chính. */
const LETTERS = [
  { c: 'a', am: 'a', ten: 'a', w: [['cái |áo', '1f455'], ['con |cá', '1f41f'], ['cái |ba lô', '1f392']] },
  { c: 'ă', am: 'á', ten: 'á', w: [['mặt |trăng', '1f315'], ['con |rắn', '1f40d'], ['cái |khăn', '1f9e3']] },
  { c: 'â', am: 'ớ', ten: 'ớ', w: [['cái |ấm', '1fad6'], ['cây |nấm', '1f344'], ['cái |cây', '1f333']] },
  { c: 'b', am: 'bờ', ten: 'bê', w: [['quả |bóng', '26bd'], ['con |bò', '1f404'], ['con |bướm', '1f98b']] },
  { c: 'c', am: 'cờ', ten: 'xê', w: [['con |cua', '1f980'], ['quả |cam', '1f34a'], ['củ |cà rốt', '1f955']] },
  { c: 'd', am: 'dờ', ten: 'dê', w: [['con |dê', '1f410'], ['quả |dưa hấu', '1f349'], ['quả |dâu', '1f353']] },
  { c: 'đ', am: 'đờ', ten: 'đê', w: [['cái |đồng hồ', '23f0'], ['cái |đèn lồng', '1f3ee'], ['cây |đàn', '1f3b8']] },
  { c: 'e', am: 'e', ten: 'e', w: [['que |kem', '1f366'], ['hoa |sen', '1fab7'], ['|em bé', '1f476']] },
  { c: 'ê', am: 'ê', ten: 'ê', w: [['con |ếch', '1f438'], ['quả |lê', '1f350'], ['cái |ghế', '1fa91']] },
  { c: 'g', am: 'gờ', ten: 'giê', w: [['con |gà', '1f413'], ['con |gấu', '1f43b'], ['đôi |găng tay', '1f9e4']] },
  { c: 'h', am: 'hờ', ten: 'hát', w: [['bông |hoa', '1f33a'], ['con |hổ', '1f405'], ['con |hươu', '1f98c']] },
  { c: 'i', am: 'i', ten: 'i', w: [['con |vịt', '1f986'], ['con |khỉ', '1f412'], ['con |chim', '1f426']] },
  { c: 'k', am: 'ca', ten: 'ca', w: [['cái |kéo', '2702-fe0f'], ['viên |kẹo', '1f36c'], ['cái |kính', '1f453']] },
  { c: 'l', am: 'lờ', ten: 'e lờ', w: [['chiếc |lá', '1f341'], ['con |lợn', '1f416'], ['con |lạc đà', '1f42a']] },
  { c: 'm', am: 'mờ', ten: 'em mờ', w: [['con |mèo', '1f408'], ['cái |mũ', '1f452'], ['đám |mây', '2601-fe0f']] },
  { c: 'n', am: 'nờ', ten: 'en nờ', w: [['chùm |nho', '1f347'], ['ngọn |nến', '1f56f-fe0f'], ['cái |nơ', '1f380']] },
  { c: 'o', am: 'o', ten: 'o', w: [['con |ong', '1f41d'], ['con |thỏ', '1f407'], ['con |sò', '1f9aa']] },
  { c: 'ô', am: 'ô', ten: 'ô', w: [['cái |ô', '2602-fe0f'], ['xe |ô tô', '1f697'], ['con |ốc', '1f40c']] },
  { c: 'ơ', am: 'ơ', ten: 'ơ', w: [['quả |ớt', '1f336-fe0f'], ['quả |bơ', '1f951'], ['lá |cờ', '1f1fb-1f1f3']] },
  { c: 'p', am: 'pờ', ten: 'pê', w: [['cục |pin', '1f50b'], ['đàn |pi a nô', '1f3b9'], ['con |búp bê', '1fa86']] },
  { c: 'q', am: 'quờ', ten: 'quy', w: [['hộp |quà', '1f381'], ['cái |quần', '1f456'], ['cái |quạt', '1faad']] },
  { c: 'r', am: 'rờ', ten: 'e rờ', w: [['con |rùa', '1f422'], ['con |rồng', '1f409'], ['bạn |rô bốt', '1f916']] },
  { c: 's', am: 'sờ', ten: 'ét sì', w: [['ngôi |sao', '2b50'], ['con |sư tử', '1f981'], ['quyển |sách', '1f4d5']] },
  { c: 't', am: 'tờ', ten: 'tê', w: [['quả |táo', '1f34e'], ['con |tôm', '1f990'], ['cái |tên lửa', '1f680']] },
  { c: 'u', am: 'u', ten: 'u', w: [['con |cú', '1f989'], ['con |chuột', '1f401'], ['quả |chuối', '1f34c']] },
  { c: 'ư', am: 'ư', ten: 'ư', w: [['con |ngựa', '1f40e'], ['quả |dứa', '1f34d'], ['cốc |sữa', '1f95b']] },
  { c: 'v', am: 'vờ', ten: 'vê', w: [['con |voi', '1f418'], ['chiếc |váy', '1f457'], ['cái |vương miện', '1f451']] },
  { c: 'x', am: 'xờ', ten: 'ích xì', w: [['cái |xe đạp', '1f6b2'], ['quả |xoài', '1f96d'], ['cục |xương', '1f9b4']] },
  { c: 'y', am: 'i dài', ten: 'i dài', w: [['cái |máy bay', '2708-fe0f'], ['bàn |tay', '270b'], ['cô |y tá', '1f469-200d-2695-fe0f']] },
];
const L = Object.fromEntries(LETTERS.map(l => [l.c, l]));

/* Những chữ nghe hoặc nhìn dễ lẫn: chỉ đặt cạnh nhau ở mức khó. */
const CONFUSE = { a: 'ăâ', ă: 'aâ', â: 'aăơ', b: 'dđ', d: 'bđr', đ: 'bd', e: 'ê', ê: 'e', i: 'yl', l: 'i', y: 'i', m: 'n', n: 'mh', h: 'n', o: 'ôơ', ô: 'oơ', ơ: 'oôâ', p: 'q', q: 'p', r: 'd', s: 'x', x: 's', u: 'ư', ư: 'u', c: 'k', k: 'c', g: '', t: '', v: '' };

const ONES = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
function numWord(n) {
  if (n < 10) return ONES[n];
  if (n === 100) return 'một trăm';
  const t = Math.floor(n / 10), o = n % 10;
  const tens = t === 1 ? 'mười' : ONES[t] + ' mươi';
  if (!o) return tens;
  return tens + ' ' + (o === 1 && t > 1 ? 'mốt' : o === 5 ? 'lăm' : ONES[o]);
}
/* Vật để đếm cho từng số. */
const COUNT = [
  ['không có quả táo nào', '1f34e'], ['một con voi', '1f418'], ['hai con mèo', '1f408'], ['ba con bướm', '1f98b'],
  ['bốn quả cam', '1f34a'], ['năm ngôi sao', '2b50'], ['sáu con cá', '1f41f'], ['bảy bông hoa', '1f33a'],
  ['tám con ong', '1f41d'], ['chín quả dâu', '1f353'], ['mười quả bóng bay', '1f388'],
];
const countPhrase = n => n <= 10 ? COUNT[n][0] : n === 20 ? 'mười và mười là hai mươi' : `mười và ${ONES[n - 10]} là ${numWord(n)}`;

const TONES = [
  { n: 'không dấu', m: '', ex: ['con |voi', '1f418'] },
  { n: 'dấu sắc', m: '\u0301', ex: ['con |cá', '1f41f'] },
  { n: 'dấu huyền', m: '\u0300', ex: ['con |bò', '1f404'] },
  { n: 'dấu hỏi', m: '\u0309', ex: ['con |thỏ', '1f407'] },
  { n: 'dấu ngã', m: '\u0303', ex: ['cái |mũ', '1f452'] },
  { n: 'dấu nặng', m: '\u0323', ex: ['con |vịt', '1f986'] },
];
/* Từ một tiếng dùng cho trò Đặt dấu và Ghép từ. */
const TONE_WORDS = ['con |cá', 'con |bò', 'con |gà', 'con |thỏ', 'cái |mũ', 'con |vịt', 'chiếc |lá', 'con |hổ', 'con |khỉ', 'viên |kẹo', 'con |mèo', 'quả |táo', 'con |cú', 'con |ếch', 'cốc |sữa', 'cái |kéo', 'con |sò', 'con |ngựa', 'cái |áo'];
const BUILD_WORDS = [
  ['con |cá', 'con |bò', 'con |gà', 'con |dê', 'con |cú', 'chiếc |lá', 'quả |lê', 'quả |bơ', 'cái |mũ', 'con |hổ', 'cái |nơ', 'con |sò', 'lá |cờ'],
  ['con |voi', 'que |kem', 'hoa |sen', 'ngôi |sao', 'bông |hoa', 'quả |táo', 'con |mèo', 'con |vịt', 'con |khỉ', 'con |cua', 'quả |cam', 'con |gấu', 'con |thỏ', 'chùm |nho', 'con |rùa', 'con |tôm', 'cục |pin'],
  ['quả |bóng', 'con |bướm', 'con |ngựa', 'con |chim', 'quả |xoài', 'con |hươu', 'con |rồng', 'mặt |trăng', 'quả |chuối', 'quyển |sách', 'cái |kính', 'con |chuột'],
];

/* Lộ trình: các nhóm chữ theo thứ tự quen dùng ở lớp mẫu giáo lớn, xen các nhóm số. */
const PATH = [
  { k: 'c', i: ['o', 'ô', 'ơ'] }, { k: 'n', i: [1, 2, 3] },
  { k: 'c', i: ['a', 'ă', 'â'] }, { k: 'c', i: ['e', 'ê'] }, { k: 'n', i: [4, 5] },
  { k: 'c', i: ['u', 'ư'] }, { k: 'c', i: ['i', 't', 'c'] }, { k: 'n', i: [6, 7] },
  { k: 'c', i: ['b', 'd', 'đ'] }, { k: 'c', i: ['l', 'm', 'n'] }, { k: 'n', i: [8, 9, 10] },
  { k: 'c', i: ['h', 'k'] }, { k: 'c', i: ['p', 'q'] }, { k: 'n', i: [0, 11, 12] },
  { k: 'c', i: ['g', 'y'] }, { k: 'c', i: ['s', 'x'] }, { k: 'n', i: [13, 14, 15] },
  { k: 'c', i: ['v', 'r'] }, { k: 'n', i: [16, 17, 18] }, { k: 'n', i: [19, 20] },
];

const GAMES = [
  { id: 'balloon', k: 'c', t: 'Bắt bóng bay', img: '1f388', col: '#ff6b5e', say: 'Bé nghe thật kỹ, rồi chạm vào quả bóng có chữ đúng nhé!' },
  { id: 'missing', k: 'c', t: 'Chữ trốn đâu', img: '1f9e9', col: '#ff9f2e', say: 'Có một chữ trốn mất rồi. Bé tìm giúp Chíp nhé!' },
  { id: 'pairs', k: 'c', t: 'Nối cặp', img: '1f380', col: '#e8559a', say: 'Bé nối hai bạn giống nhau lại nhé!' },
  { id: 'build', k: 'c', t: 'Ghép từ', img: '1f9f1', col: '#2f9be0', say: 'Bé xếp các chữ lại thành từ nhé!' },
  { id: 'tone', k: 'c', t: 'Đặt dấu', img: '1fa84', col: '#19a89a', say: 'Từ này thiếu dấu rồi. Bé chọn dấu đúng nhé!' },
  { id: 'memory', k: 'b', t: 'Lật thẻ', img: '1f50d', col: '#3fae49', say: 'Bé lật thẻ và tìm hai thẻ giống nhau nhé!' },
  { id: 'count', k: 'n', t: 'Đếm cùng Chíp', img: '1f425', col: '#f2b705', say: 'Bé chạm vào từng bạn để đếm, rồi chọn số đúng nhé!' },
  { id: 'feed', k: 'n', t: 'Cho gấu ăn', img: '1f43b', col: '#c9773a', say: 'Bạn gấu đói bụng rồi. Bé cho gấu ăn nhé!' },
  { id: 'fish', k: 'n', t: 'Câu cá', img: '1f3a3', col: '#1f8fd1', say: 'Bé nghe thật kỹ, rồi bắt con cá có số đúng nhé!' },
  { id: 'train', k: 'n', t: 'Đoàn tàu số', img: '1f682', col: '#e2574c', say: 'Toa tàu nào còn thiếu số? Bé tìm giúp nhé!' },
  { id: 'compare', k: 'n', t: 'Nhiều hay ít', img: '1f40a', col: '#3fae49', say: 'Bé nhìn hai bên thật kỹ nhé!' },
  { id: 'math', k: 'n', t: 'Cộng và trừ', img: '1f9ee', col: '#8a5a3c', say: 'Mình cùng làm toán nhé!' },
  { id: 'dots', k: 'n', t: 'Nối điểm', img: '1f58d-fe0f', col: '#ff8a3d', say: 'Bé chạm các số theo thứ tự để xem hình gì hiện ra nhé!' },
  { id: 'trace', k: 'b', t: 'Tập viết', img: '270f-fe0f', col: '#ff6b5e', say: 'Bé đặt tay vào chấm tròn, rồi tô theo mũi tên nhé!' },
];

const SAY = {
  praise: ['Giỏi quá!', 'Đúng rồi!', 'Bé giỏi lắm!', 'Tuyệt vời!', 'Chính xác!', 'Hoan hô bé!'],
  retry: ['Gần đúng rồi, bé thử lại nhé!', 'Chưa đúng, bé chọn lại nào!', 'Không sao, mình thử lại nhé!'],
  done: ['Hoan hô! Bé đã hoàn thành rồi!', 'Bé làm tốt lắm! Chíp tặng bé một hình dán nhé!'],
  hello: 'Chào bé! Mình là Chíp. Hôm nay mình cùng học nhé!',
  lesson: 'Mình cùng học bài mới nào!',
  letters: 'Bé muốn học chữ nào?', numbers: 'Bé muốn học số nào?', games: 'Bé thích chơi trò gì?',
  garden: 'Đây là khu vườn của bé. Bé kéo hình dán vào vườn nhé!',
  hundred: 'Bé chạm vào một số để nghe đọc nhé!', tones: 'Đây là các dấu thanh. Bé chạm để nghe nhé!',
  howMany: 'Có tất cả bao nhiêu nhỉ?', more: 'Bên nào nhiều hơn?', less: 'Bên nào ít hơn?',
  missLetter: 'Chữ nào còn thiếu?', missNum: 'Số nào còn thiếu?', whichTone: 'Từ này có dấu gì?',
  traceIt: 'Bé tô theo mũi tên nhé!', full: 'Gấu no rồi. Cảm ơn bé!', tooMany: 'Nhiều quá rồi, bé bớt đi nhé!',
  rest: 'Bé học lâu rồi. Mình nghỉ mắt một chút nhé!',
};
const letterSay = (l, mode) => mode === 'ten' ? l.ten : l.am;
const findL = (l, mode) => `Bé tìm chữ ${letterSay(l, mode)}.`;
const thisL = (l, mode) => `Đây là chữ ${letterSay(l, mode)}.`;
const findN = n => `Bé tìm số ${numWord(n)}.`;
const thisN = n => `Đây là số ${numWord(n)}.`;
const feedSay = n => `Cho gấu ăn ${numWord(n)} quả táo nhé!`;
const mathSay = (a, op, b) => `${numWord(a)} ${op === '+' ? 'cộng' : 'trừ'} ${numWord(b)} bằng mấy?`;
const clean = w => w.replace('|', '');

function allSpeech() {
  const s = new Set();
  for (const l of LETTERS) {
    for (const m of ['am', 'ten']) [letterSay(l, m), findL(l, m), thisL(l, m)].forEach(x => s.add(x));
    l.w.forEach(w => s.add(clean(w[0])));
  }
  for (let n = 0; n <= 100; n++) s.add(numWord(n));
  for (let n = 0; n <= 20; n++) [findN(n), thisN(n), countPhrase(n)].forEach(x => s.add(x));
  for (let n = 1; n <= 10; n++) s.add(feedSay(n));
  for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) {
    if (a + b <= 10) s.add(mathSay(a, '+', b));
    if (a > b) s.add(mathSay(a, '-', b));
  }
  TONES.forEach(t => s.add(t.n));
  GAMES.forEach(g => s.add(g.say));
  Object.values(SAY).flat().forEach(x => s.add(x));
  return [...s];
}
if (typeof module !== 'undefined') module.exports = { allSpeech, LETTERS, COUNT, TONES, GAMES, TONE_WORDS, BUILD_WORDS };
