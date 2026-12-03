# Copilot Instructions

## Repository shape

This is a pnpm/Turborepo monorepo with Node 20 or newer.

- `apps/web`: Next.js 15 App Router application (React 19, TypeScript, Tailwind CSS).
- `apps/api`: ESM NestJS application using Vitest, `oxlint`, and NestJS Observe.
- `packages/ui`: shared React/shadcn-style components and Tailwind theme CSS.
- `packages/typescript-config` and `packages/eslint-config`: shared compiler and lint configuration.

Root `package.json` defines the pnpm workspace. Turborepo runs `build`, `lint`, `dev`, and `check-types` tasks across workspaces and uses dependency-aware ordering.

## Build, lint, and test commands

Use pnpm from the repository root:

```powershell
pnpm install
pnpm dev
pnpm build
pnpm lint
pnpm format
pnpm --filter web typecheck
pnpm --filter web lint
pnpm --filter web build
pnpm --filter @workspace/ui lint
pnpm --filter nest-typescript-starter lint
pnpm --filter nest-typescript-starter build
```

The root `pnpm lint` and `pnpm build` are Turborepo fan-out commands. Turbo's `check-types` task is declared, but no workspace package currently defines a `check-types` script.

For the API Vitest unit suite:

```powershell
pnpm --filter nest-typescript-starter test
pnpm --filter nest-typescript-starter test:watch
pnpm --filter nest-typescript-starter test:cov
pnpm --filter nest-typescript-starter test:e2e
```

Run one API unit test or spec file by passing it through the package script:

```powershell
pnpm --filter nest-typescript-starter test -- src/app.controller.spec.ts
```

Run one API e2e spec:

```powershell
pnpm --filter nest-typescript-starter test:e2e -- test/app.e2e-spec.ts
```

Vitest unit tests match `**/*.spec.ts`; e2e tests match `**/*.e2e-spec.ts`.

## Architecture and package boundaries

The web app imports shared UI from `@workspace/ui`, and `apps/web/next.config.mjs` transpiles that workspace package. Shared exports are declared by `packages/ui/package.json`:

- `@workspace/ui/components/*` resolves to `packages/ui/src/components/*.tsx`
- `@workspace/ui/lib/*` resolves to `packages/ui/src/lib/*.ts`
- `@workspace/ui/hooks/*` resolves to `packages/ui/src/hooks/*.ts`
- `@workspace/ui/globals.css` resolves to the shared Tailwind stylesheet

Keep reusable components, utilities, hooks, and global theme styles in `packages/ui`. App-specific routing and composition belong in `apps/web/app`, app-specific components in `apps/web/components`, and app-specific helpers in `apps/web/lib`.

The web root layout loads `@workspace/ui/globals.css` and wraps the app in `apps/web/components/providers.tsx`. This provider owns the `next-themes` theme behavior.

The API is the NestJS composition root:

- `apps/api/src/main.ts` creates the Nest application and installs the Observe instrumentation.
- `apps/api/src/app.module.ts` imports `ObserveModule`, registers controllers/providers, and contains the `serviceId`.
- Controller/service pairs follow Nest's module pattern; unit specs are beside source files and e2e specs are under `apps/api/test/`.

## Code conventions

- Preserve ESM relative imports in `apps/api`: source imports end in `.js` (for example `./app.module.js`) even though the files are `.ts`.
- Keep NestJS code strictly typed; `apps/api/tsconfig.json` enables strict TypeScript and NodeNext module resolution.
- Use Vitest APIs in API tests (`vi.fn`, `expect`, `describe`) and put unit tests beside source files.
- Use the shared `cn` helper from `@workspace/ui/lib/utils` when combining Tailwind classes in UI components.
- When adding shadcn components, keep them in `packages/ui/src/components` and expose/import them through the `@workspace/ui/components/*` package export. The shadcn configuration for both app and package uses the New York style and shared aliases.
- Shared Tailwind source scanning includes `apps`, `components`, and `packages/ui`; preserve the CSS variable and `@theme` conventions in `packages/ui/src/styles/globals.css`.
- For new API observability integrations, prefer NestJS first-party packages and preserve `ObserveModule.forRoot` credentials from `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET`. Do not commit local env files.
