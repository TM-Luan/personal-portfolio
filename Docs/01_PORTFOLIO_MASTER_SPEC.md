# Personal Portfolio — Master Spec

## 1. Mục tiêu

Xây dựng ứng dụng Personal Portfolio full-stack theo kiến trúc phân hệ dọc (vertical business-domain) của OurSpace trên nền tảng Next.js App Router + React + TypeScript.

## 2. Bản đồ phân hệ (Modules)

| Mã | Phân hệ | Trách nhiệm chính | Thư mục source |
| --- | --- | --- | --- |
| P01 | Portfolio Showcase | Intro, Journey, Tech Stack, Featured Projects | `src/modules/portfolio/` |
| P02 | Contact & Messaging | Form liên hệ, validation, rate limit, lưu trữ `contact_messages` | `src/modules/contact/` |
| P03 | Blog & Writing | Bài viết kỹ thuật, ghi chú (dự kiến) | `src/modules/blog/` |
| P04 | Admin & Platform | Xác thực, quản trị nội dung và tin nhắn (dự kiến) | `src/modules/admin/` |

> Chỉ tạo thư mục cho phân hệ khi bắt đầu triển khai; không tạo thư mục rỗng chỉ để đủ danh sách.
