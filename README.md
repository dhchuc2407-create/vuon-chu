# Vườn chữ và số

Web app dạy bé 3 đến 6 tuổi học 29 chữ cái, dấu thanh và số. HTML, CSS và JavaScript thuần, không cần cài gì.

Mã nguồn nằm trong `src/`. Các file ở thư mục gốc là bản chạy cho GitHub Pages, tạo bằng `build.js`, không sửa trực tiếp.

- `js/data.js`: nội dung học (từ, hình, lộ trình, lời dẫn). Sửa từ hay thêm câu ở đây.
- `js/strokes.js`: nét viết từng chữ. `js/art.js`: cảnh nền, bạn gà Chíp. `js/core.js`: lưu tiến độ, âm thanh, chọn câu hỏi.
- `js/app.js`: các màn hình. `js/games.js`: 14 trò chơi.
- `voice.json`: giọng đọc, mỗi câu một đoạn MP3 (base64), khoá là chính câu đó. Thêm câu mới trong `data.js` thì phải thu thêm đoạn cùng tên.
- `node build.js <thư mục ra>`: tạo bản một file và bản đưa lên web.

Chạy thử: `python3 -m http.server` trong `src/` rồi mở `http://localhost:8000`.

Nguồn: hình Fluent Emoji 3D của Microsoft (MIT, lấy qua gói `@lobehub/fluent-emoji-3d`), phông Baloo 2 (OFL), giọng đọc tạo bằng Supertonic 3 qua sherpa-onnx (giọng số 2).

Cập nhật trang: `node src/build.js /tmp/ra`, rồi chép mọi thứ trong `/tmp/ra/web/` vào thư mục gốc.
