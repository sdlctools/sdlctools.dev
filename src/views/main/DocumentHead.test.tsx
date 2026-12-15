import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";

import i18n from "../../i18n";
import { renderApp } from "../../test/renderApp";
import en from "../../locales/en";
import he from "../../locales/he";

/*
  The document's head, as the shell renders it (`DocumentHead.tsx`, React 19
  hoisting each tag into `<head>`): what every page gets, what a route's
  `handle.meta` adds (the Blog's), in both languages, with and without the
  site's address (`VITE_SITE_URL`).
*/

vi.mock("mermaid", () => ({
  default: { initialize: vi.fn(), parse: vi.fn(async () => ({})), render: vi.fn(async () => ({ svg: "<svg></svg>" })) },
}));

const content = (selector: string): string | null | undefined => document.head.querySelector<HTMLMetaElement>(selector)?.content;
const all = (selector: string): string[] => [...document.head.querySelectorAll<HTMLMetaElement>(selector)].map((tag) => tag.content);
const hrefs = (selector: string) =>
  [...document.head.querySelectorAll<HTMLLinkElement>(selector)].map((link) => [link.hreflang || null, link.getAttribute("href")]);

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the document's head", () => {
  it("gives a screen its route's description, and its name", async () => {
    renderApp("/products");
    await waitFor(() => expect(document.title).toBe("Products — sdlctools"));
    expect(document.head.querySelectorAll("title")).toHaveLength(1);
    expect(content('meta[name="description"]')).toBe(en.products.description);
    expect(content('meta[property="og:type"]')).toBe("website");
    expect(content('meta[property="og:title"]')).toBe("Products");
    expect(content('meta[property="og:site_name"]')).toBe("sdlctools");
    expect(content('meta[property="og:locale"]')).toBe("en_US");
    expect(all('meta[property="og:locale:alternate"]')).toEqual(["he_IL"]);
    expect(content('meta[name="twitter:card"]')).toBe("summary");
    // No site address in the tests: nothing absolute.
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:image"]')).toBeNull();
  });

  it("names the site on the front page, with the site's description", async () => {
    renderApp("/");
    await waitFor(() => expect(content('meta[property="og:title"]')).toBe("sdlctools"));
    expect(document.title).toBe("Home — sdlctools");
    expect(content('meta[name="description"]')).toBe(en.app.description);
  });

  it("describes a product's page from its content: its name and its words", async () => {
    renderApp("/products/cedit");
    await waitFor(() => expect(document.title).toBe("cedit — Product — sdlctools"));
    expect(content('meta[property="og:title"]')).toBe("cedit");
    expect(content('meta[name="description"]')).toMatch(/^Keeps local adaptations of vendored Markdown alive across upstream updates\. A persistent/);
  });

  it("with VITE_SITE_URL, writes the canonical, the alternates and the site's share image, absolute", async () => {
    vi.stubEnv("VITE_SITE_URL", "https://example.org");
    renderApp("/products");
    await waitFor(() => expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://example.org/products/"));
    expect(hrefs('link[rel="alternate"]')).toEqual([
      ["en", "https://example.org/products/"],
      ["he", "https://example.org/he/products/"],
      ["x-default", "https://example.org/products/"],
    ]);
    expect(content('meta[property="og:url"]')).toBe("https://example.org/products/");
    expect(content('meta[property="og:image"]')).toMatch(/^https:\/\/example\.org\/.*default.*\.png(\?.*)?$/);
    expect(content('meta[property="og:image:alt"]')).toBe(en.app.shareImageAlt);
    expect(content('meta[name="twitter:card"]')).toBe("summary_large_image");
  });

  it("describes a Blog article from its frontmatter: title, description, dates, tags and its own image", async () => {
    vi.stubEnv("VITE_SITE_URL", "https://example.org");
    renderApp("/blog/posts/introducing-sdlctools");
    await waitFor(() => expect(document.title).toBe("Introducing sdlctools — Blog — sdlctools"));
    expect(content('meta[name="description"]')).toMatch(/^sdlctools: a web platform, libraries/);
    expect(content('meta[property="og:type"]')).toBe("article");
    expect(content('meta[property="og:title"]')).toBe("Introducing sdlctools");
    expect(content('meta[property="article:published_time"]')).toBe("2026-12-15");
    expect(all('meta[property="article:tag"]')).toEqual(["sdlctools", "agents", "claude-code"]);
    expect(content('meta[property="og:image"]')).toMatch(/^https:\/\/example\.org\/.*cover.*\.png(\?.*)?$/);
    expect(content('meta[property="og:image:alt"]')).toMatch(/^The sdlctools mark/);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://example.org/blog/posts/introducing-sdlctools/");
  });

  it("describes it in Hebrew: the Hebrew words, the Hebrew page's canonical, Hebrew's locale", async () => {
    vi.stubEnv("VITE_SITE_URL", "https://example.org");
    await i18n.changeLanguage("he");
    renderApp("/blog/posts/introducing-sdlctools");
    await waitFor(() => expect(document.title).toBe("היכרות עם sdlctools — בלוג — sdlctools"));
    expect(content('meta[name="description"]')).toMatch(/^sdlctools: פלטפורמת רשת, ספריות/);
    expect(content('meta[property="og:site_name"]')).toBe(he.app.brandText);
    expect(content('meta[property="og:locale"]')).toBe("he_IL");
    expect(content('meta[property="og:image:alt"]')).toMatch(/^הסמל של sdlctools/);
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://example.org/he/blog/posts/introducing-sdlctools/");
  });

  it("gives a Hebrew screen its Hebrew description", async () => {
    await i18n.changeLanguage("he");
    renderApp("/products");
    await waitFor(() => expect(content('meta[name="description"]')).toBe(he.products.description));
  });

  it("points a page not written in Hebrew at its English one, with no alternates", async () => {
    vi.stubEnv("VITE_SITE_URL", "https://example.org");
    await i18n.changeLanguage("he");
    renderApp("/blog/writing-an-article/a-draft");
    expect(await screen.findByRole("heading", { level: 1, name: "A draft" })).toBeInTheDocument();
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://example.org/blog/writing-an-article/a-draft/");
    expect(document.head.querySelectorAll('link[rel="alternate"]')).toHaveLength(0);
  });

  it.each(["/no-such-page", "/blog/no-such-article"])("marks %s, which names nothing, not to index", async (path) => {
    vi.stubEnv("VITE_SITE_URL", "https://example.org");
    renderApp(path);
    await waitFor(() => expect(content('meta[name="robots"]')).toBe("noindex"));
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });
});
