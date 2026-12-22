/* node build.js <thư mục ra>
   Tạo hai bản từ cùng mã nguồn:
   - vuon-chu-va-so.html: một file duy nhất, mở được không cần mạng.
   - web/: bản để đưa lên trang web, thêm được vào màn hình chính điện thoại và chạy khi mất mạng. */
const fs = require('fs'), path = require('path');
const here = __dirname, out = path.resolve(process.argv[2] || 'dist'), read = f => fs.readFileSync(path.join(here, f), 'utf8');
const b64 = f => fs.readFileSync(path.join(here, f)).toString('base64');
fs.mkdirSync(out, { recursive: true });

let html = read('index.html');
const css = read('css/style.css').replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`);
const imgs = Object.fromEntries(fs.readdirSync(path.join(here, 'img')).map(f => [f.replace('.webp', ''), `data:image/webp;base64,${b64('img/' + f)}`]));
const safe = s => s.replace(/<\/script/gi, '<\\/script');
let one = html.replace('<link rel="stylesheet" href="css/style.css">', () => `<style>${css}</style>`)
  .replace('<link rel="icon" href="img/1f425.webp">', () => `<link rel="icon" href="${imgs['1f425']}">`)
  .replace('<main id="app">', () => `<script>window.INLINE_IMG=${JSON.stringify(imgs)};window.INLINE_VOICE=${JSON.stringify(JSON.parse(read('voice.json')))}</script>\n<main id="app">`)
  .replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => `<script>\n${safe(read(f))}</script>`);
fs.writeFileSync(path.join(out, 'vuon-chu-va-so.html'), one);

const web = path.join(out, 'web'), files = ['index.html', 'voice.json'];
for (const d of ['css', 'js', 'img', 'fonts', 'icons']) for (const f of fs.readdirSync(path.join(here, d))) files.push(`${d}/${f}`);
for (const f of files) { fs.mkdirSync(path.dirname(path.join(web, f)), { recursive: true }); fs.copyFileSync(path.join(here, f), path.join(web, f)); }
fs.writeFileSync(path.join(web, 'index.html'), html.replace('<!--PWA-->', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icons/icon-180.png">')
  .replace('</body>', `<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});</script>\n</body>`));
fs.writeFileSync(path.join(web, 'manifest.webmanifest'), JSON.stringify({ name: 'Vườn chữ và số', short_name: 'Vườn chữ', lang: 'vi', start_url: './', scope: './', display: 'standalone', background_color: '#3fb4ea', theme_color: '#3fb4ea', icons: [192, 512].map(s => ({ src: `icons/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any maskable' })) }, null, 1));
const ver = require('crypto').createHash('md5').update(files.map(f => fs.readFileSync(path.join(here, f))).reduce((a, b) => Buffer.concat([a, b]))).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(web, 'sw.js'), `const V = 'vuon-chu-${ver}', FILES = ${JSON.stringify(['./', 'manifest.webmanifest', ...files])};
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('vuon-chu-') && x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
`);
console.log('xong', out, (fs.statSync(path.join(out, 'vuon-chu-va-so.html')).size / 1e6).toFixed(1) + ' MB', ver);

/* Bản cho claude.ai: gom hình vào một file cho gọn. */
const art = path.join(out, 'claude'); fs.mkdirSync(path.join(art, 'js'), { recursive: true });
fs.writeFileSync(path.join(art, 'js/images.js'), `/* Hình minh hoạ, tạo từ img/ bằng build.js */\nwindow.INLINE_IMG = ${JSON.stringify(imgs, null, 0)};\n`);
fs.writeFileSync(path.join(art, 'style.css'), css);
fs.writeFileSync(path.join(art, 'index.html'), html.replace('css/style.css', 'style.css').replace('<link rel="icon" href="img/1f425.webp">\n<!--PWA-->\n', '').replace('<script src="js/data.js">', '<script src="js/images.js"></script>\n<script src="js/data.js">'));
for (const f of fs.readdirSync(path.join(here, 'js'))) fs.copyFileSync(path.join(here, 'js', f), path.join(art, 'js', f));
fs.copyFileSync(path.join(here, 'voice.json'), path.join(art, 'voice.json'));
