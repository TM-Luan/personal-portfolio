# Personal Portfolio

Dự án portfolio cá nhân xây dựng trên Next.js (App Router), React, TypeScript và PostgreSQL.

## Yêu cầu môi trường

- **Node.js**: `>=20.19.0`
- **Python**: Cần khi chạy script migrate database (`scripts/migrate_db.py`)
- **PostgreSQL**: Tùy chọn khi bật kết nối cơ sở dữ liệu

## Cấu hình biến môi trường

Sao chép `.env.example` thành `.env.local` (hoặc `.env`) và cập nhật giá trị phù hợp:

```env
DATABASE_URL=postgres://portfolio_owner:change_me@127.0.0.1:55432/personal_portfolio
NEXT_PUBLIC_APP_ORIGIN=http://127.0.0.1:3100
```

## Cài đặt và khởi chạy

```bash
# Cài đặt dependencies
npm install

# Chạy migration database (nếu dùng PostgreSQL)
npm run db:migrate

# Khởi chạy dev server tại http://127.0.0.1:3100
npm run dev
```

## Các lệnh thường dùng

- `npm run dev` — chạy Next.js dev server (`127.0.0.1:3100`)
- `npm run build` — build bản production (`next build`)
- `npm start` — chạy bản production (`next start --hostname 127.0.0.1`)
- `npm run lint` — kiểm tra ESLint (`eslint . --max-warnings 0`)
- `npm run typecheck` — sinh type route và kiểm tra TypeScript (`next typegen && tsc --noEmit`)
- `npm test` — chạy unit test bằng Vitest (`vitest run`)
- `npm run test:e2e` — chạy end-to-end test bằng Playwright (`playwright test`)
- `npm run db:migrate` — chạy `python scripts/migrate_db.py`

## Cấu trúc thư mục

Dự án tuân theo kiến trúc phân tách theo nghiệp vụ (xem chi tiết tại [Docs/02_PORTFOLIO_CODE_RULES.md](Docs/02_PORTFOLIO_CODE_RULES.md)):

- `src/app/` — App Router pages và API route entrypoints mỏng (`/`, `/api/contact`, `/api/health`)
- `src/modules/<business-domain>/` — UI, CSS Modules, logic nghiệp vụ, service và unit test (`*.test.ts`); hiện gồm `portfolio` (`P01`) và `contact` (`P02`) được theo dõi tại [requirements/registry.json](requirements/registry.json)
- `src/domain/` — các primitive, kiểu dữ liệu và quy tắc validation dùng chung giữa các module
- `src/server/<business-domain>/` & `src/server/shared/` — adapter xử lý HTTP/runtime và hạ tầng dùng chung (DB pool, rate limiter, HTTP response helpers)
- `db/migrations/` & `db/seeds/` — các file SQL migration và seed dữ liệu
- `e2e/` & `integration/` — bộ kiểm thử E2E và integration
