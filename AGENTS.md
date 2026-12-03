# AGENTS.md

## Repo shape

pnpm/Turborepo monorepo, Node >= 20, package manager is `pnpm@10.4.1`.

- `apps/web` — Next.js 15 App Router, React 19, Tailwind CSS
- `apps/api` — NestJS 12 ESM app, Prisma + SQLite, class-validator, Vitest + oxlint, NestJS Observe
- `packages/ui` — `@workspace/ui`, shared shadcn-style components + Tailwind theme CSS
- `packages/typescript-config`, `packages/eslint-config` — shared compiler/lint config

Run every command from the repository root. `.env` files are local and gitignored; do not commit them.

## Developer commands (root)

```bash
pnpm install        # install workspace deps
pnpm dev            # turbo dev (all workspaces)
pnpm build          # turbo build (dependency-ordered, outputs .next/)
pnpm lint           # turbo lint (fan-out)
pnpm format         # prettier --write "**/*.{ts,tsx,md}"
```

Turbo tasks: `build`, `lint`, `check-types`, `dev`. Note: `check-types` is declared in `turbo.json` but no workspace defines a `check-types` script — use `pnpm --filter web typecheck` instead.

## Per-package commands

**web** (`apps/web`): `dev` (`next dev --turbopack`), `build` (`next build`), `lint` (`next lint`), `lint:fix`, `typecheck` (`tsc --noEmit`)

**api** (`apps/api`, package name `api`): `build` (`nest build`), `dev` (`nest start --watch`), `lint` (`oxlint src/ test/`), `test` (`vitest run`), `test:e2e` (`vitest run --config ./vitest.config.e2e.ts`), `test:cov`, `start:prod` (`node dist/main`)

**api database (Prisma + SQLite)**: from `apps/api` — `pnpm prisma generate`, `pnpm prisma db push`, `pnpm prisma db seed`. The app imports the generated client from `src/generated/prisma`; `dev.db` is local. `better-sqlite3` is a native dep — if its binding is missing, run `pnpm approve-builds` or `pnpm rebuild better-sqlite3`.

**ui** (`packages/ui`): `lint` (`eslint . --max-warnings 0`)

Run with `pnpm --filter <name> <script>`, e.g. `pnpm --filter web typecheck` or `pnpm --filter api build`.

## Running a single test

API unit specs match `**/*.spec.ts` and live beside source; e2e specs match `**/*.e2e-spec.ts` under `apps/api/test/`.

```bash
pnpm --filter api test -- src/tasks/tasks.service.spec.ts
pnpm --filter api test:e2e -- test/app.e2e-spec.ts
```

Vitest: use `vi.fn()`/`expect`/`describe`, not jest. API tests run on Vitest.

## Package boundaries & imports

- Web imports shared UI from `@workspace/ui`; `apps/web/next.config.mjs` transpiles that workspace package.
- `@workspace/ui` exports (`packages/ui/package.json`): `components/*`, `lib/*`, `hooks/*`, `globals.css`
  - e.g. `import { Button } from "@workspace/ui/components/button"`, `import { cn } from "@workspace/ui/lib/utils"`
- Keep reusable components/utils/hooks/theme styles in `packages/ui`; app-specific routing/composition in `apps/web/app`, app-specific components/helpers in `apps/web/components`/`apps/web/lib`.
- shadcn: `pnpm dlx shadcn@latest add button -c apps/web` writes components into `packages/ui/src/components`. New York style, shared aliases.
- Tailwind v4 (`@tailwindcss/postcss`); preserve CSS variable + `@theme` conventions in `packages/ui/src/styles/globals.css`.

## API specifics (NestJS 12, ESM)

- Entry: `apps/api/src/main.ts` creates the app, enables CORS for `WEB_ORIGIN`, and listens on `PORT` (default **3001**). `src/app.module.ts` is the root module.
- ESM only: relative source imports end in `.js` (e.g. `./app.module.js`) even though files are `.ts`; `__dirname` doesn't exist — use `import.meta.dirname`; strict TS + NodeNext resolution.
- Modules: `PrismaModule` (global, exposes `PrismaService`), `TasksModule` (`/tasks` CRUD + `PATCH /tasks/:id/status`), `UsersModule` (`/users`), `HealthController` (`GET /health`). `GET /health` must return exactly `{"status":"ok","ref":"mangue-42"}`.
- Prisma + SQLite: `datasource db { provider = "sqlite" }` with the `@prisma/adapter-better-sqlite3` adapter (Prisma 7 requires a driver adapter; `new PrismaClient()` without one throws). Schema in `prisma/schema.prisma`; enums `TaskStatus` / `TaskPriority`.
- Validation: DTOs use `class-validator`; a global `ValidationPipe` is provided via `APP_PIPE` in `app.module.ts` (`whitelist`, `forbidNonWhitelisted`, `transform`), so it also applies in e2e tests.
- Seeding: `UsersSeedService` upserts default users on `onApplicationBootstrap` (users exist at launch); `prisma/seed.ts` is the equivalent CLI seed.
- OpenAPI: `@nestjs/swagger`, configured in `src/swagger.ts` and called from `main.ts`. Swagger UI at `/docs`, JSON at `/docs-json`. DTOs/controllers use `@ApiProperty` / `@ApiTags` / `@ApiOperation` — keep them in sync when adding routes.
- Production observability: `ObserveModule.forRoot` in `app.module.ts`, credentials from `OBSERVE_APP_KEY`/`OBSERVE_APP_SECRET` in `.env` (written by `npx @nestjs/observe link`). Prefer NestJS first-party packages before adding another library.
- NestJS docs per chapter: https://docs.nestjs.com/llms.txt

## Linting

The root `.eslintrc.js` only lints the root (ignores `apps/**` and `packages/**`). Each app/package has its own config: web uses Next.js eslint, api uses `oxlint`, ui uses the workspace eslint config.

## Existing instruction sources

- `.github/copilot-instructions.md` — broader repo overview and command reference
- `apps/api/AGENTS.md` — NestJS-specific conventions and Observe guidance
- `apps/web/AGENTS.md` — front-end + shadcn/ui code rules (read before any UI work; load the `shadcn` skill)
- `packages/ui/AGENTS.md` — `@workspace/ui` shared component/theme rules