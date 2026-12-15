import type { RouteObject } from "react-router";

import { SiteLayout } from "./views/main/SiteLayout";
import NotFoundMain from "./views/main/NotFoundMain";
import HomeMain from "./views/home/HomeMain";
import ProductsMain from "./views/products/ProductsMain";
import ProductMain from "./views/products/ProductMain";
import { productRouteMeta } from "./views/products/productRouteMeta";
import SettingsMain from "./views/settings/SettingsMain";
import AboutMain from "./views/about/AboutMain";
import { LEGAL_ROUTES } from "./views/legal/legalPages";
import { blogRouteMeta, blogRoutePreload } from "./views/blog/blogRouteMeta";
import { SHOW_ABOUT } from "./views/main/siteNav";
import { MDX_EDITOR_ENABLED } from "./mdxEditor/enabled";

/**
 * **The Development section's routes** — dev-only (`yarn dev`), and this
 * array is the whole of the gate: the design gallery, every component of the
 * design system (`docs/design/README.md`) — one splat route, so moving between
 * its pages keeps the gallery (and its switches) mounted — and the theme
 * editor, which writes a theme's file (`design-system/themes/codegen.ts`).
 *
 * Each screen is loaded on demand through the route's own `lazy`, not a
 * static import: with `import.meta.env.DEV` replaced by `false` in a
 * production build there is no reference left, so no chunk is emitted.
 */
const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: "/dev/design/*",
        lazy: async () => ({ Component: (await import("./views/dev/design/DesignMain")).default }),
        // Arriving at the address itself, nothing to show for the frame the screen takes to load.
        hydrateFallbackElement: <></>,
        // A wide screen with a navigation of its own: the window's width.
        handle: { title: "pages.designSystem", frame: "wide" },
      },
      {
        // The theme editor: every token of a theme against a live preview and the contrast report; saves by download.
        path: "/dev/theme-editor",
        lazy: async () => ({ Component: (await import("./views/dev/themeEditor/ThemeEditorMain")).default }),
        hydrateFallbackElement: <></>,
        // Three columns (sections, fields, preview): the window's width.
        handle: { title: "pages.themeEditor", frame: "wide" },
      },
      // The MDX editor (`src/mdxEditor/`, `.claude/rules/mdx-editor.md`): the Blog's files, and an article's MDX beside
      // its live preview, saved through the dev server — only under `yarn mdx-editor` (MDX_EDITOR_ENABLED), not plain `yarn dev`.
      ...(MDX_EDITOR_ENABLED
        ? [
            {
              path: "/dev/mdx-editor",
              lazy: async () => ({ Component: (await import("./mdxEditor/LobbyMain")).default }),
              hydrateFallbackElement: <></>,
              handle: { title: "pages.mdxArticles", frame: "wide" },
            },
            {
              path: "/dev/mdx-editor/edit",
              lazy: async () => ({ Component: (await import("./mdxEditor/EditorMain")).default }),
              hydrateFallbackElement: <></>,
              // Two panes side by side: the window's width.
              handle: { title: "pages.mdxEditor", frame: "wide" },
            },
          ]
        : []),
    ]
  : [];

/**
 * **The optional legal pages' routes** — `/privacy` and `/cookies`, one per
 * entry of `LEGAL_ROUTES` (`views/legal/legalPages.ts`,
 * `.claude/rules/legal-pages.md`), each screen loaded with its route. Only in
 * a build whose site operator is configured: `__LEGAL_PAGES__` is replaced by
 * `false` otherwise, so the `import()` is gone and no chunk is emitted.
 */
const legalRoutes: RouteObject[] = __LEGAL_PAGES__
  ? LEGAL_ROUTES.map(({ page, path, title }) => ({
      path,
      lazy: async () => {
        const { default: LegalMain } = await import("./views/legal/LegalMain");
        return { element: <LegalMain page={page} /> };
      },
      hydrateFallbackElement: <></>,
      handle: { title },
    }))
  : [];

/**
 * **The site's routes** — its frame (`SiteLayout`: the bar, the page, the
 * footer) and every page in it. Each page's route names it in its `handle`
 * (`title`, a `pages.*` catalog key): the frame makes the page title, the
 * `main` landmark's name and the page's `h1` of it (`views/main/routeHandle.ts`);
 * `frame: "bleed"` lets a page run edge to edge. `App.tsx` builds the browser
 * router over this; a test can build a memory router over the same table.
 * A section in the bar is also an entry in `SITE_NAV` (`views/main/SiteHeader.tsx`).
 *
 * The not-found catch-all is last.
 */
export const appRoutes: RouteObject[] = [
  {
    path: "/",
    element: <SiteLayout />,
    children: [
      { index: true, element: <HomeMain />, handle: { title: "pages.home", frame: "bleed" } },
      // The products (`views/products/`, `src/data/products.ts`): every one, and each released one's page. A Lab
      // project has no page. A product's page describes itself to the head from the address (`meta`).
      { path: "/products", element: <ProductsMain />, handle: { title: "pages.products", description: "products.description", frame: "bleed" } },
      { path: "/products/:productId", element: <ProductMain />, handle: { title: "pages.product", meta: productRouteMeta, frame: "bleed" } },
      // About, hidden for now (`SHOW_ABOUT`): without its route, `/about` is the not-found page.
      ...(SHOW_ABOUT ? [{ path: "/about", element: <AboutMain />, handle: { title: "pages.about", description: "about.description", frame: "bleed" } }] : []),
      // The Blog: one route for its index, folders and articles, read off the MDX files (`views/blog/`).
      {
        path: "/blog/*",
        lazy: async () => ({ Component: (await import("./views/blog/BlogMain")).default }),
        // Arriving at the address itself, nothing to show for the frame the screen takes to load.
        hydrateFallbackElement: <></>,
        handle: { title: "pages.blog", meta: blogRouteMeta, preload: blogRoutePreload },
      },
      // The optional legal pages — none unless SITE_PRIVACY_EMAIL is set; see `legalRoutes` above.
      ...legalRoutes,
      // Settings: one tab per segment. `/settings` and an unknown tab land on the first.
      { path: "/settings", element: <SettingsMain />, handle: { title: "pages.settings" } },
      { path: "/settings/:tab", element: <SettingsMain />, handle: { title: "pages.settings" } },
      // The Development section — dev-only; see `devRoutes` above.
      ...devRoutes,
      // `index: false`: no canonical, and `noindex` (`views/main/DocumentHead.tsx`).
      { path: "*", element: <NotFoundMain />, handle: { title: "pages.notFound", meta: () => ({ index: false }) } },
    ],
  },
];
