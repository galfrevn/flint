# TypeScript and UI

- Everything runs through Bun: `bun install`, `bun run`, `bunx`. Never npm, npx, pnpm or yarn.
- `oxfmt` formats (print width 100) and `oxlint` lints: `correctness` and `suspicious` as errors, plus the `flint` rules (`no-comments`, `unabbreviated`). `knip` finds unused files and dependencies.
- `tsconfig.json`: `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`. TypeScript 7 (`tsc` is the native compiler).
- Two-space indentation, LF, final newline.
- React 19 and Tailwind 4; the theme is the design tokens in `globals.css`; `clsx` with `tailwind-merge`.
- Every visual value (color, font, spacing, size, radius, duration) is a token. Missing token: add it first.
- Respect Reduce Motion. Every interactive element is reachable by keyboard and labeled for screen readers.
- 120 frames per second while scrolling: virtualize long lists, never read layout in scroll handlers, animate only `transform` and `opacity`, decode images off the main thread, re-render a row only when its data changes.
- Only one version of each `@types/*` package in `bun.lock`: two versions broke lint across a monorepo once.
