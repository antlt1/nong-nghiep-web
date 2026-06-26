# Nhật Ký Dự Án & Bàn Giao

## Trạng thái hiện tại (Current Status)
- [x] Khởi tạo dự án Web Vite (React + TS)
- [x] Thiết lập bộ file docs (.md)
- [x] Cài đặt thư viện core (firebase, react-router-dom, zustand)
- [x] Cài đặt Tailwind CSS v4
- [x] Tạo cấu trúc thư mục src mới
- [x] Dựng Layout (Sidebar PC / Bottom Nav Mobile) + Router
- [ ] Setup Firebase config (chờ thông tin từ dev)
- [ ] Kết nối API và hoàn thiện các trang

## Lịch sử Code
| Phiên bản | Module | Chi tiết đã làm | Tên file đã sửa/tạo |
| :--- | :--- | :--- | :--- |
| v0.1 | Docs | Tạo docs, cấu trúc thư mục, chuẩn bị CMD setup | docs/*.md |
| v0.1 | Config | Cài Tailwind, cấu hình Vite, index.css | vite.config.ts, src/index.css |
| v0.1 | Layout | Dựng MainLayout responsive (Sidebar PC / BottomNav Mobile) | src/layouts/*.tsx |
| v0.1 | Router | Cấu hình React Router với layout lồng nhau | src/App.tsx |
| v0.1 | Pages | Tạo placeholder các trang chính | src/pages/*.tsx |
| v0.1 | Services | Tạo template firebase.ts | src/services/firebase.ts |
| v0.1 | Store, Types, Utils | Template cho state, types, utils | src/store/, src/types/, src/utils/ |

## Vấn đề đang kẹt (Bugs / Blockers)
- Chưa có.

## Việc AI TIẾP THEO cần làm (Next Actions)
1. Nhận thông tin Firebase config từ dev để điền vào `src/services/firebase.ts`
2. Xây dựng Auth (Login/Register) với Firebase Authentication
3. Xây dựng các trang chi tiết: Dashboard với biểu đồ, Inventory với bảng dữ liệu, POS bán hàng
