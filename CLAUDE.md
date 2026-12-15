# sdlctools.dev

The main site of **sdlctools** — "sdlctools: built by agents, for agents" — tools for software work with coding agents, which Claude Code
sessions plan, build and review. (The maker's name and "a dev house of one" appear only on the About page.) The site is the
brand's hub: the story, one showcase page per product (each linking out to the product's own site, docs, repository
and package page), the Lab, and a Blog. Dark and terminal-native by default, after Linear and Vercel; light stays one
click away. Published on GitHub Pages at **https://sdlctools.dev** (`sdlctools/sdlctools.dev`).

Built from `~/projects/react-mui-app-boilerplate-2026` (Vite + React 19 + TypeScript, MUI 9, react-router 8, i18next):
its themes, languages (English and Hebrew, right to left), design system and gallery, MDX Blog (and its dev-only MDX
editor), optional legal pages, SEO head and static prerender are kept; its sidebar shell became a brand site's frame (a
bar on top, a footer), and its templates, example screens and template blocks were removed. The sibling site
`~/projects/sdlctools/sdlctools-marketplace` is the model for the build-time data and the session player.

## The site

| Page | Route | Screen |
| --- | --- | --- |
| Home | `/` | `src/views/home/HomeMain.tsx`: the claim (the real session replayed under it, jira-sdlc's assigner planning CVJ-106, hidden for now: `SHOW_HERO_SESSION`), the products by family, the Lab (hidden for now: `SHOW_LAB`), the maker, the latest articles |
| Products | `/products` | `src/views/products/ProductsMain.tsx`: every product by family, then the Lab (hidden for now: `SHOW_LAB`) |
| A product | `/products/:productId` | `ProductMain.tsx`: what, why, how, its sessions or code, install, its release's facts, its links out |
| About | `/about` | `src/views/about/AboutMain.tsx`: the story in the first person, how the products are made, one issue's three sessions. **Hidden for now** (`SHOW_ABOUT` in `src/views/main/siteNav.ts`): no route, no static page, no link in the bar, footer or home |
| Blog | `/blog/*` | `src/views/blog/`: articles (`posts/`), a guide per product without docs (`guides/`) |
| Settings | `/settings/appearance` | the theme, light/dark, the language |

Dev only, by address: `/dev/design` (the gallery), `/dev/theme-editor`, and under `yarn mdx-editor`, `/dev/mdx-editor`.

## The data

One content file per product, `content/products/<id>.yaml` (strict: unknown keys fail), plus **released facts read at
build time**: `yarn sync` reads sdlctools/plugins at the tag in `products.config.json` (its public tarball, or
`MARKETPLACE_DIR=<checkout>`), npm's registry, PyPI's JSON API and GitHub's latest releases, caches them in
`.cache/` (gitignored), and writes `src/generated/products.ts` (gitignored). It runs before `dev` and `build`; a fetch that fails fails it, naming the URL.
**The tests never read the network**: every `pretest*` runs `yarn sync:fixtures` (the same content, the facts from
`scripts/products/fixtures/`, into `products.fixtures.ts`, which Vitest uses in place of `products.ts`).
`.claude/rules/products.md` is the whole story.

Recorded sessions, `content/sessions/`, are the marketplace site's masked, reviewed copies (`docs/sessions-review.md`).
Never add an unmasked log, and never mask one here: a change goes through the marketplace site first.

## Commands

Yarn classic (1.22); never `npm install` here. Node 24 (the sync is TypeScript run by Node as is).

```bash
yarn              # install
yarn sync         # the released facts → src/generated/products.ts (--refresh: ask npm, PyPI and GitHub again)
yarn dev          # http://localhost:5177 (strictPort: 5173, 5174 and 5176 are other apps')
yarn mdx-editor   # the same, with the MDX editor on
yarn test:run     # every test once (unit, ui, and scripts: the sync, in plain Node), on the fixtures
yarn lint         # oxlint
yarn build        # tsc -b, then vite build (the >500 kB chunk warning is MUI and mermaid; expected)
yarn check:blog-build       # after a build: no draft in dist/, each article body in its own chunk
DEPLOY_TARGET=gh VITE_SITE_URL=https://sdlctools.dev yarn build:static && yarn check:static-build
yarn theme:bootstrap <id>   # a new theme from a registered one
```

After each change, only its own tests (`yarn test:run <its test files>`, or `yarn test:run --changed`), then a local
commit. The whole suite comes at the end of the round, before a push: `yarn test:run`, `yarn lint` and `yarn build`;
after a change to the Blog or the build, `yarn check:blog-build`; after a change to the head or anything a static page
renders, the static build and its check. (The workspace's `AGENTS.md`, *Working*, is the rule.)

## Where the detail is

`.claude/rules/`, each loaded when the work touches its `paths:` — Read one by hand when the question is its subject:

| File | Covers |
| --- | --- |
| [`products.md`](.claude/rules/products.md) | The content files, the sync and its sources, caching and fixtures, what a product page shows, the sessions |
| [`shell-and-navigation.md`](.claude/rules/shell-and-navigation.md) | The site's frame (bar, footer, `frame`), routes and their `handle`, page titles and focus, **adding a page** |
| [`screens.md`](.claude/rules/screens.md) | How a page is written; this site's pages and shared pieces (`views/site/`) |
| [`theming-and-languages.md`](.claude/rules/theming-and-languages.md) | Themes, light/dark, direction and RTL, the language in the URL, the catalogs |
| [`design-system.md`](.claude/rules/design-system.md) | **Use it before writing UI**; tiers, the house rules, the gallery |
| [`blog.md`](.claude/rules/blog.md) | The MDX Blog: format, frontmatter, the pipeline, drafts and the dist check |
| [`static-pages.md`](.claude/rules/static-pages.md) | The head, the static build, the deploy to sdlctools.dev |
| [`legal-pages.md`](.claude/rules/legal-pages.md) | The optional privacy and cookies pages (off unless `SITE_PRIVACY_EMAIL` is set) |
| [`mdx-editor.md`](.claude/rules/mdx-editor.md) | The dev-only MDX editor |
| [`testing.md`](.claude/rules/testing.md) | Vitest's three groups, the helpers, what each test covers |

## Core principles

- **The maker's voice, the brand's frame.** Chrome speaks in the first person where the maker speaks (About, the
  home's lede), and the shell, the mark and the products carry "sdlctools". Never invent figures, customers or quotes:
  a product's claims come from its README and its release.
- **Everything mirrors.** Logical properties only (`paddingInlineStart`, `insetInlineEnd`); direction-bearing icons
  flip by hand.
- **No literal user-facing text.** Chrome is a key in `src/locales/en.ts` *and* `he.ts` (Hebrew is typed as
  `typeof en`). A product's words are English data, shown as written and marked `lang="en"` under Hebrew (`En`).
- **Colours come from the theme** (`sdlctools`, the default: `src/design-system/themes/sdlctools.ts`). A product's
  accent is a theme series colour (`accent: 0–7`), never a hex in a component.
- **One owner for the look**: `AppThemeWithLang`; the colour mode opens dark (`DEFAULT_COLOR_MODE`), the reader's
  choice wins after. `ForceLTR` is the one sanctioned subtree exception.
- **Accessibility is WCAG 2.2 AA**: one `h1` per page, no skipped heading level, axe's page rules in the tests.

## MUI questions: use the mui-mcp server

`useMuiDocs` for the package, then `fetchDocs` with URLs from what it returned. This is MUI 9.

## Verifying in a browser

Check behaviour in Chrome (Claude in Chrome) or a headless Playwright script against `yarn dev` (5177), dark and
light, English and Hebrew; collect console errors as well as screenshots. Stop the server you started.

## Notes

- Storage keys are `sdlctools.*` (`sdlctools.language`, `sdlctools.theme`, `sdlctools.blog.view`) and MUI's
  `mui-mode` for light/dark.
- No demo value shaped like a real secret anywhere (GitHub push protection blocks them): keep the gallery's and the
  fixtures' values obviously fake.
- Never read `~/.config/jira-sdlc/profiles/` or a `.jst/*.local.env`.

## Git

Repo `sdlctools/sdlctools.dev` (private for now), branch `main`. Commit each change locally once its tests pass; push
only when asked.
