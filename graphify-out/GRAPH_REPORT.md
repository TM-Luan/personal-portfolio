# Graph Report - personal-portfolio  (2026-12-17)

## Corpus Check
- 43 files · ~7,901 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .ico 1)

## Summary
- 186 nodes · 259 edges · 13 communities (10 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c9f3aa10`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- contact-http.server.ts
- HomeView.tsx
- compilerOptions
- Personal Portfolio
- ContactForm.tsx
- scripts
- .prettierrc.json
- layout.tsx
- Personal Portfolio — Master Spec
- support/README.md
- integration/README.md

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `scripts` - 10 edges
3. `handleCreateContactMessage()` - 8 edges
4. `next` - 7 edges
5. `react` - 7 edges
6. `server-only` - 7 edges
7. `validateContactInput()` - 7 edges
8. `HomeView()` - 7 edges
9. `Personal Portfolio` - 6 edges
10. `ContactForm()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `POST()` --calls--> `handleCreateContactMessage()`  [EXTRACTED]
  src/app/api/contact/route.ts → src/server/contact/contact-http.server.ts
- `HomePage()` --calls--> `HomeView()`  [EXTRACTED]
  src/app/page.tsx → src/modules/portfolio/home/HomeView.tsx
- `HomeView()` --calls--> `ContactForm()`  [EXTRACTED]
  src/modules/portfolio/home/HomeView.tsx → src/modules/contact/form/ContactForm.tsx
- `handleSubmit()` --calls--> `validateContactInput()`  [EXTRACTED]
  src/modules/contact/form/ContactForm.tsx → src/modules/contact/validation.ts
- `handleCreateContactMessage()` --calls--> `validateContactInput()`  [EXTRACTED]
  src/server/contact/contact-http.server.ts → src/modules/contact/validation.ts

## Import Cycles
- None detected.

## Communities (13 total, 3 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (32): dependencies, @neon/config@^1.14.18, @neon/env@^2.1.21, pg@^8.16.0, react-dom@^19.1.0, server-only@^0.0.1, devDependencies, eslint@^9.26.0 (+24 more)

### Community 1 - "contact-http.server.ts"
Cohesion: 0.12
Nodes (24): config, next@^16.1.0, next, server-only, POST(), GET(), ApiFieldErrors, ApiProblemDetails (+16 more)

### Community 2 - "HomeView.tsx"
Cohesion: 0.10
Nodes (22): react@^19.1.0, react, HomePage(), JOURNEY_ITEMS, JourneyItem, PORTFOLIO_PROFILE, PORTFOLIO_PROJECTS, ProjectItem (+14 more)

### Community 3 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 4 - "Personal Portfolio"
Cohesion: 0.13
Nodes (12): Code Conventions, Minimum Rules, Next.js upgrade reminders, Personal Portfolio — Agent Guidelines, This is NOT the Next.js you know, Personal Portfolio — Quy tắc code, Cài đặt và khởi chạy, Các lệnh thường dùng (+4 more)

### Community 5 - "ContactForm.tsx"
Cohesion: 0.22
Nodes (6): vitest@^3.1.0, vitest, ContactForm(), handleSubmit(), SubmitState, validateContactInput()

### Community 6 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, db:migrate, db:seed, dev, lint, start, test (+2 more)

### Community 7 - ".prettierrc.json"
Cohesion: 0.25
Nodes (7): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma, useTabs

### Community 9 - "layout.tsx"
Cohesion: 0.33
Nodes (3): inter, jetbrainsMono, metadata

### Community 10 - "Personal Portfolio — Master Spec"
Cohesion: 0.50
Nodes (3): 1. Mục tiêu, 2. Bản đồ phân hệ (Modules), Personal Portfolio — Master Spec

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `HomeView.tsx` to `package.json`, `layout.tsx`, `ContactForm.tsx`?**
  _High betweenness centrality (0.154) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07357357357357357 - nodes in this community are weakly interconnected._
- **Why does `next` connect `contact-http.server.ts` to `package.json`, `layout.tsx`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `contact-http.server.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11586452762923351 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `HomeView.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09879032258064516 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._