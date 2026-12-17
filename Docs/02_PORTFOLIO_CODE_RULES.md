# Personal Portfolio — Quy tắc code

Áp dụng quy ước kiến trúc từ `OurSpace`:

1. **Định dạng**: Prettier (`.prettierrc.json`) & `.editorconfig` — 2 spaces, `printWidth: 100`, dấu chấm phẩy, nháy kép. CSS Module đặt cạnh component/feature sở hữu nó.
2. **Đặt tên thư mục theo nghiệp vụ**:
   - `src/app/`: Entrypoint mỏng cho page & API route.
   - `src/modules/<business-domain>/`: UI, CSS Module, service, kiểu dữ liệu và unit test (`*.test.ts`).
   - `src/domain/`: Primitive dùng chung giữa các module (validation rules, error shapes, domain types).
   - `src/server/<business-domain>/`: HTTP adapter & runtime xử lý request cho module; `src/server/shared/` chỉ giữ hạ tầng dùng chung thật sự (DB pool, rate limiter, HTTP response helpers).
3. **Import ngắn, ổn định**:
   - Dùng alias `@/*` ánh xạ tới `src/*` khi import qua ranh giới thư mục cấp cao (`@/modules/...`, `@/server/...`, `@/domain/...`).
   - Không dùng đường dẫn tương đối vượt quá 2 cấp `../`.
4. **Ranh giới phân hệ & kiểm chứng**:
   - Một phân hệ không ghi trực tiếp vào dữ liệu do phân hệ khác sở hữu.
   - Chạy `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` trước khi hoàn tất thay đổi.
