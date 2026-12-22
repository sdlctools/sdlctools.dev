---
paths:
  - "src/**/*.test.ts"
  - "src/**/*.test.tsx"
  - "src/test/**"
  - "vite.config.ts"
  - "tsconfig.test.json"
---

# Tests

Loaded when you work on a test, `src/test/` or the Vitest config. The set-up is a trimmed port of the reference app's
(`~/projects/chess-app/chessapp-analyze-v1` on the author's machine: `vite.config.ts` `test`, `src/test/`).

## 1. Running and grouping

Vitest 4 on jsdom, configured in `vite.config.ts` (`test`), with `globals: true` (imports from `vitest` are still
written out). Two projects, split **by file name**, so a test never moves to join one:

| Group | Files | What | Command |
| --- | --- | --- | --- |
| `unit` | `src/**/*.test.ts` | Pure logic: nothing renders | `yarn test:unit` |
| `ui` | `src/**/*.test.tsx` | Components and screens rendered on jsdom | `yarn test:ui` |

`yarn test:run` runs both once — about 2,000 tests in ~15 s — (the gate, with `yarn lint` and `yarn build`); `yarn test` watches;
`yarn test:coverage` adds v8 coverage. A test file sits beside what it tests (`SiteLayout.tsx` → `SiteLayout.test.tsx`).
Test files are type-checked by `tsconfig.test.json` (part of `tsc -b`, so `yarn build` fails on a test's type
error) and excluded from `tsconfig.app.json`.

## 2. What every test starts from — `src/test/setup.ts`

- jest-dom matchers; `asyncUtilTimeout` 5 s (per-test timeout is 20 s in the config).
- i18next initialised (imported, as `main.tsx` does), in English.
- `matchMedia` stubbed: **every query answers no** — a wide window, a light system, no reduced motion. Installed anew
  after each test, so a stub (`stubNarrowViewport`, `stubReducedMotion`) lasts for its own test only.
- `ResizeObserver` stubbed (MUI's autosizing parts construct one).
- After each test: unmount, `vi.restoreAllMocks()`, `localStorage.clear()` (the language, the theme, MUI's colour
  mode), the address back to `/`, the language back to English. So a test that changes any of them needs no cleanup.

## 3. Helpers — `src/test/`

| Helper | Use |
| --- | --- |
| `renderApp(path)` (`renderApp.tsx`) | The real route table under a memory router, in the app's theme: the site's frame and the page. Returns `router` too (`router.state.location.pathname`, `router.navigate`). No language prefix: set the language with `i18n.changeLanguage` before rendering. |
| `expectNoAxeViolations(context, options?)` (`axe.ts`) | Fails on any WCAG 2.2 A/AA violation in `context`. `color-contrast` and `target-size` are off (jsdom paints and lays out nothing). For a whole page pass `document.documentElement` and `{ enable: PAGE_STRUCTURE_RULES }`. |
| `stubNarrowViewport()` (`viewport.ts`) | Every `max-width` query answers yes: the frame is under its breakpoint and the bar's sections are a menu. |
| `stubReducedMotion()` (`reducedMotion.ts`) | `prefers-reduced-motion: reduce` answers yes. |
| `describeTierConventions(…)` (`tierConventions.ts`) | A tier's house rules over its source as text (`design-system.md` §3); a tier whose sections may be empty (the blocks) still runs its registry check. |
| `importSpecifiersOf`, `resolveSpecifier`, `namedImportsOf`, … (`importBoundary.ts`) | A file's imports as text — `from`, side-effect, dynamic and `import.meta.glob` — comments ignored, relative paths resolved: what the boundary tests check (oxlint has no boundary rule). |

To render one component rather than the app, wrap it in `<AppThemeWithLang>` (and a `MemoryRouter` if it links), as
`Sidebar.test.tsx` does.

## 4. What is covered

| File | Covers |
| --- | --- |
| `lib/languagePath.test.ts`, `i18n.test.ts` | The language prefix maths; `asAppLanguage`; the stored language |
| `lib/download.test.ts` | Saving a made file: the anchor clicked and removed, the URL revoked a tick later, a refusal reported not thrown, text and JSON bodies; `fileSlug` (accents, Hebrew, fallback) |
| `locales/locales.test.ts` | Same keys in both catalogs, nothing left untranslated or empty, and every key the bar's sections, the routes' titles, the products' families, stages and links and the themes' names use exists in both |
| `views/main/routeHandle.test.ts` | Title key, screen identity, page title composition; `pageMetaOf`, `descriptionKeyOf`, `preloadMatches` |
| `views/main/documentHead.test.ts`, `DocumentHead.test.tsx`, `staticPages.test.ts` | The document's head (`static-pages.md` §5): the tags with and without `VITE_SITE_URL` (`vi.stubEnv`), through the real routes in both languages; the static pages' list |
| `routes.test.tsx` | Every page route has a `pages.*` title; every section of the bar and every product has its own route; the frames; the Blog's one route; `*` is last; the MDX editor's routes on and off |
| `design-system/themes/registry.test.ts` | The registry's ids, labels, fallbacks, required accessibility colours |
| `design-system/themes/contrast.test.ts` | **Every theme at WCAG AA in light and dark** (`contrast.ts`: text 4.5:1 on page/paper/sunken and on a hovered row, `contrastText` on each palette colour, the focus ring, control border and the eight series colours 3:1; high contrast's series 4.5:1) |
| `design-system/theme/paletteVar.test.ts` | `paletteVar` and `seriesColor`: a CSS variable under the app's theme, the colour under a one-scheme theme, slots wrapping, the fallback; eight distinct series colours per theme and scheme |
| `design-system/theme/ForceLTR.test.tsx` | Under Hebrew the subtree is left to right (theme direction, LTR cache, `dir`) and keeps the outer colour variables; nothing changes under English |
| `design-system/boundary.test.ts` | Nothing in the design system imports the app (`views`, `lib`, `data`, `blocks`, `locales`, `i18n`, the shell) or `react-i18next` (bar the gallery); no pattern in a base component; the router only in `useTableUrlState` and the gallery — probes, then every file |
| `theme/AppThemeWithLang.test.tsx` | Direction, MUI locale and `dir`/`lang` follow the language; the theme choice (stored, unknown ids ignored); reduced motion |
| `theme/LanguageSwitch.test.tsx` | Switching rewrites the address (query and hash kept) and stores the choice; the confirm while work is unsaved |
| `views/main/SiteLayout.test.tsx` | The bar (the wordmark home, the sections and the current one, GitHub, Settings), Hebrew, the menu under the breakpoint and its closing on a navigation; the frame (`bleed` and the content's width), the scroll to the top on a link, the skip link; the footer's products by family, wordmark, pages and links |
| `views/home/HomeMain.test.tsx`, `views/products/products.test.tsx`, `views/about/AboutMain.test.tsx` | Each page whole: its `h1`, sections and links; the replayed sessions (the player, its log, the tabs); every product's page from the data (release facts from the fixtures, install lines, links, the guide); a Lab id is not found and `noindex`; Hebrew with the products' words marked English; no skipped heading level; axe's page rules. They load the player and its logs ahead (`src/test/sessions.ts`) |
| `scripts/products/sync.test.ts` | The products sync (`products.md`), in plain Node from fixtures: the config, every content rule, the plugins from a folder and from a tarball (cached), npm, PyPI, the registry cache (a day, `--refresh`, a stale one never used on a failure), the whole sync in both modes and its failures |
| `lib/articleFrontmatter.test.ts` | The Blog's frontmatter: splitting and joining a file, each key's rule, text vs structural keys, `#` headings, the files held together (translations, folders, redirects); `localizedText` |
| `views/blog/*.test.ts(x)` | The Blog (`blog.md` §7): the manifest plugin on a temp folder, the shipped registry, the list's rows, `blogPageMeta`, the screens (list, cards, article, sections, image, diagram, Hebrew and the English fallback, the route and the bar), and `blogPages.test.tsx` — whole pages in both languages: one `h1`, no skipped heading level, axe page rules |
| `lib/siteOperator.test.ts`, `views/legal/*.test.ts(x)` | The optional legal pages (`legal-pages.md` §4): on / off / half configured, the plugin's fill, the documents held to the code (every stored key named), the pages in both languages through the shell, the About and footer links, and a build without them (mocked `legalPages.ts`) |
| `mdxEditor/*.test.ts(x)`, `views/blog/mdxEditorComponents.test.ts` | The optional MDX editor (`mdx-editor.md` §5): its storage handler on real temp folders (path guard, symlinks, origins, the body cap, behind `node:http`), the compiler step, scroll sync, the metadata edits, deletion plans, the component forms and registry, the lobby and the editor (`fetch` standing in for the storage); `routes.test.tsx` loads the routes with `VITE_MDX_EDITOR` stubbed on and off |
| `views/settings/AppearanceTab.test.tsx` | Redirects to the tab, theme radios (apply, store, reopen), colour mode incl. system, axe |
| `design-system/**/<Name>.test.tsx` | Each of the 131 components (103 base, 28 patterns): its roles and names, keyboard, every variation's prop, its ids, axe — the bulk of the suite |
| `design-system/components/conventions.test.ts`, `patterns/conventions.test.ts` | The house rules over the source, per component (`src/test/tierConventions.ts`, see `design-system.md` §3) — most of the `unit` group's ~1,500 tests |
| `design-system/components/a11y.test.tsx` | The accessibility contract: required names (`@ts-expect-error` cases), announcements, keyboard |
| `design-system/gallery/DesignGallery.test.tsx`, `discover.test.ts` | The gallery: discovery and grouping, the menu tree, landing on the first page, the theme / scheme / direction switches |
| `blocks/auth/**/<Name>.test.tsx` | The `auth` blocks: the sign-in and sign-up forms' fields and their checks (focus, as-typed after the first press), the host's refusal, the optional parts, busy, Hebrew; the provider buttons; the `commerce` blocks (the summary's lines and total in each language, the address's autofill tokens and marks, the card's grouping, codes and checks, the bank transfer); the `marketing` pricing card (its article, price forms, recommended mark, link); the `people` employee form (its fields, checks and focus, busy, Hebrew); the reset dialog's button held until an address, refilled on each opening; axe |
| `blocks/conventions.test.ts`, `families.test.ts`, `boundary.test.ts` | The blocks' house rules (`tierConventions.ts`, fixtures, a row in `blocks.md`); the families registry against its folders (always runs, so the tier passes with no block); no screen, router, API or data import and none of the MUI atoms the design system wraps |
| `design-system/themes/codegen.test.ts`, `bootstrap.test.ts`, `themeBootstrapScript.test.ts` | The theme generator: every theme's file loads back deep-equal and compiles (`test/themeSource.ts`); `yarn theme:bootstrap`'s files over the real registry and catalogs, its refusals, and the script run for real on a temporary copy (`--root`) |
| `views/dev/themeEditor/*.test.ts(x)` | The theme editor: every token of every theme has one field; the draft and its file; the route under both languages, live contrast (badges, captions, go to a failure), the downloaded file loading back as the edited theme, undo/reset, the preview's scheme/direction/charts, the unsaved-work guard, axe |
| `views/dev/design/DesignMain.test.tsx` | The gallery's route: Base, Patterns, then Blocks (hidden while no block has a gallery); a section's and a family's link land on a page; the Blocks tier holds every block's gallery and nothing else |

## 5. Writing a test

- Query by **role and accessible name** (`getByRole("link", { name: "About" })`), as a screen reader would; use
  `getByTestId` only for what has no role (a preview, a container). Names are the English catalog's strings; a
  Hebrew test switches language first and uses Hebrew names.
- Interact with `userEvent.setup()`, not `fireEvent`.
- A new screen gets at least: it renders under its route with its `h1` and page title, its main interaction, and
  `expectNoAxeViolations` over it. Add a Hebrew case when it has its own layout (anything not mirrored by the shell).
- Mock data at the module boundary, not `fetch`: today `data/sampleItems.ts`, later the client in `src/api/`
  (`vi.mock("../../api/<resource>")`); screens never call `fetch` directly, so the module is the seam.
- **jsdom can't check visuals**: no layout, no painting, and MUI's colours and fonts are CSS variables jsdom does not
  resolve (`getComputedStyle` returns `var(...)` or the user-agent default). Colours are covered by `contrast.test.ts`;
  layout, RTL mirroring and fonts are checked in a real browser (`CLAUDE.md`, "Verifying in a browser").
- A contrast failure is fixed in the theme's tokens with the smallest change, never by loosening the check.
