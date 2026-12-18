# Graph Report - personal-portfolio  (2026-12-18)

## Corpus Check
- 85 files · ~20,143 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 2, .example 1, .ico 1)

## Summary
- 453 nodes · 989 edges · 28 communities (22 shown, 6 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 35 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fbcf7adf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- Architecture & Requirements Docs
- readApiError
- portfolio/service.server.ts
- portfolio/validation.ts
- hasDatabaseConfig
- Admin Session & Auth Crypto
- TypeScript Compiler Config
- Package Scripts & Migrations
- Prettier Formatting Config
- portfolio-http.server.ts
- Angular Tech Icon
- C# Tech Icon
- TypeScript Tech Icon
- .NET Core Tech Icon
- GitHub Tech Icon
- HTML5 Tech Icon
- SCSS Tech Icon
- Portfolio Avatar Illustration
- ASP.NET Core Tech Icon
- MySQL Tech Icon
- Git Tech Icon
- contact-http.server.ts
- dependencies
- vitest
- eslint
- @playwright/test
- @neon/config

## God Nodes (most connected - your core abstractions)
1. `next` - 34 edges
2. `hasDatabaseConfig()` - 25 edges
3. `getDatabasePool()` - 21 edges
4. `readApiError()` - 19 edges
5. `jsonOk()` - 18 edges
6. `jsonProblem()` - 16 edges
7. `compilerOptions` - 16 edges
8. `getAdminSession()` - 14 edges
9. `react` - 13 edges
10. `server-only` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Requirements Registry (requirements/registry.json)` --references--> `P01 Portfolio Showcase`  [INFERRED]
  AGENTS.md → Docs/01_PORTFOLIO_MASTER_SPEC.md
- `Requirements Registry (requirements/registry.json)` --references--> `P02 Contact & Messaging`  [INFERRED]
  AGENTS.md → Docs/01_PORTFOLIO_MASTER_SPEC.md
- `Database, Storage & HTTP Integration Tests` --conceptually_related_to--> `P02 Contact & Messaging`  [INFERRED]
  integration/README.md → Docs/01_PORTFOLIO_MASTER_SPEC.md
- `Shared Playwright Helpers & Fixtures` --conceptually_related_to--> `Development & Test Scripts (Vitest, Playwright, ESLint, Typecheck)`  [INFERRED]
  e2e/support/README.md → README.md
- `Portfolio Master Spec` --conceptually_related_to--> `Vertical Business-Domain Architecture`  [INFERRED]
  Docs/01_PORTFOLIO_MASTER_SPEC.md → AGENTS.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Portfolio Architecture & Governance** — agents_vertical_business_domain_architecture, docs_01_portfolio_master_spec_doc, docs_02_portfolio_code_rules_doc, agents_requirements_registry [EXTRACTED 1.00]

## Communities (28 total, 6 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.15
Nodes (16): devDependencies, @types/node@^20.19.0, @types/pg@^8.15.0, @types/react@^19.1.0, @types/react-dom@^19.1.0, typescript@^5.8.3, engines, node (+8 more)

### Community 1 - "Architecture & Requirements Docs"
Cohesion: 0.08
Nodes (21): Next.js Agent Rules & Upgrade Workflow, Requirements Registry (requirements/registry.json), Portfolio Master Spec, P01 Portfolio Showcase, P02 Contact & Messaging, P03 Blog & Writing (Planned), P04 Admin & Platform (Planned), Portfolio Code Rules (+13 more)

### Community 2 - "readApiError"
Cohesion: 0.05
Nodes (55): react, inter, jetbrainsMono, metadata, AdminDashboard(), handleDelete(), handleStatusChange(), handleTabChange() (+47 more)

### Community 3 - "portfolio/service.server.ts"
Cohesion: 0.06
Nodes (48): AdminJourneyPage(), dynamic, AdminProjectsPage(), dynamic, AdminTechStackPage(), dynamic, dynamic, HomePage() (+40 more)

### Community 4 - "portfolio/validation.ts"
Cohesion: 0.13
Nodes (21): ApiFieldErrors, ApiProblemDetails, AdminLoginInput, AdminLoginValidationResult, VALID_CONTACT_STATUSES, ContactStatus, CONTACT_LIMITS, ContactInput (+13 more)

### Community 5 - "hasDatabaseConfig"
Cohesion: 0.14
Nodes (26): DELETE(), PATCH(), RouteContext, GET(), GET(), isValidContactStatus(), ContactRow, createContactMessage() (+18 more)

### Community 6 - "Admin Session & Auth Crypto"
Cohesion: 0.12
Nodes (26): config, next, AdminLoginPage(), dynamic, AdminPage(), dynamic, POST(), POST() (+18 more)

### Community 7 - "TypeScript Compiler Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 8 - "Package Scripts & Migrations"
Cohesion: 0.20
Nodes (10): scripts, build, db:migrate, db:seed, dev, lint, start, test (+2 more)

### Community 9 - "Prettier Formatting Config"
Cohesion: 0.25
Nodes (7): endOfLine, printWidth, semi, singleQuote, tabWidth, trailingComma, useTabs

### Community 10 - "portfolio-http.server.ts"
Cohesion: 0.08
Nodes (51): DELETE(), PATCH(), RouteContext, POST(), GET(), POST(), DELETE(), PATCH() (+43 more)

### Community 11 - "Angular Tech Icon"
Cohesion: 0.50
Nodes (3): Angular, LinearGradient a, LinearGradient b

### Community 12 - "C# Tech Icon"
Cohesion: 0.50
Nodes (4): C# Hexagon Bottom Half, C# Hexagon Top Half, C# Tech Icon, C# White Symbol

### Community 13 - "TypeScript Tech Icon"
Cohesion: 0.50
Nodes (4): Brand Color #007acc, Background Fill #fff, TypeScript Tech Icon (typescript.svg), TypeScript

### Community 14 - ".NET Core Tech Icon"
Cohesion: 0.67
Nodes (3): .NET Core Brand Logo, dotnet.svg (.NET Core SVG Icon), Purple (#623697) Circular Vector Badge (128x128)

### Community 15 - "GitHub Tech Icon"
Cohesion: 0.67
Nodes (3): GitHub Tech Icon SVG, GitHub Octocat Silhouette Path, GitHub Tentacle Dots Path

### Community 16 - "HTML5 Tech Icon"
Cohesion: 1.00
Nodes (3): HTML5 Numeral 5 Glyph, HTML5 Shield Shape, HTML5 Tech Icon (html.svg)

### Community 17 - "SCSS Tech Icon"
Cohesion: 0.67
Nodes (3): #CB6699 Brand Color, Sass Wordmark Logo, SCSS Tech Icon

### Community 18 - "Portfolio Avatar Illustration"
Cohesion: 1.00
Nodes (3): White and Tan Cat, Chibi Boy Character, Portfolio Avatar Illustration (avatar.jpg)

### Community 22 - "contact-http.server.ts"
Cohesion: 0.21
Nodes (10): server-only, POST(), ContactForm(), handleSubmit(), SubmitState, validateContactInput(), handleCreateContactMessage(), buckets (+2 more)

### Community 23 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, @neon/env@^2.1.21, next@^16.1.0, pg@^8.16.0, react@^19.1.0, react-dom@^19.1.0, server-only@^0.0.1, @neon/env (+2 more)

### Community 25 - "eslint"
Cohesion: 0.40
Nodes (4): eslint@^9.26.0, eslint-config-next@^16.1.0, eslint, eslint-config-next

## Knowledge Gaps
- **25 isolated node(s):** `Next.js Agent Rules & Upgrade Workflow`, `/api/health Post-Deploy Check`, `Next.js App Router + React + TypeScript + PostgreSQL Stack`, `E2E Support README`, `Integration Tests README` (+20 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 136 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Admin Session & Auth Crypto` to `package.json`, `readApiError`, `portfolio/service.server.ts`, `portfolio/validation.ts`, `hasDatabaseConfig`, `portfolio-http.server.ts`, `contact-http.server.ts`, `dependencies`?**
  _High betweenness centrality (0.186) - this node is a cross-community bridge._
- **What connects `Next.js Agent Rules & Upgrade Workflow`, `/api/health Post-Deploy Check`, `Next.js App Router + React + TypeScript + PostgreSQL Stack` to the rest of the system?**
  _25 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Architecture & Requirements Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.0766488413547237 - nodes in this community are weakly interconnected._
- **Why does `react` connect `readApiError` to `package.json`, `portfolio/service.server.ts`, `Admin Session & Auth Crypto`, `contact-http.server.ts`, `dependencies`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `readApiError` be split into smaller, more focused modules?**
  _Cohesion score 0.05271629778672032 - nodes in this community are weakly interconnected._
- **Why does `server-only` connect `contact-http.server.ts` to `package.json`, `portfolio/service.server.ts`, `portfolio/validation.ts`, `hasDatabaseConfig`, `Admin Session & Auth Crypto`, `portfolio-http.server.ts`, `dependencies`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `portfolio/service.server.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06440677966101695 - nodes in this community are weakly interconnected._