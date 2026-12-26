# Website HYLUX

Đồ án cuối khóa: website giới thiệu và nhận đăng ký tư vấn cho **Công ty TNHH Công nghệ HYLUX**, cung cấp giải pháp phần mềm và chuyển đổi số tại Quận 7, TP.HCM.

![Logo HYLUX](images/logo-hylux.png)

**Website:** https://tanngoctax.github.io/hylux/

## Tài liệu
| File | Tác dụng |
|---|---|
| [PRD.md](PRD.md) | Yêu cầu sản phẩm: làm gì, cho ai, khi nào là xong |
| [DESIGN.md](DESIGN.md) | Quy ước giao diện: logo, màu, chữ, thành phần |
| README.md | Giới thiệu, cách chạy và cách deploy |
| [Báo cáo (PDF)](NOP_DO_AN_BuiNgocKimHuyen_AVC1_318C7N.pdf) · [Báo cáo (Word)](NOP_DO_AN_BuiNgocKimHuyen_AVC1_318C7N.docx) | Báo cáo đồ án |

## Công nghệ
HTML, CSS, JavaScript · Supabase (PostgreSQL) · Google Map nhúng · GitHub Pages

## Kết nối Supabase
1. Tạo project trên Supabase.
2. Vào **Authentication > Sign In / Providers**, bật **Allow anonymous sign-ins**.
3. Vào **SQL Editor**, dán toàn bộ `database/schema.sql` rồi bấm **Run**.
4. Điền Project URL và khóa công khai (publishable hoặc anon) vào `js/config.js`.

Khóa công khai được phép nằm trong mã nguồn vì dữ liệu đã có Row Level Security bảo vệ. Không đưa khóa `secret` hoặc `service_role` lên GitHub.

Khi chưa điền `js/config.js`, website chạy ở chế độ xem thử và chỉ lưu dữ liệu trên trình duyệt.

## Chạy trên máy
```
python -m http.server 5178
```
Mở http://localhost:5178

## Deploy
Trên GitHub: **Settings > Pages > Deploy from a branch > main / (root) > Save**.
