-- Idempotent seed for P01 Portfolio Showcase (Projects, Journey, Tech Stack)

INSERT INTO portfolio_projects (
  slug,
  title,
  description,
  image_url,
  technologies,
  github_url,
  demo_url,
  is_featured,
  sort_order
)
VALUES
  (
    'tutoring-platform',
    'Tutoring Platform – Website gia sư',
    'Nền tảng kết nối gia sư và học viên, hỗ trợ quản lý thông tin và các chức năng phục vụ hoạt động học tập (Frontend: FE_Giasu, Backend: BE_GiaSu).',
    '',
    '["Angular", "TypeScript", "ASP.NET Core", "C#", "EF Core", "MySQL"]'::jsonb,
    'https://github.com/TM-Luan/FE_Giasu',
    '',
    TRUE,
    1
  ),
  (
    'personal-portfolio',
    'Personal Portfolio',
    'Website portfolio cá nhân full-stack giới thiệu hồ sơ, hành trình học tập, kỹ năng, dự án và nhận liên hệ qua Contact API.',
    '',
    '["Angular 22", "TypeScript", "SCSS", "ASP.NET Core", "C#", ".NET 10", "EF Core 10", "MySQL"]'::jsonb,
    'https://github.com/TM-Luan/personal-portfolio',
    '',
    TRUE,
    2
  ),
  (
    'flutter-to-do-list',
    'Flutter To-Do List',
    'Ứng dụng quản lý công việc cá nhân hỗ trợ tạo, chỉnh sửa, xóa, đánh dấu hoàn thành, phân loại công việc quan trọng và thống kê tiến độ.',
    '',
    '["Flutter", "Dart", "Firebase Auth", "Cloud Firestore", "Firebase Storage", "Provider", "SQLite"]'::jsonb,
    'https://github.com/TM-Luan/TO-DO-LIST-master',
    '',
    FALSE,
    3
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO portfolio_journey (period, type, title, subtitle, description, sort_order)
SELECT v.period, v.type, v.title, v.subtitle, v.description, v.sort_order
FROM (
  VALUES
    (
      '2026',
      'Personal Project',
      'Personal Portfolio',
      'Angular 22 · .NET 10 · MySQL',
      'Xây dựng website cá nhân Full-Stack để giới thiệu bản thân, quá trình học tập, công nghệ sử dụng, các dự án và form liên hệ.',
      1
    ),
    (
      '2026',
      'Learning Journey',
      'Full-Stack Software Development',
      'Angular · C# · ASP.NET Core · REST API · MySQL',
      'Tập trung học và thực hành phát triển ứng dụng với Angular, C#, ASP.NET Core, REST API, MySQL và cách tổ chức project theo hướng thực tế.',
      2
    ),
    (
      '2022 — 2026',
      'Education',
      'Trường Đại học Công Thương TP.HCM (HUIT)',
      'Công nghệ thông tin',
      'Học nền tảng về lập trình, cơ sở dữ liệu, phát triển phần mềm và các kiến thức liên quan đến Công nghệ thông tin.',
      3
    )
) AS v(period, type, title, subtitle, description, sort_order)
WHERE NOT EXISTS (
  SELECT 1
  FROM portfolio_journey j
  WHERE j.period = v.period AND j.title = v.title
);

INSERT INTO portfolio_tech_stack (category, name, icon_url, sort_order)
VALUES
  ('Frontend', 'Angular', '/icons/tech/angular.svg', 1),
  ('Frontend', 'TypeScript', '/icons/tech/typescript.svg', 2),
  ('Frontend', 'HTML', '/icons/tech/html.svg', 3),
  ('Frontend', 'SCSS', '/icons/tech/scss.svg', 4),
  ('Backend', 'C#', '/icons/tech/csharp.svg', 1),
  ('Backend', '.NET', '/icons/tech/dotnet.svg', 2),
  ('Backend', 'ASP.NET Core', '/icons/tech/aspnet-core.svg', 3),
  ('Database', 'MySQL', '/icons/tech/mysql.svg', 1),
  ('Tools', 'Git', '/icons/tech/git.svg', 1),
  ('Tools', 'GitHub', '/icons/tech/github.svg', 2)
ON CONFLICT (category, name) DO NOTHING;
