import { describe, expect, it, vi } from "vitest";
import { matchRoutes, type RouteObject } from "react-router";

import { PRODUCTS, productPath } from "./data/products";
import { appRoutes } from "./routes";
import { BLOG_FOLDERS } from "./views/blog/articles";
import { SHOW_ABOUT, SITE_NAV } from "./views/main/siteNav";
import { frameOf, titleKeyOf } from "./views/main/routeHandle";

/** Every route, flattened with its path. */
const flatten = (routes: readonly RouteObject[]): RouteObject[] =>
  routes.flatMap((route) => [route, ...flatten(route.children ?? [])]);

const leafOf = (routes: RouteObject[], to: string) => (matchRoutes(routes, to) ?? []).at(-1)?.route.path;
const handlesOf = (to: string) => (matchRoutes(appRoutes, to) ?? []).map((match) => ({ ...match, handle: match.route.handle }) as never);

describe("the route table", () => {
  it("names every page route in its handle", () => {
    // The frame (`SiteLayout`) is a route with children; every other route with an element is a page.
    const screens = flatten(appRoutes).filter((route) => route.element !== undefined && route.children === undefined);
    for (const route of screens) {
      expect((route.handle as { title?: string } | undefined)?.title, route.path ?? "index").toMatch(/^pages\./);
    }
  });

  it("answers every section of the bar, and every product, with its own route, not the not-found one", () => {
    for (const to of [...SITE_NAV.map((item) => item.to), ...PRODUCTS.map(productPath), "/settings"]) {
      expect(leafOf(appRoutes, to), to).not.toBe("*");
      expect(titleKeyOf(handlesOf(to)), to).toBeDefined();
    }
  });

  it("has no About while it is hidden (`SHOW_ABOUT`): its address is the not-found page", () => {
    expect(SHOW_ABOUT).toBe(false);
    expect(leafOf(appRoutes, "/about")).toBe("*");
  });

  it("runs the home, products and product pages edge to edge, and the rest in the content's width", () => {
    for (const to of ["/", "/products", "/products/jira-sdlc"]) expect(frameOf(handlesOf(to)), to).toBe("bleed");
    for (const to of ["/blog", "/settings", "/nowhere"]) expect(frameOf(handlesOf(to)), to).toBe("page");
  });

  it("serves every Blog page by its one route — the folders' pages too", () => {
    const pages = ["/blog", ...BLOG_FOLDERS.map((folder) => `/blog/${folder.path}`)];
    expect(pages).toEqual(expect.arrayContaining(["/blog", "/blog/posts", "/blog/guides"]));
    for (const to of [...pages, "/blog/writing-an-article/draft", "/blog/nowhere"]) expect(leafOf(appRoutes, to), to).toBe("/blog/*");
  });

  it("ends on the not-found catch-all", () => {
    const children = appRoutes[0].children ?? [];
    expect(children[children.length - 1].path).toBe("*");
  });
});

/*
  The MDX editor (`.claude/rules/mdx-editor.md`) is in the table only under
  `yarn mdx-editor` (`VITE_MDX_EDITOR=1`): the modules are loaded afresh with
  the variable set, and without it, so the switch is read as the app reads it.
*/
describe("the MDX editor's routes", () => {
  const load = async (on: boolean) => {
    vi.resetModules();
    vi.stubEnv("VITE_MDX_EDITOR", on ? "1" : "");
    try {
      return (await import("./routes")).appRoutes;
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  };

  it("are there with the switch on — the lobby and the editor, each named, the window's width", async () => {
    const routes = await load(true);
    expect(leafOf(routes, "/dev/mdx-editor")).toBe("/dev/mdx-editor");
    expect(leafOf(routes, "/dev/mdx-editor/edit")).toBe("/dev/mdx-editor/edit");
    const children = routes[0].children ?? [];
    expect(children.filter((route) => route.path?.startsWith("/dev/mdx-editor")).map((route) => route.handle)).toEqual([
      { title: "pages.mdxArticles", frame: "wide" },
      { title: "pages.mdxEditor", frame: "wide" },
    ]);
    expect(children[children.length - 1].path).toBe("*");
  });

  it("are not there without it — plain `yarn dev`: not-found", async () => {
    const routes = await load(false);
    expect(leafOf(routes, "/dev/mdx-editor")).toBe("*");
    expect(leafOf(routes, "/dev/mdx-editor/edit")).toBe("*");
  });
});
