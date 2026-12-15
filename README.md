# sdlctools.dev

The main site of **sdlctools**, *built by agents, for agents*: tools for software work with
coding agents. The story, a showcase page per product (jira-sdlc, stack, the marketplace, conversationjs, dream-cli,
cedit, the skills), the Lab, and a Blog. React 19 + TypeScript + Vite, MUI 9, react-router 8, i18next (English and
Hebrew), prerendered to static HTML for GitHub Pages at <https://sdlctools.dev>.

```bash
yarn            # install (Yarn classic, Node 24)
yarn dev        # http://localhost:5177 — runs `yarn sync` first
yarn test:run && yarn lint && yarn build
```

## The products

Each product is one file, `content/products/<id>.yaml`, the site's own words about it:

```yaml
name: cedit
family: tools                 # platform | plugins | libraries | tools | skills, or lab for a Lab card (no page)
tags: [claude]                # optional: short marks on its card and page
order: 1                      # its place in its family
accent: 3                     # a theme series colour, 0–7
tagline: One line.
summary: A paragraph.
why: [Paragraphs.]
how:                          # the steps of "How it works"
  - { title: Snapshot, text: … }
code: { language: bash, text: … }                       # optional
install: ["pip install cedit[extra]"]                   # optional: in place of the release's install line
sessions: [{ path: sessions/…/….jsonl, title: …, label: … }]   # optional: recorded runs to replay
guide: guides/cedit                                     # optional: its guide on the Blog
links: { site: https://…, docs: https://…, marketplace: https://…, repo: https://… }
release: { pypi: cedit, github: sdlctools/cedit }   # or { plugins: jira-sdlc }, or { npm: [...] }; github alone too
```

A Lab card takes `name`, `family`, `stage` (`proof-of-concept`, `in-development` or `private`), `order`, `accent`,
`tagline`, `summary` and optional `links`: with `family: lab` it is in the Lab's own section, with a product family in
that family's (still marked Lab and its stage, and still no page). Unknown keys fail.

**Released facts are read at build time.** `yarn sync` (before `dev` and `build`) reads each product's release from
where it is released — the plugins' manifests in [sdlctools/plugins](https://github.com/sdlctools/plugins) at the tag
in `products.config.json` (the public tarball; `MARKETPLACE_DIR=<checkout>` for a local one), npm's registry, PyPI's
JSON API, and GitHub's API for a repository's latest release — through a cache in `.cache/`, and writes
`src/generated/products.ts`. A source that can't be read fails the
build, naming it. The tests run on fixtures (`scripts/products/fixtures/`, `yarn sync:fixtures`), never the network.

## Recorded sessions

`content/sessions/` holds masked copies of real Claude Code runs (jira-sdlc's assigner, executor and reviewer on
issue CVJ-106; stack's survey and build), copied unchanged from the marketplace site, which masked and reviewed them:
`docs/sessions-review.md`. They play in [conversationjs](https://conversationjs.dev)'s terminal: the home page's hero
is the assigner's run.

## The Blog

MDX files in `src/views/blog/articles/`: `posts/` (the brand's articles), `guides/` (a short guide per product with no
docs of its own). `writing-an-article/` holds the author guides, drafts: in `yarn dev` only. `.claude/rules/blog.md`
has the format.

## Publishing

`.github/workflows/pages.yml`, on a push to `main`: lint, test, `yarn build:static` (with `DEPLOY_TARGET=gh`,
`VITE_SITE_URL=https://sdlctools.dev`), the built pages checked, then deployed. `public/CNAME` names the domain. In the
repository's Settings → Pages, the source must be *GitHub Actions* and the custom domain `sdlctools.dev` (its DNS
pointing at GitHub Pages).

See `CLAUDE.md` and `.claude/rules/` for the rest.
