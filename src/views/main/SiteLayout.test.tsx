import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "../../i18n";
import { PRODUCTS } from "../../data/products";
import { renderApp } from "../../test/renderApp";
import { stubNarrowViewport } from "../../test/viewport";
import { GITHUB_URL, inSection } from "./siteNav";

/* The site's frame (`SiteLayout`): the bar, the page in its frame, the footer — wide and narrow, in both languages. */

const bar = () => within(screen.getByTestId("site-header"));
const barNav = () => within(bar().getByRole("navigation", { name: "Main navigation" }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe("the site's bar", () => {
  it("has the wordmark home, the sections, GitHub, the language, the scheme and Settings", () => {
    renderApp("/products");
    expect(bar().getByTestId("site-home-link")).toHaveAttribute("href", "/");
    expect(bar().getByTestId("site-home-link")).toHaveAccessibleName("sdlctools, home");
    expect(barNav().getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Products", "/products"],
      ["Blog", "/blog"],
    ]);
    expect(barNav().getByRole("link", { name: "Products" })).toHaveAttribute("aria-current", "page");
    expect(barNav().getByRole("link", { name: "Blog" })).not.toHaveAttribute("aria-current");
    // About is hidden for now (`SHOW_ABOUT`).
    expect(barNav().queryByRole("link", { name: "About" })).toBeNull();
    expect(bar().getByRole("link", { name: "sdlctools on GitHub" })).toHaveAttribute("href", GITHUB_URL);
    expect(bar().getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/settings");
    expect(bar().getByRole("button", { name: "Toggle light and dark mode" })).toBeInTheDocument();
  });

  it("keeps a section current on the pages under it", () => {
    expect(inSection("/products/jira-sdlc", "/products")).toBe(true);
    expect(inSection("/products", "/products")).toBe(true);
    expect(inSection("/productsx", "/products")).toBe(false);
    renderApp("/products/cedit");
    expect(barNav().getByRole("link", { name: "Products" })).toHaveAttribute("aria-current", "page");
  });

  it("is in Hebrew under Hebrew, right to left", async () => {
    await i18n.changeLanguage("he");
    renderApp("/products");
    const nav = within(within(screen.getByTestId("site-header")).getByRole("navigation", { name: "ניווט ראשי" }));
    expect(nav.getByRole("link", { name: "מוצרים" })).toHaveAttribute("aria-current", "page");
    await waitFor(() => expect(document.documentElement).toHaveAttribute("dir", "rtl"));
  });

  it("folds the sections into a menu on a narrow window, which a navigation closes", async () => {
    stubNarrowViewport();
    const user = userEvent.setup();
    const { router } = renderApp("/");
    expect(within(screen.getByTestId("site-header")).queryByRole("navigation")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Open the menu" }));
    const menu = await screen.findByTestId("site-menu");
    expect(within(menu).getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/settings");
    await user.click(within(menu).getByRole("link", { name: "Blog" }));
    // The Blog's route is lazy: the address moves once its chunk is in.
    await waitFor(() => expect(router.state.location.pathname).toBe("/blog"));
    await waitFor(() => expect(screen.queryByTestId("site-menu")).toBeNull());
  });
});

describe("the frame", () => {
  it("runs a showcase page edge to edge, and the Blog and Settings in the content's width", async () => {
    const { router } = renderApp("/");
    expect(screen.getByTestId("site-main")).toHaveAttribute("data-frame", "bleed");
    await router.navigate("/settings");
    await waitFor(() => expect(screen.getByTestId("site-main")).toHaveAttribute("data-frame", "page"));
  });

  it("starts a page reached by a link at its top", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { router } = renderApp("/");
    expect(scrollTo).not.toHaveBeenCalled();
    await router.navigate("/products");
    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith({ top: 0 }));
  });

  it("has a skip link to the page's main content, first", () => {
    renderApp("/products");
    const skip = screen.getByTestId("layout-skip-link");
    expect(skip).toHaveTextContent("Skip to main content");
    expect(skip).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
  });
});

describe("the footer", () => {
  it("has every product under its family, the wordmark home, the site's pages (not the hidden About) and the brand elsewhere", () => {
    renderApp("/products");
    const footer = within(screen.getByRole("contentinfo"));
    // The slogan is the home page's own, not repeated on every page.
    expect(footer.queryByText(/built by agents, for agents/)).toBeNull();
    expect(footer.getByRole("link", { name: "sdlctools, home" })).toHaveAttribute("href", "/");
    const products = within(footer.getByRole("navigation", { name: "Products" }));
    expect(products.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(PRODUCTS.map((product) => `/products/${product.id}`));
    const python = within(products.getByRole("list", { name: "Python packages" }));
    expect(python.getAllByRole("link").map((link) => link.textContent)).toEqual(PRODUCTS.filter((product) => product.family === "python").map((product) => product.name));
    const site = within(footer.getByRole("navigation", { name: "Site" }));
    expect(site.getByRole("link", { name: "Blog" })).toHaveAttribute("href", "/blog");
    expect(site.queryByRole("link", { name: "About" })).toBeNull();
    const elsewhere = within(footer.getByRole("navigation", { name: "Elsewhere" }));
    expect(elsewhere.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", GITHUB_URL);
    expect(elsewhere.getByRole("link", { name: "conversationjs.dev" })).toHaveAttribute("href", "https://conversationjs.dev");
  });
});
