import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import type { RouteObject } from "react-router";

import { appRoutes } from "../../routes";
import { renderApp } from "../../test/renderApp";
import { SHOW_ABOUT } from "../main/siteNav";

/*
  A build whose site operator is not configured — a fresh clone, a plain
  local run, a pull request's build — has no legal pages: no route and no
  link. (No chunk either: `__LEGAL_PAGES__` is `false` there, so `routes.tsx`
  has no `import()` of the screen and the manifest no entry of the documents
  — `yarn build` then `yarn check:blog-build` hold `dist/` to that.)
  Vitest's own build has them (`src/test/siteOperator.ts`), so this file
  stands in for one that does not.
*/

vi.mock("./legalPages", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./legalPages")>()),
  LEGAL_PAGES_SHOWN: false,
  LEGAL_ROUTES: [],
}));

const paths = (routes: readonly RouteObject[]): (string | undefined)[] => routes.flatMap((route) => [route.path, ...paths(route.children ?? [])]);

describe("a build with no site operator", () => {
  it("has no /privacy or /cookies route — each is the not-found page", async () => {
    expect(paths(appRoutes)).not.toContain("/privacy");
    expect(paths(appRoutes)).not.toContain("/cookies");
    expect(paths(appRoutes)).toContain("/products");
    renderApp("/privacy");
    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
  });

  it.skipIf(!SHOW_ABOUT)("links to neither from About", () => {
    renderApp("/about");
    expect(screen.queryByTestId("about-legal")).toBeNull();
    expect(screen.queryByRole("link", { name: "Privacy Policy" })).toBeNull();
  });

  it("links to neither from the footer, which keeps its other links", () => {
    renderApp("/products");
    const footer = within(screen.getByRole("contentinfo"));
    expect(footer.queryByRole("link", { name: "Cookies Notice" })).toBeNull();
    expect(footer.queryByRole("link", { name: "Privacy Policy" })).toBeNull();
    expect(within(footer.getByRole("navigation", { name: "Site" })).getByRole("link", { name: "Blog" })).toHaveAttribute("href", "/blog");
  });
});
