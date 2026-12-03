# AGENTS.md — Front-end (`apps/web` + `packages/ui`)

Read this before any UI work. It encodes the existing app patterns and the installed
`shadcn` skill (`.agents/skills/shadcn`). **Load the `shadcn` skill** for any component,
styling, form, or registry task.

## Stack & commands

- Next.js 15 App Router, React 19, RSC enabled (`rsc: true`), TypeScript, Tailwind v4.
- Shared UI is `@workspace/ui` (source in `packages/ui/src`), transpiled by `apps/web/next.config.mjs`.
- From the repo root: `pnpm --filter web dev | lint | lint:fix | typecheck | test | build`.
  - Dev server: `http://localhost:3000`. API base URL: `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`).
- Package manager is pnpm — run the shadcn CLI as `pnpm dlx shadcn@latest …`.

## Where code goes

- `apps/web/app` — routes/layouts. `layout.tsx` imports `@workspace/ui/globals.css` and wraps children in `Providers`.
- `apps/web/components` — app-specific components (`components/board/*` for the task board); `providers.tsx` owns `next-themes`.
- `apps/web/services` — API calls (`useXxxService.tsx`, client). Each file exports plain functions for non-React consumers (the Zustand store) **and** a `useXxxService()` hook returning them, like `useApiService`.
- `apps/web/stores` — Zustand stores (state + typed actions + selectors).
- `apps/web/types` — types aligned with the API DTOs.
- `apps/web/lib` — transport and helpers. `lib/api.ts` owns `API_URL`, `ApiError`, `request()` and the response type guards; `lib/task-utils.ts` owns labels/status helpers.
- `apps/web/tests` — Vitest + Testing Library specs (`*.test.ts[x]`). Specs live here, not beside components.
- `packages/ui/src/components` — reusable shadcn primitives; `lib/utils.ts` (`cn`); `styles/globals.css` is the **only** global CSS.
- Imports: app-local `@/*`; shared UI only via package exports (`@workspace/ui/components/*`, `/lib/*`, `/hooks/*`, `/globals.css`). Never import `packages/ui/src/*` by relative path from the app.

## Adding shadcn components

- Add from the web app so aliases resolve: `pnpm dlx shadcn@latest add <component> -c apps/web`. Files land in `packages/ui/src/components`.
- Check what is installed first (`pnpm dlx shadcn@latest info`). Don't re-add or duplicate.
- After adding, **read the file** and fix imports/aliases, complete missing sub-components, and use `lucide-react` icons (`iconLibrary: lucide`).
- Style is `new-york`, base **radix**, CSS variables, neutral. Radix uses `asChild` — never Base UI's `render`/`nativeButton`.
- If a component comes from a non-official registry, confirm the registry; don't guess.

## Styling rules (shadcn — non-negotiable)

- **Semantic tokens only**: `bg-background`, `text-muted-foreground`, `bg-primary`… Never raw colors (`bg-blue-500`) or manual `dark:` color overrides.
- Use **built-in variants** before custom classes (`variant="outline"`, `size="sm"`). `className` is for **layout only** — don't override color/typography.
- Spacing with `gap-*`; **never** `space-x-*` / `space-y-*`. Vertical stacks: `flex flex-col gap-*`.
- `size-*` when width = height (icons, avatars, skeletons); use `truncate` shorthand.
- Conditional classes through `cn()` from `@workspace/ui/lib/utils` — not template-literal ternaries.
- No manual `z-*` on overlays (Dialog, Sheet, Popover, Dropdown, Tooltip…). Use `shimmer`/`scroll-fade` utilities instead of custom keyframes.

## Component usage

- Compose existing components, don't build styled `div`s: callouts → `Alert`; empty states → `Empty`; `<hr>`/border divs → `Separator`; loading → `Skeleton`; status/pills → `Badge`.
- Items inside their Group: `SelectItem`→`SelectGroup`, `DropdownMenuItem`→`DropdownMenuGroup`, `CommandItem`→`CommandGroup`.
- `Dialog`/`Sheet`/`Drawer` always need a Title (`className="sr-only"` if hidden). `TabsTrigger` inside `TabsList`. `Avatar` always has `AvatarFallback`.
- Card uses full composition (`CardHeader`/`CardTitle`/`CardDescription`/`CardContent`/`CardFooter`) — don't dump everything in `CardContent`.
- Button has no `isLoading`: compose `Spinner` + `data-icon` + `disabled`.
- Icons (`lucide-react`): pass components as objects, not string keys. In buttons use `data-icon="inline-start|inline-end"`; no `size-*` on icons inside shadcn components.
- Forms: `FieldGroup` + `Field` (`FieldLabel`/`FieldDescription`); `InputGroup` with `InputGroupInput`/`InputGroupAddon`; 2–7 options → `ToggleGroup`; validation via `data-invalid` on `Field` + `aria-invalid` on the control.
- Radix APIs: `ToggleGroup type="single|multiple"`, `Accordion type="single" collapsible`, `Slider` values are arrays, `Select` uses inline `SelectItem`.

## App conventions (match existing code)

- Default to server components; add `"use client"` only for state/effects/events/browser APIs (`providers.tsx`, service hooks are client).
- API access goes through `apps/web/services/useXxxService.tsx`; base URL/transport live in `lib/api.ts` (`request`, `ApiError`, `process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"`).
- Services call `request()`, then narrow the `unknown` body with the exported guards (`isTask`, `isUser`) and throw `ApiError(INVALID_RESPONSE)` otherwise. Never `any`.
- Consumers either use the `useXxxService()` hook or the exported plain service object (the Zustand store does the latter, since stores live outside React).
- Error handling: `try/catch (cause)`, `cause instanceof Error`, French user-facing messages, `role="alert"` for errors and `role="status"` for loading.
- Drag & drop uses `@dnd-kit/core`: droppable column ids are `TaskStatus` values, draggable ids are task ids. Keep a dedicated drag handle with `touch-none` for touch support; status changes stay optimistic in the store.
- UI copy is in French. Keep accessible labels/roles.
- Formatting: match surrounding files — double quotes, no semicolons, 2-space indent, trailing commas. Don't mass-reformat unrelated files (root `pnpm format` uses Prettier defaults and differs).

## Verify

- `pnpm --filter web typecheck`, `pnpm --filter web lint`, `pnpm --filter web test`; run `pnpm --filter web build` for routing/layout changes.
- Tests use Vitest + Testing Library and live in `apps/web/tests`. Mock `fetch` for the store; wrap dnd-kit components in a `DndContext` in component tests.
