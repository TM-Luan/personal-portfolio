# Personal Portfolio — Agent Guidelines

## Code Conventions

Read [Docs/02_PORTFOLIO_CODE_RULES.md](Docs/02_PORTFOLIO_CODE_RULES.md) before restructuring source folders, adding a business module, or making broad formatting/import changes. It defines the module folder map, `@/` import convention, formatting-on-save setup, and module-boundary expectations.

## Minimum Rules

- Follow the vertical business-domain architecture:
  - `src/app/` — thin Next.js App Router pages & API route entrypoints
  - `src/modules/<business-domain>/` — UI, CSS Modules, domain logic, services, unit tests
  - `src/domain/` — shared domain primitives & contracts
  - `src/server/<business-domain>/` & `src/server/shared/` — HTTP/runtime adapters & shared infrastructure
- Keep requirements traceable in `requirements/registry.json` (`P01`–`P04` module codes).
- Validate before considering work complete: run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
