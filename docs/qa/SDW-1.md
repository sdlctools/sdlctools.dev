# QA plan: SDW-1 — Sites UI fixes vol. 1: product sections, plugins v0.11.0, launch post

## Instance

- N: 8 (`./stack status --instance auto`'s first line in the worktree)
- URLs: sdlctools.dev http://127.0.0.1:23214 · marketplace http://127.0.0.1:23215
- Start: `./stack start --instance auto --kind issue`
- Login: none on loopback

## Setup

1. Nothing to create: every page reads the committed content. In the browser, keep the site in English (the language
   switch in the header reads "English" or shows the English menu), unless a step says Hebrew.

## Steps

| # | Do | Expect | Evidence | Touches |
| -- | -- | -- | -- | -- |
| 1 | open http://127.0.0.1:23214/products | five section headings, top to bottom, exactly: "Web platforms", "JS/TS libraries", "Python packages", "Claude Code plugins", "Coding assistants skills" | screenshot | `src/views/products/`, `src/data/`, `src/locales/` |
| 2 | on the same page, read each section's cards | Web platforms: "jira-sdlc web app" · JS/TS libraries: "conversationjs", "xstate-online-editor" · Python packages: "cedit", "cl10n", "dream-cli" · Claude Code plugins: "jira-sdlc", "stack" · Coding assistants skills: "sdlctools marketplace" | screenshot | `content/products/`, `src/views/products/` |
| 3 | on the same page, look above and beside each section heading, and scroll to the bottom | no product count ("N products") anywhere; no "In the Lab" section and no "sayit" card; no "sdlctools skills" card | screenshot | `src/views/products/`, `src/data/products.ts` |
| 4 | open http://127.0.0.1:23214/products/cl10n | a product page whose heading reads "cl10n" (not "There is no product at this address.") | screenshot | `content/products/cl10n.yaml`, `src/views/products/` |
| 5 | open http://127.0.0.1:23214/products/xstate-online-editor | a product page whose heading reads "xstate-online-editor" | screenshot | `content/products/xstate-online-editor.yaml`, `src/views/products/` |
| 6 | open http://127.0.0.1:23214/products/jira-sdlc-web | heading "jira-sdlc web app"; the page shows it released at version 0.1.0 (the text "0.1.0" in its release facts), and a link whose address is https://github.com/sdlctools/jira-sdlc (hover it or read its href) | screenshot | `content/products/jira-sdlc-web.yaml`, `src/views/products/ReleaseFacts.tsx` |
| 7 | open http://127.0.0.1:23214/products/jira-sdlc | the release facts show version "0.11.0" | screenshot | `content/products/jira-sdlc.yaml`, `products.config.json`, `src/views/products/ReleaseFacts.tsx` |
| 8 | open http://127.0.0.1:23214/products/stack | the release facts show version "0.11.0" | screenshot | `content/products/stack.yaml`, `products.config.json` |
| 9 | open http://127.0.0.1:23215/plugins/jira-sdlc (the marketplace) | the plugin's version, under its name, reads "v0.11.0" | screenshot | `../marketplace/marketplace.config.json`, `../marketplace/src/` |
| 10 | open http://127.0.0.1:23215/plugins/stack | the plugin's version, under its name, reads "v0.11.0" | screenshot | `../marketplace/marketplace.config.json`, `../marketplace/src/` |
| 11 | open http://127.0.0.1:23214/about | the not-found page: "Page not found" | screenshot | `src/routes.tsx`, `src/views/about/` |
| 12 | open http://127.0.0.1:23214/ and read every link in the top bar, the footer and the page body | no link labelled "About" and none pointing at /about | screenshot | `src/views/main/`, `src/views/home/` |
| 13 | on the home page (http://127.0.0.1:23214/), look at the hero, the first block under the header | an illustration (a drawing, not a terminal) beside the headline; no terminal window replaying a session in the hero | screenshot | `src/views/home/HomeMain.tsx`, `src/views/home/HeroIllustration*` |
| 14 | open http://127.0.0.1:23214/products/jira-sdlc and scroll to its first session player (a terminal window) | exactly three buttons in its title bar, in this order: "To the start" (<<), "Play" or "Pause", "To the end" (>>); hover each to read its label | screenshot | `src/views/site/SessionPlayer.tsx` |
| 15 | in that player, click "To the end" | the replay stops at its end, the whole session is on screen, and "To the end" is disabled | screenshot | `src/views/site/SessionPlayer.tsx` |
| 16 | in that player, click "To the start" | the replay is back at its start, and "To the start" is disabled until it moves | screenshot | `src/views/site/SessionPlayer.tsx` |
| 17 | in that player, click "Play" (or "Pause", whichever shows), then click it again | the first click toggles the replay (it plays, or it pauses), and the button's label switches between "Play" and "Pause" | screenshot | `src/views/site/SessionPlayer.tsx` |
| 18 | open http://127.0.0.1:23214/blog/posts/introducing-sdlctools | under the heading "The products", five bullets beginning, in order: "Web platforms.", "JS/TS libraries.", "Python packages.", "Claude Code plugins.", "Coding assistants skills."; the page's headings are "Built by agents, for agents", "The products", "What comes next", and none reads "The Lab" | screenshot | `src/views/blog/articles/posts/introducing-sdlctools.mdx` |
| 19 | open http://127.0.0.1:23214/he/blog/posts/introducing-sdlctools | the Hebrew post: its products list has five bullets, in the same order as step 18 (the section names in Hebrew), and no heading for the Lab | screenshot | `src/views/blog/articles/posts/introducing-sdlctools.he.mdx` |

## Coverage

| Done when | Steps |
| -- | -- |
| /products shows five sections in this order: Web platforms, JS/TS libraries, Python packages, Claude Code plugins, Coding assistants skills. Each lists the products above, with no count over its section, and the Lab's own section isn't shown. | 1, 2, 3 |
| cl10n and xstate-online-editor have product pages. The jira-sdlc web app's card and page show it as released (v0.1.0), with a link to sdlctools/jira-sdlc. The "sdlctools skills" product is gone. | 2, 3, 4, 5, 6 |
| jira-sdlc and stack show versions read from sdlctools/plugins v0.11.0, on sdlctools.dev and on the marketplace. | 7, 8, 9, 10 |
| /about is the not-found page, and no link to it remains in the bar, the footer or the home. It also isn't prerendered. | 11, 12; not prerendered: none, covered by `yarn build:static` and `yarn check:static-build` (no `dist/about`) |
| The home's hero shows the illustration and no replayed session. | 13 |
| The session player has three buttons, << (to the start), play/pause and >> (to the end), and each works. | 14, 15, 16, 17 |
| "Introducing sdlctools", in English and Hebrew, lists the products under the five sections and has no "The Lab" section. Its tests are updated to match. | 18, 19; its tests: none, covered by `yarn test:run` (`blogPageMeta`, `blogRouteMeta`, `DocumentHead`) |
| .github/workflows/pages.yml builds, checks and deploys on a push to main. | none: not a browser check; read in review, and runs on the first push to main |
| In each member: yarn test:run, yarn lint, yarn build and yarn build:static with its page check pass, plus sdlctools.dev's yarn check:blog-build. | none: covered by those commands (the executor's and the reviewer's runs) |
