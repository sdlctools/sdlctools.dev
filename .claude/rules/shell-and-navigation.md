---
paths:
  - "src/views/main/**"
  - "src/routes.tsx"
  - "src/App.tsx"
---

# The site's frame and the routes

Loaded when you work on `src/views/main/`, `src/routes.tsx` or `src/App.tsx`. The boilerplate's shell had a sidebar
of folders (`~/projects/react-mui-app-boilerplate-2026`, `views/main/Layout.tsx`); this site replaced it with a
brand site's frame, a bar on top and a footer, and kept what a page owes its reader (`shellPage.tsx`).

## 1. The frame — `SiteLayout.tsx`

```text
SkipLink
SiteHeader     sticky, blurred: the wordmark (home) · Products, Blog, About (SITE_NAV, aria-current; About hidden for now: SHOW_ABOUT) ·
               GitHub · language · light/dark · Settings; under `md` (useShellCompact) a menu button opens a
               NavDrawer with the sections, Settings and GitHub, and a navigation closes it
main           #main-content, named by the page's title; the hidden h1 unless the page renders its own
  frame        "bleed": the page alone · "wide": the window's width, padded · default: the content's width (Wrap), padded
SiteFooter     the products by family; under them the wordmark, the site's pages (and the legal pages when on), elsewhere
```

- **The window scrolls**, not `main`. A move to another page starts at its top (`window.scrollTo`, not on the
  history's Back or Forward).
- **`useShellPage()`** (`shellPage.tsx`) is the page's title, head, `h1`, focus on navigation and skip link: §2.
- **The sections** are `SITE_NAV` in `siteNav.ts` (with `GITHUB_URL` and `inSection`, the rule for the current
  section: its page or one under it). A new section is a line there, a route, and its `nav.*` and `pages.*` keys.
- **The mark** is `Wordmark.tsx`: `BrandMark` (the prompt `›_` drawn in SVG on a tile of `primary.main`, the
  favicon's paths) and `Wordmark` (the mark and `sdlctools` in the theme's monospace).

## 2. Routes — `routes.tsx` and `routeHandle.ts`

Every screen route carries `handle: { title: "pages.<name>" }` (a catalog key). The shell turns it into:
- the document title, `"<detail> — <screen> — <app>"` (`pageTitleOf`), rendered as `<title>` (React 19 hoists it);
- the `main` landmark's `aria-label`;
- a visually hidden `<h1>`, unless the screen renders its own (`useOwnPageHeading`, which `ScreenHeader` calls).

The title key is also the **screen's identity** (`screenIdOf`): moving to a route with a different title moves focus
to the new page's `h1` after a tick (so a screen reader announces it); moving between routes with the same title
(Settings tabs) leaves focus alone. Not on first load.

`pageTitle.ts` is a small external store (`useSyncExternalStore`) so a screen can add a record's name
(`usePageTitle(name)`) without re-rendering the shell. Both hooks are no-ops outside the shell.

A handle may also describe the page for the document's head (`static-pages.md` §1): `description` (a catalog key,
else `app.description`), `meta: (match, language) => PageMeta` for a route that serves many pages (the Blog's: its
`title` also leads the page title from the first render), and `preload` (what to load before the app replaces a
pre-rendered page). The shell renders the head with `<DocumentHead>` (`DocumentHead.tsx`).

A handle may also say how the frame holds the page, `frame` (`frameOf`, §1): `"bleed"` for a showcase page that
runs edge to edge and keeps its own widths (home, products, a product, About), `"wide"` for a dev-only screen that
needs the window (the gallery, the theme editor, the MDX editor); absent, the content's width with room around it.

The last child is `path: "*"` → `NotFoundMain`, inside the frame so the bar is still there. Keep it last. A page
whose record isn't there (`/products/<an id no product has>`) renders `NotFoundMain` with its own `message`, and
its `handle.meta` says `index: false`.

Static segments rank above dynamic ones regardless of order.

## 3. One router per language — `App.tsx`

The language is in the URL (see `theming-and-languages.md`), and a router can't change its `basename`, so `routerFor`
(`src/appRouter.ts`) makes a new browser router when the language changes and disposes the old one. `RouterProvider` is keyed on the
language, so screens **remount** on a language switch. That is why the switch asks first while a screen holds unsaved
work (`unsavedWork.ts`).

Links inside the app are written without the prefix (`<Link to="/products">`); the basename adds `/he`.

## 4. Adding a page

1. The screen: `src/views/<module>/<Name>Main.tsx`, its words in both catalogs (`screens.md`). A showcase page
   renders its own `h1` (`useOwnPageHeading`) and its sections with the site's pieces (`views/site/parts.tsx`:
   `Wrap`, `Section`, `Eyebrow`, `CardGrid`, `ProductCard`, `Tag`, `CommandBox`; colours from `views/site/style.ts`).
2. Its route in `routes.tsx`, inside the frame, above the `*`: `handle: { title: "pages.<name>" }`, `frame: "bleed"`
   if it runs edge to edge, `description` if it has its own.
3. In the bar? A line in `SITE_NAV`. In the static build? A line in `src/staticPages.ts`.
4. A test: the page whole — its `h1`, its sections, both languages, no skipped heading level, axe's page rules
   (`testing.md`).
