# AGENTS.md — `@workspace/ui`

Shared shadcn/ui primitives and the Tailwind theme. Read `apps/web/AGENTS.md` for the
full front-end and shadcn conventions; this file covers what is specific to the package.

- Load the `shadcn` skill before editing components here.
- Add components from the app so aliases resolve: `pnpm dlx shadcn@latest add <component> -c apps/web` (writes here). Then read and verify the generated file.
- Exports are declared in `package.json`: `./components/*` → `src/components/*.tsx`, `./lib/*` → `src/lib/*.ts`, `./hooks/*` → `src/hooks/*.ts`, `./globals.css` → `src/styles/globals.css`. Add new top-level folders to `exports` and `tsconfig.json` paths.
- `src/styles/globals.css` is the single source of theme tokens (Tailwind v4 `@theme inline`, light/dark variables). Never create another global stylesheet; change tokens here.
- Use `cn()` from `src/lib/utils.ts`; keep primitives aligned with shadcn (`cva` variants, `data-slot`, Radix `asChild`) rather than one-off styles.
- No app-specific code here — it belongs in `apps/web`.
- Verify with `pnpm --filter @workspace/ui lint`.
