# PRD – Website HYLUX

PRD (Product Requirements Document) mô tả **làm gì, cho ai và thế nào là xong**. Phần giao diện nằm ở [DESIGN.md](DESIGN.md).

## 1. Tổng quan
- **Thương hiệu:** Công ty TNHH Công nghệ HYLUX
- **Lĩnh vực:** phần mềm và chuyển đổi số cho doanh nghiệp
- **Khu vực hoạt động:** Quận 7, TP.HCM
- **Slogan:** Công nghệ kiến tạo tương lai
- **Mục tiêu:** giới thiệu dịch vụ và nhận đăng ký tư vấn trực tuyến

## 2. Người dùng
Chủ doanh nghiệp nhỏ và vừa, người phụ trách vận hành. Họ muốn biết HYLUX làm được gì, chi phí khoảng bao nhiêu và đăng ký tư vấn nhanh, không cần tạo tài khoản.

## 3. Các trang
| Trang | File | Nội dung |
|---|---|---|
| Trang Chủ | `index.html` | Giới thiệu, danh sách dịch vụ, cách làm việc |
| Về Chúng Tôi | `ve-chung-toi.html` | Định hướng, ý nghĩa logo, Google Map |
| Chi tiết dịch vụ | `dich-vu.html?id=...` | Mô tả, hạng mục, quy trình, chi phí |
| Đăng ký tư vấn | `dang-ky.html` | Gửi, xem, sửa, hủy yêu cầu |

## 4. Chức năng
| Mã | Chức năng | Thao tác database |
|---|---|---|
| F1 | Xem danh sách và chi tiết dịch vụ | SELECT `services` |
| F2 | Gửi yêu cầu tư vấn | INSERT `consultations` |
| F3 | Xem yêu cầu của mình | SELECT `consultations` |
| F4 | Sửa yêu cầu | UPDATE `consultations` |
| F5 | Hủy yêu cầu | DELETE `consultations` |
| F6 | Xem khu vực hoạt động | Google Map nhúng |

## 5. Yêu cầu khác
- Mỗi người chỉ xem, sửa, xóa được yêu cầu của chính mình (Row Level Security).
- Không đưa khóa bí mật của Supabase vào mã nguồn.
- Dùng được trên điện thoại từ 360px và bằng bàn phím.

## 6. Tiêu chí hoàn thành
- [x] Các trang liên kết với nhau qua menu
- [x] Dịch vụ được đọc từ Supabase
- [x] Thêm, sửa, xóa yêu cầu thành công và còn dữ liệu sau khi tải lại trang
- [ ] Mã nguồn ở GitHub chế độ Public
- [ ] Website chạy trên GitHub Pages

## 7. Ngoài phạm vi
Thanh toán, trang quản trị, gửi email tự động.
