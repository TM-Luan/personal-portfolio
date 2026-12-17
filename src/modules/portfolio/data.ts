export interface SocialLinks {
  githubUrl: string;
  linkedinUrl: string;
  email: string;
}

export interface JourneyItem {
  period: string;
  type: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface TechItem {
  name: string;
  icon: string;
}

export interface TechGroup {
  category: string;
  items: TechItem[];
}

export interface ProjectItem {
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  technologies: string[];
  githubUrl: string;
  demoUrl: string;
  isFeatured: boolean;
}

export const SOCIAL_LINKS: SocialLinks = {
  githubUrl: "https://github.com/TM-Luan",
  linkedinUrl: "",
  email: "minhluandz303@gmail.com",
};

export const PORTFOLIO_PROFILE = {
  eyebrow: "Hello, I'm",
  name: "Trần Minh Luân",
  role: "Software Engineer",
  bio: "Tôi là một Software Engineer, tập trung xây dựng các ứng dụng web và phần mềm thực tế. Đây là nơi tôi giới thiệu bản thân, kinh nghiệm, công nghệ tôi sử dụng và những dự án tôi đã xây dựng.",
  avatarUrl: "/images/avatar.jpg",
  avatarAlt: "Ảnh đại diện của Trần Minh Luân",
};

export const JOURNEY_ITEMS: JourneyItem[] = [
  {
    period: "2026",
    type: "Personal Project",
    title: "Personal Portfolio",
    subtitle: "Angular 22 · .NET 10 · MySQL",
    description:
      "Xây dựng website cá nhân Full-Stack để giới thiệu bản thân, quá trình học tập, công nghệ sử dụng, các dự án và form liên hệ.",
  },
  {
    period: "2026",
    type: "Learning Journey",
    title: "Full-Stack Software Development",
    subtitle: "Angular · C# · ASP.NET Core · REST API · MySQL",
    description:
      "Tập trung học và thực hành phát triển ứng dụng với Angular, C#, ASP.NET Core, REST API, MySQL và cách tổ chức project theo hướng thực tế.",
  },
  {
    period: "2022 — 2026",
    type: "Education",
    title: "Trường Đại học Công Thương TP.HCM (HUIT)",
    subtitle: "Công nghệ thông tin",
    description:
      "Học nền tảng về lập trình, cơ sở dữ liệu, phát triển phần mềm và các kiến thức liên quan đến Công nghệ thông tin.",
  },
];

export const TECH_GROUPS: TechGroup[] = [
  {
    category: "Frontend",
    items: [
      { name: "Angular", icon: "/icons/tech/angular.svg" },
      { name: "TypeScript", icon: "/icons/tech/typescript.svg" },
      { name: "HTML", icon: "/icons/tech/html.svg" },
      { name: "SCSS", icon: "/icons/tech/scss.svg" },
    ],
  },
  {
    category: "Backend",
    items: [
      { name: "C#", icon: "/icons/tech/csharp.svg" },
      { name: ".NET", icon: "/icons/tech/dotnet.svg" },
      { name: "ASP.NET Core", icon: "/icons/tech/aspnet-core.svg" },
    ],
  },
  {
    category: "Database",
    items: [{ name: "MySQL", icon: "/icons/tech/mysql.svg" }],
  },
  {
    category: "Tools",
    items: [
      { name: "Git", icon: "/icons/tech/git.svg" },
      { name: "GitHub", icon: "/icons/tech/github.svg" },
    ],
  },
];

export const PORTFOLIO_PROJECTS: ProjectItem[] = [
  {
    slug: "tutoring-platform",
    title: "Tutoring Platform – Website gia sư",
    description:
      "Nền tảng kết nối gia sư và học viên, hỗ trợ quản lý thông tin và các chức năng phục vụ hoạt động học tập (Frontend: FE_Giasu, Backend: BE_GiaSu).",
    imageUrl: "",
    technologies: ["Angular", "TypeScript", "ASP.NET Core", "C#", "EF Core", "MySQL"],
    githubUrl: "https://github.com/TM-Luan/FE_Giasu",
    demoUrl: "",
    isFeatured: true,
  },
  {
    slug: "personal-portfolio",
    title: "Personal Portfolio",
    description:
      "Website portfolio cá nhân full-stack giới thiệu hồ sơ, hành trình học tập, kỹ năng, dự án và nhận liên hệ qua Contact API.",
    imageUrl: "",
    technologies: [
      "Angular 22",
      "TypeScript",
      "SCSS",
      "ASP.NET Core",
      "C#",
      ".NET 10",
      "EF Core 10",
      "MySQL",
    ],
    githubUrl: "https://github.com/TM-Luan/personal-portfolio",
    demoUrl: "",
    isFeatured: true,
  },
  {
    slug: "flutter-to-do-list",
    title: "Flutter To-Do List",
    description:
      "Ứng dụng quản lý công việc cá nhân hỗ trợ tạo, chỉnh sửa, xóa, đánh dấu hoàn thành, phân loại công việc quan trọng và thống kê tiến độ.",
    imageUrl: "",
    technologies: [
      "Flutter",
      "Dart",
      "Firebase Auth",
      "Cloud Firestore",
      "Firebase Storage",
      "Provider",
      "SQLite",
    ],
    githubUrl: "https://github.com/TM-Luan/TO-DO-LIST-master",
    demoUrl: "",
    isFeatured: false,
  },
];
