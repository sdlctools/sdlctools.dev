---
paths:
  - "content/**"
  - "products.config.json"
  - "scripts/sync-products.ts"
  - "scripts/products/**"
  - "src/data/**"
  - "src/views/products/**"
  - "src/views/home/**"
  - "src/views/site/**"
---

# The products: content files, released facts, the pages

Loaded when you work on a product's content, the sync, the data module or the pages that show products.

## 1. The data flow

```text
content/products/<id>.yaml          the site's words, one file per product (strict YAML, below)
products.config.json                where the plugins are released: { "plugins": { "repo", "ref" } }
        │
yarn sync (scripts/sync-products.ts → scripts/products/sync.ts), before yarn dev and yarn build
        │  released facts, by the source a file names in `release`:
        │    plugins → sdlctools/plugins at the pinned tag: the tarball from codeload.github.com, unpacked once
        │              into .cache/plugins/ (a tag doesn't move), or MARKETPLACE_DIR=<checkout> as it is:
        │              .claude-plugin/marketplace.json, the plugin's plugin.json, its skills/*/SKILL.md frontmatter
        │    npm     → registry.npmjs.org/<name>/latest, per package
        │    pypi    → pypi.org/pypi/<name>/json
        │    github  → api.github.com/repos/<owner>/<name>/releases/latest, and …/repos/<owner>/<name> (its
        │              license); no token (60 calls an hour, the cache asks once a day)
        │  a registry's or GitHub's answer cached in .cache/registry/ for a day (`yarn sync --refresh` asks again)
        ▼
src/generated/products.ts           CATALOG: Catalog (src/data/types.ts), gitignored, written only when it changed
        │
src/data/products.ts                PRODUCTS (by family, then order), LAB (the Lab section's; the section hidden for now, `SHOW_LAB`), productById, productsByFamily
                                    (each family's products, then its Lab cards), versionOf…
```

- **A fetch that fails fails the sync**, naming the URL, whatever a stale cache holds: a build never ships facts it
  could not confirm. Every problem of every file is listed at once (`SyncError`).
- **The tests never read the network.** `yarn sync:fixtures` (run by every `pretest*`) reads the same content with
  the released facts from `scripts/products/fixtures/` (a trimmed copy of sdlctools/plugins v0.11.0's manifests and
  skills' frontmatter; npm's, PyPI's and GitHub's answers, GitHub's as `github/<owner>-<name>.release.json` and
  `.repo.json`) into `src/generated/products.fixtures.ts`; under Vitest, `vite.config.ts` resolves
  `generated/products` to it. So the tests' versions are the fixtures' (jira-sdlc and stack 0.11.0, the tag's,
  @conversationjs/* 0.1.6, dream-cli 0.1.0, cedit 0.3.6, cl10n 0.1.5 (PyPI's markdown-localization), xstate-online-editor v0.1.1 and
  the jira-sdlc web app v0.1.0 (sdlctools/jira-sdlc's release) on GitHub) and don't move when a package is released. Refresh a fixture by hand when its shape changes, not to chase a version.
- `scripts/products/sync.test.ts` (the `scripts` test group, plain Node) covers each source, the cache, and every
  failure, from fixtures and scratch folders.

## 2. A content file — `content/products/<id>.yaml`

The file's name is the product's id and address (`/products/<id>`), kebab-case. Unknown keys fail.

| Key | Released product | Lab card | What |
| --- | --- | --- | --- |
| `name` | required | required | As shown, in English |
| `family` | `web` (web platforms), `javascript` (JS/TS libraries), `python` (Python packages), `plugins` (Claude Code plugins), `skills` (coding assistants skills) | `lab`, or a product family | Its group, its section: what it is. Where it is published shows as its version's badge (`npm \| v0.1.6`, `PyPI \| v0.3.6`), from its release, never written by hand. A file with a `stage` (or `family: lab`) is a Lab card, with no page: in the Lab's own section, or in a family's when it names one (as the jira-sdlc web app was among the web platforms until its release), marked Lab and its stage there too |
| `order` | required | required | Its place in its family (0–999), then by name |
| `accent` | required | required | A theme series colour, 0–7: the product's own accent (decoration and large text only) |
| `tags` | optional | — | Short kebab-case marks, shown as written on its card (beside the version) and in its hero: `[claude]` on the Claude Code plugins, `[marketplace]` on the marketplace. A card with no version shows its tags alone, and its family's name only when it has no tags either |
| `tagline`, `summary` | required | required | One line; a paragraph |
| `why` | required | — | Paragraphs |
| `how` | required | — | Steps, `{ title, text }` each |
| `code` | optional | — | `{ language, text }`: its use, as its README has it |
| `install` | optional | — | Its install lines, one command each, in place of its release's (when its README installs it otherwise, e.g. with a PyPI extra: `pip install markdown-localization[groq]`); captioned "As its README has it" |
| `sessions` | optional | — | `{ path, title, label }` each: a log under `content/sessions/`, the terminal's title, the tab's label |
| `guide` | optional | — | A Blog article's path (`guides/<name>`), for a product with no docs of its own; must exist |
| `links` | optional | optional | `site`, `docs`, `marketplace`, `repo`: https URLs. The package page (`npm`, `pypi`) comes from the release |
| `release` | optional | — | At most one package source: `{ plugins: <plugin> }`, `{ npm: [<package>, …] }` (the first is the one to install) or `{ pypi: <package> }`; and/or `github: <owner/name>`, its repository's latest GitHub release (not with `plugins`: a plugin's release is already the marketplace's tag) |
| `stage` | — | required | `proof-of-concept`, `in-development` or `private` |

The words are **English data**: shown as written, marked `lang="en"` under Hebrew (`En`, `views/site/parts.tsx`).
Never invent a figure, a customer or a quote: every claim comes from the product's README or its release.

**A new product**: its file, its sessions (if any) copied into `content/sessions/` *masked and reviewed*
(`docs/sessions-review.md`), its guide (if any) in `src/views/blog/articles/guides/`. If its release is on npm or
PyPI, add the registry's answer to `scripts/products/fixtures/` (the tests read only fixtures), then `yarn sync`.
**Every product whose repository makes GitHub releases names it** (`release.github`), with its two answers in
`fixtures/github/` (`gh api repos/<owner>/<name>/releases/latest` and `gh api repos/<owner>/<name>`, trimmed to the
fields the sync reads).
The page, the card, the footer's link and the static page follow from the data.

## 3. What a product shows (`views/products/ProductMain.tsx`)

The hero (family, name as the `h1`, tagline, `Released`, version, license, the links out as buttons), the recorded
sessions as tabs (`views/site/Sessions.tsx`: one at a time, lazily — conversationjs and each log are chunks of
their own), what it is and why, how it works, its code, then **Release and links**: the install lines (plugins: the
marketplace's `/plugin marketplace add` and `/plugin install <plugin>@<marketplace>`; npm: `npm install <first>`;
PyPI: `pipx install <name>`; or the content file's own `install` lines), the release's facts (a plugin's version: its `plugin.json`'s as written, else the
marketplace listing's, else the release tag's — from v0.11.0 the manifests name none, so the tag's —, the tag, the license, its skills; npm's packages; PyPI's version and
Python), its latest GitHub release (`GithubReleaseFacts`, `views/products/ReleaseFacts.tsx`: the repository and tag
linked to the release's page, the day it was published; its version and license too when no package gives them), and
the links (and the guide). The version on its card and in its hero is its package's, else its GitHub release's tag
without the `v` (`versionOf`), as a badge naming its registry when it is on npm or PyPI (`VersionBadge`, `registryOf`:
`npm | v0.1.6`; a plugin's or a GitHub-only release's version alone); its license likewise (`licenseOf`). A product with neither release says so.

The home page's hero replays `HERO_SESSION` (`src/data/sessions.ts`): jira-sdlc's assigner planning CVJ-106. It is hidden for now (`SHOW_HERO_SESSION` in `HomeMain.tsx`).

## 4. The sessions — `content/sessions/`

Copies of the sdlctools-marketplace site's masked, reviewed logs (its `content/sessions/`, byte for byte); no other
log is used, and none is masked here. `docs/sessions-review.md` is that review. `src/data/sessions.ts` loads each as a
`?raw` chunk, once. The player (`views/site/SessionPlayer.tsx`): `useTranscriptPlayer` and `Terminal` from
`@conversationjs/react` 0.1.6 (the library's `TranscriptPlayer` has no to-the-end button, and its extra ones only come after
play), `scrollback` on, twice as fast as recorded, played once; its title bar's buttons are the site's: `<<` to the
start, play or pause, `>>` to the end (paused, the whole session shown), each disabled where it already is; its
`--cvj-*` colours from the palette, left to right.
