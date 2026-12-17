# Hướng dẫn Deploy: GitHub + Vercel + Neon

Tài liệu này lưu lại các bước cần thực hiện sau khi hoàn thiện code để đưa portfolio lên chạy thực tế (miễn phí) mà **không cần thay đổi kiến trúc Next.js App Router + PostgreSQL hiện tại**.

---

## 1. Chuẩn bị Database trên Neon (`production`)

> Lưu ý: `scripts/migrate_db.py` hiện chỉ kiểm tra file chứ chưa tự chạy SQL lên DB.

1. Đăng nhập **Neon Console** → chọn project `sweet-river-83480234` (branch `production`).
2. Mở **SQL Editor** và chạy nội dung file `db/migrations/0001_initial_contact_messages.sql`:
   - Tạo bảng `contact_messages`
   - Tạo index `idx_contact_messages_status_created_at`
3. Vào **Dashboard → Connect**, copy **Pooled connection string** (có dạng `postgres://...?sslmode=require`) để dùng cho Vercel.

---

## 2. Kiểm tra & Push code lên GitHub

1. Chạy đầy đủ bộ kiểm tra trước khi push:
   ```powershell
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
2. Kiểm tra `git status` (đảm bảo không commit các file nhạy cảm như `.env`, `.env.local`, `.neon` — đã được cấu hình trong `.gitignore`).
3. Commit và push lên remote `origin` (`https://github.com/TM-Luan/personal-portfolio.git`):
   ```powershell
   git add .
   git commit -m "chore: prepare portfolio for deployment"
   git push origin main
   ```

---

## 3. Deploy lên Vercel

1. Truy cập [vercel.com](https://vercel.com) và đăng nhập bằng GitHub.
2. Chọn **Add New → Project** → Import repository `TM-Luan/personal-portfolio`.
3. Tại mục **Environment Variables**, thêm:
   - `DATABASE_URL`: dán Pooled connection string từ Neon.
   - `NEXT_PUBLIC_APP_ORIGIN`: URL mà Vercel cấp cho app (có thể cập nhật lại sau lần deploy đầu tiên).
4. Bấm **Deploy**. Từ sau bước này, mỗi lần `git push` lên GitHub thì Vercel sẽ tự động build và deploy bản mới.

---

## 4. Kiểm tra sau khi Deploy

- [ ] Mở `https://<domain-vercel>/api/health` → xác nhận trả về:
  ```json
  { "status": "ok", "database": "postgres" }
  ```
- [ ] Thử gửi một tin nhắn qua form **Contact** trên giao diện web.
- [ ] Kiểm tra trong Neon **SQL Editor** xem bản ghi mới đã xuất hiện chưa:
  ```sql
  SELECT id, name, email, status, created_at FROM contact_messages ORDER BY created_at DESC;
  ```
