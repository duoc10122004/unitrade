# Unitrade — hướng dẫn chạy thử trên máy bạn

Đây là bản demo web mua bán đồ giữa sinh viên (đăng nhập email .edu, đăng tin
bán, đặt mua qua Ví Đảm Bảo, chat nội bộ). Làm theo đúng các bước dưới đây,
không cần biết code.

## Bước 1 — Cài Node.js (chỉ làm 1 lần duy nhất)

Node.js là phần mềm để chạy code JavaScript trên máy bạn.

1. Vào trang https://nodejs.org
2. Tải bản **LTS** (bản khuyến nghị, có ghi chữ "LTS")
3. Mở file vừa tải, bấm Next/Tiếp tục liên tục đến khi cài xong

Kiểm tra đã cài thành công: mở **Terminal** (Mac) hoặc **Command Prompt /
PowerShell** (Windows), gõ:

```
node -v
```

Nếu hiện ra một dòng kiểu `v20.11.0` là đã cài xong.

## Bước 2 — Cài VS Code (nếu chưa có)

Vào https://code.visualstudio.com, tải bản phù hợp hệ điều hành của bạn, cài
như phần mềm bình thường.

## Bước 3 — Giải nén và mở dự án

1. Giải nén file `campus-market-app.zip` ra một thư mục bất kỳ, ví dụ
   Desktop
2. Mở VS Code
3. Vào menu **File → Open Folder...**, chọn đúng thư mục `campus-market-app`
   vừa giải nén (chọn cả thư mục, không chọn từng file)

## Bước 4 — Mở Terminal trong VS Code và cài thư viện

1. Trong VS Code, vào menu **Terminal → New Terminal** (hoặc bấm tổ hợp
   phím `` Ctrl + ` ``)
2. Một ô dòng lệnh hiện ra ở dưới màn hình. Gõ lệnh sau rồi nhấn Enter:

```
npm install
```

Lệnh này tải các thư viện cần thiết (React, icon, v.v.). Chờ khoảng
30 giây đến vài phút tuỳ mạng, đến khi dòng lệnh nhảy ra con trỏ mới là xong.

## Bước 5 — Chạy web

Vẫn trong Terminal đó, gõ:

```
npm run dev
```

Sau vài giây bạn sẽ thấy dòng chữ kiểu:

```
  VITE ready in 400 ms

  ➜  Local:   http://localhost:5173/
```

Giữ Ctrl (Windows) hoặc Cmd (Mac) rồi bấm vào đường link `http://localhost:5173/`
— hoặc copy nó dán vào trình duyệt (Chrome, Edge...). Web sẽ hiện ra và mọi
nút đều bấm được bình thường.

## Dừng web

Quay lại Terminal, bấm `Ctrl + C` để tắt. Lần sau muốn chạy lại chỉ cần lặp
lại Bước 5 (`npm run dev`), không cần `npm install` lại nữa.

## Lưu ý

- Dữ liệu (sản phẩm đăng bán, đơn hàng, tin nhắn) được lưu ngay trên trình
  duyệt của bạn (localStorage). Xoá cache trình duyệt hoặc đổi trình duyệt
  khác sẽ mất dữ liệu demo.
- Đăng nhập demo chỉ kiểm tra đuôi email có dạng `...@...edu...`
  (ví dụ `an@truong.edu.vn`), không gửi email xác minh thật.
- Tài khoản ngân hàng trong phần "Đặt mua" là dữ liệu giả để minh hoạ giao
  diện, không phải tài khoản thật.

## Muốn sửa giao diện hay thêm tính năng?

Toàn bộ code nằm trong file `src/CampusMarket.jsx`. Bạn có thể quay lại đây
nhờ Claude sửa trực tiếp file đó rồi gửi lại cho bạn.
