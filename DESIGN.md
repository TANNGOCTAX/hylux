# DESIGN – Giao diện HYLUX

File này là **quy ước giao diện** để mọi trang nhìn thống nhất. Phần chức năng nằm ở [PRD.md](PRD.md).

## 1. Ý tưởng
Các ô vuông bay lên trong logo là dữ liệu. Website dùng lại chi tiết đó: giấy tờ tan thành ô vuông rồi thành màn hình số liệu.

## 2. Logo
- File gốc: `images/logo-hylux.png`. Dùng nguyên bản, đặt trên nền trắng.
- Không đổi màu, kéo méo, xoay hay thêm hiệu ứng.
- `images/favicon.png` là phần biểu tượng HL cắt từ logo.

## 3. Màu sắc
| Tên | Mã | Dùng cho |
|---|---|---|
| Vàng HYLUX | `#FFC60A` | Mảng màu lớn, nút chính |
| Cam | `#E88A00` | Điểm nhấn |
| Xám than | `#333331` | Chữ, chân trang |
| Trắng | `#FFFFFF` | Nền chính |
| Vàng nhạt | `#FFF6D6` | Nền phụ |

Chữ trên nền vàng luôn là xám than. Không dùng chữ vàng trên nền trắng vì khó đọc.

## 4. Kiểu chữ
- Tiêu đề: **Exo 2**, đậm nghiêng, cùng tinh thần với chữ trong logo
- Nội dung: **Be Vietnam Pro**, từ 16px

## 5. Thành phần
- **Menu:** giống nhau ở mọi trang, trang đang mở được gạch chân
- **Nút chính:** nền xám than hoặc vàng, cao tối thiểu 44px
- **Biểu mẫu:** nhãn nằm trên ô nhập, lỗi hiện bằng lời
- **Xóa:** luôn hỏi lại trước khi xóa

- **Hình dịch vụ:** `images/dich-vu/<mã dịch vụ>.webp`, tông trắng và vàng, cùng tỉ lệ, không chèn chữ mô tả vào hình

## 6. Màn hình nhỏ
Dưới 800px các cột xếp thành một cột. Không có cuộn ngang.
