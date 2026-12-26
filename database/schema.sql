-- HYLUX: tạo bảng, phân quyền và dữ liệu dịch vụ.
-- Cách dùng: Supabase > SQL Editor > dán toàn bộ file > Run.
-- Cần bật: Authentication > Sign In / Providers > Allow anonymous sign-ins.

create table if not exists public.services (
  slug        text primary key,
  name        text not null,
  summary     text not null,
  description text not null,
  features    jsonb not null default '[]',
  steps       jsonb not null default '[]',
  price_from  integer not null check (price_from >= 0),
  duration    text not null,
  sort_order  integer not null default 0
);

create table if not exists public.consultations (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  service_slug   text not null references public.services(slug),
  full_name      text not null check (char_length(full_name) between 2 and 80),
  phone          text not null check (phone ~ '^[0-9+ .]{8,15}$'),
  company        text not null default '' check (char_length(company) <= 120),
  preferred_date date not null,
  message        text not null default '' check (char_length(message) <= 1000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists consultations_user_idx on public.consultations(user_id);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists consultations_touch on public.consultations;
create trigger consultations_touch before update on public.consultations
  for each row execute function public.touch_updated_at();

-- Phân quyền: ai cũng đọc được dịch vụ; yêu cầu tư vấn chỉ chủ nhân thấy và sửa.
alter table public.services enable row level security;
alter table public.consultations enable row level security;
revoke all on public.services, public.consultations from anon, authenticated;
grant select on public.services to anon, authenticated;
grant select, delete on public.consultations to authenticated;
grant insert (service_slug, full_name, phone, company, preferred_date, message),
      update (service_slug, full_name, phone, company, preferred_date, message)
  on public.consultations to authenticated;

drop policy if exists "Xem dich vu" on public.services;
create policy "Xem dich vu" on public.services for select to anon, authenticated using (true);
drop policy if exists "Xem yeu cau cua minh" on public.consultations;
create policy "Xem yeu cau cua minh" on public.consultations for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Gui yeu cau" on public.consultations;
create policy "Gui yeu cau" on public.consultations for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Sua yeu cau cua minh" on public.consultations;
create policy "Sua yeu cau cua minh" on public.consultations for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "Xoa yeu cau cua minh" on public.consultations;
create policy "Xoa yeu cau cua minh" on public.consultations for delete to authenticated using ((select auth.uid()) = user_id);

-- Dữ liệu dịch vụ (chạy lại sẽ cập nhật, không tạo trùng)
insert into public.services (slug, name, summary, description, features, steps, price_from, duration, sort_order) values
('website-doanh-nghiep', 'Website doanh nghiệp', 'Website giới thiệu, nhận liên hệ và dễ tự cập nhật nội dung.', 'Phù hợp với doanh nghiệp chưa có website hoặc đang dùng website cũ, khó sửa và hiển thị kém trên điện thoại. HYLUX xây dựng từ cấu trúc nội dung đến giao diện, rồi bàn giao để đội ngũ của bạn tự quản lý.', '["Giao diện theo nhận diện thương hiệu", "Hiển thị tốt trên điện thoại", "Biểu mẫu nhận liên hệ", "Tối ưu cơ bản cho tìm kiếm", "Hướng dẫn tự cập nhật nội dung"]', '["Chốt mục tiêu và sơ đồ trang", "Duyệt giao diện mẫu", "Lập trình và nhập nội dung", "Kiểm tra, bàn giao"]', 12000000, '3–5 tuần', 1),
('phan-mem-quan-ly', 'Phần mềm quản lý', 'Quản lý khách hàng, đơn hàng, công việc theo đúng cách bạn vận hành.', 'Khi các file Excel rời rạc không còn theo kịp công việc, một phần mềm chung giúp mọi người nhìn cùng một dữ liệu. HYLUX làm theo từng phần nhỏ, bắt đầu từ khâu đang mất thời gian nhất.', '["Quản lý khách hàng và đơn hàng", "Phân quyền theo vai trò", "Theo dõi công việc và thời hạn", "Nhập dữ liệu từ Excel", "Xuất báo cáo"]', '["Khảo sát quy trình hiện tại", "Làm bản mẫu để dùng thử", "Phát triển theo từng phần", "Đào tạo và hỗ trợ vận hành"]', 35000000, '8–12 tuần', 2),
('tu-dong-hoa-quy-trinh', 'Tự động hóa quy trình', 'Để máy làm phần nhập liệu, nhắc hạn và chuyển thông tin lặp lại.', 'Những việc như chép dữ liệu giữa hai phần mềm, gửi email nhắc hạn hay tổng hợp số liệu mỗi sáng đều có thể chạy tự động. HYLUX tìm ra các bước lặp lại rồi kết nối những công cụ bạn đang dùng.', '["Kết nối các phần mềm đang dùng", "Tự động nhắc hạn, gửi thông báo", "Luồng phê duyệt trực tuyến", "Nhật ký để kiểm tra lại", "Cảnh báo khi có lỗi"]', '["Liệt kê việc lặp lại", "Chọn quy trình làm trước", "Xây dựng và chạy song song", "Chuyển hẳn và theo dõi"]', 15000000, '2–6 tuần', 3),
('so-hoa-tai-lieu', 'Số hóa tài liệu', 'Chuyển hồ sơ giấy thành kho tài liệu số, tìm trong vài giây.', 'Hồ sơ giấy tốn chỗ, dễ thất lạc và khó tra cứu. HYLUX giúp quét, đặt tên, phân loại hồ sơ và thiết lập quyền xem để đúng người tìm được đúng tài liệu.', '["Quét và nhận dạng chữ", "Phân loại theo quy tắc thống nhất", "Tìm kiếm theo nội dung", "Phân quyền xem và tải", "Sao lưu định kỳ"]', '["Kiểm kê hồ sơ", "Thống nhất cách phân loại", "Quét và kiểm tra chất lượng", "Bàn giao kho tài liệu"]', 10000000, '2–8 tuần', 4),
('tro-ly-ai', 'Trợ lý AI nội bộ', 'Hỏi đáp trên chính tài liệu, quy định và dữ liệu của công ty.', 'Nhân viên mới có thể hỏi về quy định, biểu mẫu hay cách xử lý công việc và nhận câu trả lời kèm nguồn trích dẫn. HYLUX giới hạn phạm vi dữ liệu và hướng dẫn cách kiểm tra lại câu trả lời.', '["Trả lời dựa trên tài liệu nội bộ", "Dẫn nguồn để kiểm tra", "Phân quyền theo phòng ban", "Hỗ trợ soạn thảo văn bản", "Hướng dẫn dùng AI an toàn"]', '["Chọn bộ tài liệu thử nghiệm", "Thiết lập và đo độ chính xác", "Dùng thử với một nhóm nhỏ", "Mở rộng cho toàn công ty"]', 25000000, '4–8 tuần', 5),
('bao-cao-du-lieu', 'Báo cáo dữ liệu', 'Gom số liệu về một màn hình, cập nhật tự động.', 'Thay vì chờ tổng hợp cuối tháng, người quản lý có thể xem doanh thu, chi phí và tiến độ ngay khi cần. HYLUX chuẩn hóa nguồn dữ liệu trước, rồi mới dựng báo cáo để con số đáng tin.', '["Kết nối Excel và phần mềm bán hàng", "Chuẩn hóa dữ liệu", "Bảng theo dõi theo vai trò", "Cập nhật theo lịch", "Xem trên điện thoại"]', '["Chọn chỉ số cần theo dõi", "Làm sạch và kết nối dữ liệu", "Dựng bảng theo dõi", "Đối chiếu số liệu, bàn giao"]', 18000000, '3–6 tuần', 6)
on conflict (slug) do update set name = excluded.name, summary = excluded.summary, description = excluded.description, features = excluded.features, steps = excluded.steps, price_from = excluded.price_from, duration = excluded.duration, sort_order = excluded.sort_order;
