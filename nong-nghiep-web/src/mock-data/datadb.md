# 🗄️ Cấu Trúc Chi Tiết Database (Firestore Schema)

Tài liệu này định nghĩa cấu trúc dữ liệu chính xác cho các đối tượng trong hệ thống. AI Agent khi code component hoặc định nghĩa Typescript bắt buộc phải tuân theo cấu trúc này.

## 1. Collection: `products` (Sản phẩm Phân - Thuốc)

Mỗi tài liệu sản phẩm sẽ bao gồm các thông tin chi tiết về quy cách, nồng độ và dạng hoạt chất.

### Cấu trúc dữ liệu (JSON mẫu):
```json
{
  "id": "prod_001",
  "name": "Thuốc trừ bệnh Anvil 5SC",
  "type": "chai", 
  "formulation_type": "SC",
  "concentrations": [
    {
      "name": "Hexaconazole",
      "volume_value": 50,
      "volume_unit": "g/l"
    }
  ],
  "quantity": 120,
  "description": "Thuốc trừ nấm bệnh phổ rộng, đặc trị rỉ sắt, lở cổ rễ.",
  "price": 115000,
  "images": [
    "[https://firebasestorage.googleapis.com/.../anvil1.jpg](https://firebasestorage.googleapis.com/.../anvil1.jpg)"
  ],
  "notes": "Tránh xa tầm tay trẻ em, lắc đều trước khi pha."
}
Quy định kiểu dữ liệu cho AI (TypeScript Interface):
interface Concentration {
  name: string;          // Tên hoạt chất/nồng độ (Ví dụ: Glyphosate, Hexaconazole)
  volume_value: number;  // Số dung tích / hàm lượng (Ví dụ: 480, 5)
  volume_unit: string;   // Đơn vị (Ví dụ: g/kg, w/w, g/l, ml)
}

interface Product {
  id: string;
  name: string;
  type: 'bao' | 'chai' | 'gói' | 'can' | 'phi'; // Quy cách đóng gói
  formulation_type: string;                      // Loại dạng hoạt chất (WP, EC, SC, WG, v.v.)
  concentrations: Concentration[];               // Mảng chứa nồng độ/hoạt chất (có thể có nhiều hoạt chất)
  quantity: number | null;                       // Số lượng tồn kho (có thể null nếu không quản lý số lượng)
  description: string;
  price: number;                                 // Giá bán
  images: string[];                              // Mảng chứa tối đa 3 URL ảnh từ Firebase Storage
  notes: string;                                 // Lưu ý, hướng dẫn đặc biệt
}
2. Collection: bills (Hóa đơn bán hàng)
Hệ thống hỗ trợ cả khách quen (có thông tin) và khách vãng lai (thông tin bằng null).

Cấu trúc dữ liệu (JSON mẫu):
{
  "id": "bill_20260627_001",
  "customer": {
    "name": "Nguyễn Văn A",
    "phone": "0901234567"
  }, 
  "purchase_date": "2026-06-27T01:15:00Z",
  "products": [
    {
      "product_id": "prod_001",
      "product_name": "Thuốc trừ bệnh Anvil 5SC",
      "type": "chai",
      "quantity": 2,
      "price": 115000,
      "total": 230000
    }
  ],
  "total_amount": 230000
}
Quy định kiểu dữ liệu cho AI (TypeScript Interface):
interface BillProduct {
  product_id: string;
  product_name: string;
  type: string;          // Lưu lại quy cách lúc mua (chai/bao...) để đối chiếu
  quantity: number;      // Số lượng khách mua
  price: number;         // Giá bán tại thời điểm mua
  total: number;         // bằng quantity * price
}

interface Bill {
  id: string;
  customer: {
    name: string;
    phone?: string;
  } | null;              // null đại diện cho Khách vãng lai
  purchase_date: string; // Lưu dạng ISO String để dễ lọc theo ngày/tháng
  products: BillProduct[];// Danh sách các sản phẩm mua (hỗ trợ mua nhiều món)
  total_amount: number;  // Tổng tiền của toàn bộ hóa đơn
}
---

### ❓ CÂU HỎI XÁC NHẬN TỪ AI (Tránh code lung tung phí token)

Để chốt cứng file này cho các AI sau làm việc, bạn xem xét giúp tôi 3 điểm nhỏ này nhé:

1. **Về phần `giá` của Sản phẩm:** Giá này là **Giá Bán ra** cho khách đúng không bạn? Mình có cần lưu thêm một trường `priceIn` (**Giá Nhập vào**) để sau này hệ thống tính được số tiền lãi/lợi nhuận khi xem Dashboard không?
2. **Về phần `số lượng` sản phẩm:** Bạn có ghi là `có hoặc ko cx đc`. Nếu người dùng không nhập số lượng (để trống), hệ thống sẽ hiểu là **"Sản phẩm này luôn luôn còn hàng / Không giới hạn số lượng"** hay tự động chuyển về bằng **`0`**?
3. **Về phần `nồng độ`:** Trong ngành thuốc bảo vệ thực vật, một sản phẩm có thể được phối trộn từ **nhiều hoạt chất** khác nhau (ví dụ: Thuốc trừ bệnh gồm hoạt chất A nồng độ x% + hoạt chất B nồng độ y%). Cấu trúc dạng Mảng (Array `[{...}]`) tôi thiết kế ở trên đã hỗ trợ việc thêm nhiều hoạt chất này rồi, bạn thấy đúng ý chưa?

Bạn chốt xong 3 câu hỏi này là bộ tài liệu hoàn chỉnh 100%, có thể quăng cho AI Agent tiếp theo băm code giao diện được rồi đó!