# QA plan: SDW-2 — Footer: products by family over a slim bar, with GitHub the only link out

## Instance

- N: 9 (`./stack status --instance auto`'s first line in the worktree)
- URLs: sdlctools.dev http://127.0.0.1:23216 · marketplace http://127.0.0.1:23217 (not changed, not checked)
- Start: `./stack start --instance auto --kind issue`
- Login: none on loopback

## Setup

1. Nothing to create: the footer reads the committed content. In the browser, keep the site in English (no `/he` in the
   address) unless a step says Hebrew. "The footer" is the block at the very bottom of every page: scroll to it.
   Keep the window about 1400px wide unless a step gives a width.

## Steps

| # | Do | Expect | Evidence | Touches |
| -- | -- | -- | -- | -- |
| 1 | open http://127.0.0.1:23216/blog and read the footer's column headings | five headings, in this order: "Web platforms", "JS/TS libraries", "Python packages", "Claude Code plugins", "Coding assistants skills"; no "Lab" heading | screenshot | `src/views/main/SiteFooter.tsx`, `src/data/`, `src/locales/` |
| 2 | in the same footer, read the links under each heading | Web platforms: "jira-sdlc web app" · JS/TS libraries: "conversationjs", "xstate-online-editor" · Python packages: "cedit", "cl10n", "dream-cli" · Claude Code plugins: "jira-sdlc", "stack" · Coding assistants skills: "sdlctools marketplace"; no "sayit" | screenshot | `src/views/main/SiteFooter.tsx`, `content/products/` |
| 3 | in the same footer, look just before each product's name | a small coloured square beside every one of the nine products | screenshot | `src/views/main/SiteFooter.tsx`, `content/products/` |
| 4 | click the footer's "cedit" link | the address is http://127.0.0.1:23216/products/cedit and the page's heading reads "cedit" | screenshot | `src/views/main/SiteFooter.tsx`, `src/routes.tsx` |
| 5 | make the window 500px wide, open http://127.0.0.1:23216/blog, scroll to the footer | the family columns are two to a row; no product name is cut off and the page does not scroll sideways | screenshot | `src/views/main/SiteFooter.tsx` |
| 6 | make the window 900px wide, look at the footer | the family columns are three to a row | screenshot | `src/views/main/SiteFooter.tsx` |
| 7 | make the window 1400px wide, look at the footer | all five family columns are in one row | screenshot | `src/views/main/SiteFooter.tsx` |
| 8 | at 1400px, look below the product columns | a thin line, then one bar with, from the start side: the "›_ sdlctools" wordmark, the links "Products", "Blog", "Settings" (no "About"), and "GitHub" with its icon at the far end of the bar | screenshot | `src/views/main/SiteFooter.tsx`, `src/views/main/siteNav.ts` |
| 9 | open http://127.0.0.1:23216/products and click the footer's "sdlctools" wordmark | the address is http://127.0.0.1:23216/ (the home page) | screenshot | `src/views/main/SiteFooter.tsx` |
| 10 | read the address of every link in the footer (their href) | only one begins with "http": "GitHub", pointing at https://github.com/sdlctools, with target "_blank"; all the others are paths on this site | a response: the list of the footer's hrefs | `src/views/main/SiteFooter.tsx`, `src/views/main/siteNav.ts` |
| 11 | click the footer's "GitHub" link | a new tab opens for https://github.com/sdlctools; the site's tab stays on its page. Close the new tab | screenshot | `src/views/main/SiteFooter.tsx` |
| 12 | make the window 500px wide, open http://127.0.0.1:23216/blog, look at the footer's bar | the bar is stacked: the wordmark, then the page links, then "GitHub", each below the one before | screenshot | `src/views/main/SiteFooter.tsx` |
| 13 | at 1400px, read the whole footer | no "built by agents, for agents" line, no "Made with Claude Code." line, no "Elsewhere" heading, no link to conversationjs.dev | screenshot | `src/views/main/SiteFooter.tsx`, `src/locales/` |
| 14 | open http://127.0.0.1:23216/he/blog and scroll to the footer | laid out right to left; headings in this order from the right: "פלטפורמות רשת", "ספריות JS/TS", "חבילות Python", "תוספים ל-Claude Code", "סקילים לעוזרי קוד"; the bar's links read "מוצרים", "בלוג", "הגדרות"; "GitHub" at the left end of the bar | screenshot, console | `src/views/main/SiteFooter.tsx`, `src/locales/he.ts` |
| 15 | in the Hebrew footer, inspect the elements holding the product names | each product's name is in English and sits in an element with `lang="en"` | a response: the names and their `lang` | `src/views/main/SiteFooter.tsx`, `src/views/site/parts.tsx` |

## Coverage

| Done when | Steps |
| -- | -- |
| The footer's "Products" navigation lists every product under its family's heading; a family with no product is not listed. Each product links to its page and has a square in its accent colour. | 1, 2, 3, 4 |
| The families are laid out in two columns on the narrowest screens, three from the sm breakpoint, and one per family from lg. | 5, 6, 7 |
| Under a hairline, the bar has the wordmark linking home, the "Site" navigation (Products, Blog, About only when it is shown, and the legal pages in a build that has them) and the GitHub link. | 8, 9; the legal pages' links: none, this instance has no site operator; covered by `src/views/legal/` tests |
| GitHub, shown with its icon and opening in a new tab, is the only link in the footer that leaves the site. From the sm breakpoint it sits at the far end of the bar; below that the bar stacks. | 8, 10, 11, 12 |
| The footer shows no caption ("built by agents, for agents") and no "Made with Claude Code" line. | 13 |
| The footer reads correctly in English and Hebrew; in Hebrew the product names stay marked as English. | 1, 2, 14, 15 |
