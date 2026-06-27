# Danh sách Chức Năng (Features) - Phiên bản Web Responsive

## 1. Yêu cầu Giao diện (UI/UX)
- **PC Web:** Sử dụng Layout có Sidebar (thanh bên) để dễ thao tác quản lý kho, màn hình rộng cho bảng dữ liệu.
- **Mobile Web:** Sử dụng Layout thu gọn, Menu Hamburger hoặc Bottom Tab, ưu tiên các nút bấm to dễ thao tác ngoài kho.

## 2. Các Module Chính
- **Dashboard:** Biểu đồ doanh thu, số lượng tồn kho.
- **Quản lý Kho (Inventory):** Bảng danh sách hàng hóa (nhập, xuất, tồn), phân loại (bao, chai, gói, can, phi).
- **POS (Bán hàng):** Màn hình bán hàng nhanh (chọn khách hàng, chọn sản phẩm, tính tiền, in hoá đơn).
- **Sản phẩm:** Hỗ trợ xem nhiều ảnh (tối đa 3 ảnh load từ Firebase Storage).

## 3. Module Trợ Lý Tư Vấn & Phối Thuốc
- **Hiển thị cách dùng:** Phân loại rõ ràng cách dùng (Phun lá / Tưới gốc) bằng icon/màu sắc trực quan.
- **Giả lập phối thuốc:** Cho phép chọn từ 2 sản phẩm trở lên để hệ thống tự động check xem có trùng gốc thuốc hoặc có nằm trong danh mục kị nhau không. Cảnh báo ngay cho người bán trước khi tư vấn cho khách.
