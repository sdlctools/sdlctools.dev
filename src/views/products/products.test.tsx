import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "../../i18n";
import { LAB, PRODUCTS, productById, productsByFamily } from "../../data/products";
import { expectNoAxeViolations, PAGE_STRUCTURE_RULES } from "../../test/axe";
import { renderApp } from "../../test/renderApp";
import { preloadSessions } from "../../test/sessions";

/*
  The products page and each product's page, over the fixtures' released
  facts (`yarn sync:fixtures`: the plugins at v0.11.0, npm's and PyPI's
  answers in `scripts/products/fixtures/`) and the site's own words
  (`content/products/`).
*/

/** Every step deeper than one level below the heading before it (h1 → h3 skips). */
const skips = () => {
  const levels = screen.getAllByRole("heading").map((heading) => Number(heading.tagName.slice(1)));
  return levels.filter((level, index) => index > 0 && level > levels[index - 1] + 1);
};

/** The page's own content: the footer lists the families too, a heading each. */
const page = () => within(screen.getByRole("main"));

describe("the products page (/products)", () => {
  it("is every released product as a card, by family (the Lab's own section hidden for now)", async () => {
    renderApp("/products");
    expect(screen.getByRole("heading", { level: 1, name: "Everything sdlctools makes" })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("Products — sdlctools"));
    const families = productsByFamily();
    expect(families.map((group) => group.family)).toEqual(["web", "javascript", "python", "plugins", "skills"]);
    for (const { family, products, lab } of families) {
      const section = within(screen.getByTestId(`products-family-${family}`));
      expect(section.getAllByRole("listitem")).toHaveLength(products.length + lab.length);
      for (const product of products) expect(section.getByRole("link", { name: product.name })).toHaveAttribute("href", `/products/${product.id}`);
    }
    // Each section's products in their order, a link each.
    const linksOf = (family: string) => within(screen.getByTestId(`products-family-${family}`)).getAllByRole("link").map((link) => link.getAttribute("href"));
    const web = within(screen.getByTestId("products-family-web"));
    expect(web.getByRole("heading", { level: 2, name: "Web platforms" })).toBeInTheDocument();
    // No count over a section: its name, its line, its cards.
    expect(screen.queryByText(/^\d+ products?$/)).toBeNull();
    expect(linksOf("web")).toEqual(["/products/jira-sdlc-web"]);
    expect(web.queryByText("Lab")).toBeNull();
    expect(linksOf("javascript")).toEqual(["/products/conversationjs", "/products/xstate-online-editor"]);
    expect(linksOf("python")).toEqual(["/products/cedit", "/products/cl10n", "/products/dream-cli"]);
    expect(linksOf("plugins")).toEqual(["/products/jira-sdlc", "/products/stack"]);
    expect(linksOf("skills")).toEqual(["/products/marketplace"]);
    expect(page().getByRole("heading", { level: 2, name: "Coding assistants skills" })).toBeInTheDocument();
    expect(page().getByRole("heading", { level: 2, name: "Claude Code plugins" })).toBeInTheDocument();
    // The Lab's own section is hidden for now (SHOW_LAB); its cards stay in the data.
    expect(LAB.length).toBeGreaterThan(0);
    expect(screen.queryByTestId("products-lab")).toBeNull();
  });

  it("shows each card's version as its release says, none for a product with no release", () => {
    renderApp("/products");
    expect(screen.getByTestId("product-card-stack-version")).toHaveTextContent("v0.11.0");
    // Published on a registry: a badge naming it, then the version; a plugin or a GitHub-only release: the version alone.
    expect(screen.getByTestId("product-card-conversationjs-version")).toHaveTextContent(/^npmv0\.1\.6$/);
    expect(screen.getByTestId("product-card-cedit-version")).toHaveTextContent(/^PyPIv0\.3\.6$/);
    expect(screen.getByTestId("product-card-stack-version")).toHaveTextContent(/^v0\.11\.0$/);
    expect(screen.getByTestId("product-card-xstate-online-editor-version")).toHaveTextContent(/^v0\.1\.1$/);
    expect(page().getByRole("heading", { level: 2, name: "JS/TS libraries" })).toBeInTheDocument();
    expect(page().getByRole("heading", { level: 2, name: "Python packages" })).toBeInTheDocument();
    // The plugins carry their claude tag beside the version.
    expect(screen.getByTestId("product-card-jira-sdlc-tag-claude")).toHaveTextContent("claude");
    expect(screen.getByTestId("product-card-stack-tag-claude")).toHaveTextContent("claude");
    expect(screen.queryByTestId("product-card-cedit-tag-claude")).toBeNull();
    expect(screen.getByTestId("product-card-conversationjs-version")).toHaveTextContent("v0.1.6");
    expect(screen.getByTestId("product-card-dream-cli-version")).toHaveTextContent("v0.1.0");
    expect(screen.getByTestId("product-card-xstate-online-editor-version")).toHaveTextContent("v0.1.1");
    expect(screen.queryByTestId("product-card-marketplace-version")).toBeNull();
    // No version: its tag in its place, not its family's name.
    const marketplace = screen.getByTestId("product-card-marketplace");
    expect(within(marketplace).getByTestId("product-card-marketplace-tag-marketplace")).toHaveTextContent("marketplace");
    expect(marketplace).not.toHaveTextContent("Coding assistants skills");
  });

  it("is in Hebrew under Hebrew, and passes axe's page rules with no skipped heading level", async () => {
    await i18n.changeLanguage("he");
    renderApp("/products");
    expect(screen.getByRole("heading", { level: 1, name: "כל מה ש-sdlctools עושה" })).toBeInTheDocument();
    expect(page().getByRole("heading", { level: 2, name: "פלטפורמות רשת" })).toBeInTheDocument();
    expect(skips()).toEqual([]);
    await expectNoAxeViolations(document.documentElement, { enable: PAGE_STRUCTURE_RULES });
  });
});

describe("a product's page (/products/:id)", () => {
  it.each(PRODUCTS.map((product) => [product.id]))("%s: its name, tagline, what and why, how, release and links; one h1, no skipped level, axe's page rules", async (id) => {
    const product = productById(id)!;
    await preloadSessions(...product.sessions.map((session) => session.path));
    renderApp(`/products/${id}`);
    await screen.findByTestId(`product-${id}`);
    expect(screen.getByRole("heading", { level: 1, name: product.name })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(`${product.name} — Product — sdlctools`));
    expect(screen.getByTestId("product-hero")).toHaveTextContent(product.tagline);
    expect(screen.getByTestId("product-what")).toHaveTextContent(product.summary);
    for (const paragraph of product.why) expect(screen.getByTestId("product-what")).toHaveTextContent(paragraph);
    const how = within(screen.getByTestId("product-how"));
    for (const step of product.how) expect(how.getByRole("heading", { level: 3, name: step.title })).toBeInTheDocument();
    const links = within(screen.getByTestId("product-links")).getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(links).toEqual([...product.links.map((link) => link.url), ...(product.guide === undefined ? [] : [`/blog/${product.guide}`])]);
    if (product.code !== undefined) expect(screen.getByTestId("product-code-block-code").textContent).toContain(product.code.text.split("\n")[0]);
    if (product.sessions.length > 0) expect(await screen.findByTestId("session-player", {}, { timeout: 15000 })).toHaveAttribute("data-session", product.sessions[0].path);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(skips()).toEqual([]);
    await expectNoAxeViolations(document.documentElement, { enable: PAGE_STRUCTURE_RULES });
  });

  it("jira-sdlc: its plugin's release at the marketplace's tag, its skills, the install lines, and its three runs as tabs", async () => {
    const user = userEvent.setup();
    await preloadSessions(...productById("jira-sdlc")!.sessions.map((session) => session.path));
    renderApp("/products/jira-sdlc");
    await screen.findByTestId("product-jira-sdlc");
    expect(screen.getByTestId("product-tag-claude")).toHaveTextContent("claude");
    expect(screen.getByTestId("product-version")).toHaveTextContent("v0.11.0");
    const release = within(screen.getByTestId("product-release"));
    expect(release.getByRole("link", { name: "sdlctools/plugins v0.11.0" })).toHaveAttribute("href", "https://github.com/sdlctools/plugins/releases/tag/v0.11.0");
    expect(release.getByText("Apache-2.0")).toBeInTheDocument();
    expect(within(screen.getByTestId("product-skills")).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "/jira-sdlc:handover",
      "/jira-sdlc:jira-task-assigner",
      "/jira-sdlc:jira-task-executor",
      "/jira-sdlc:jira-task-qa",
      "/jira-sdlc:jira-task-reviewer",
      "/jira-sdlc:jst-install",
      "/jira-sdlc:lead",
    ]);
    expect(screen.getByTestId("product-install")).toHaveTextContent("/plugin marketplace add sdlctools/plugins");
    expect(screen.getByTestId("product-install")).toHaveTextContent("/plugin install jira-sdlc@sdlctools");
    const tabs = within(screen.getByRole("tablist", { name: "Recorded sessions of jira-sdlc" }));
    expect(tabs.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["Plan", "Implement", "Review"]);
    expect(await screen.findByTestId("session-player", {}, { timeout: 15000 })).toHaveAttribute("data-session", "sessions/jira-sdlc/jira-task-assigner.jsonl");
    await user.click(tabs.getByRole("tab", { name: "Review" }));
    await waitFor(() => expect(screen.getByTestId("session-player")).toHaveAttribute("data-session", "sessions/jira-sdlc/jira-task-reviewer.jsonl"));
    expect(tabs.getByRole("tab", { name: "Review" })).toHaveAttribute("aria-selected", "true");
  });

  it("conversationjs: its packages on npm, the first to install, and its code", async () => {
    renderApp("/products/conversationjs");
    await screen.findByTestId("product-conversationjs");
    const packages = within(screen.getByTestId("product-packages"));
    expect(packages.getAllByRole("listitem")).toHaveLength(6);
    expect(packages.getByRole("link", { name: "@conversationjs/react" })).toHaveAttribute("href", "https://www.npmjs.com/package/@conversationjs/react");
    expect(screen.getByTestId("product-install")).toHaveTextContent("npm install @conversationjs/react");
    expect(screen.getByTestId("product-code-block-code")).toHaveTextContent("TranscriptPlayer");
    expect(screen.queryByTestId("product-sessions")).toBeNull();
  });

  it("cedit: its release on PyPI, its own docs, and its guide on the Blog", async () => {
    renderApp("/products/cedit");
    await screen.findByTestId("product-cedit");
    const release = within(screen.getByTestId("product-release"));
    expect(release.getByText("0.3.6")).toBeInTheDocument();
    expect(release.getByText(">=3.10")).toBeInTheDocument();
    // Its GitHub release beside PyPI's: the tag and the day, no second version or license (PyPI gives them).
    const github = within(screen.getByTestId("product-github-release"));
    expect(github.getByRole("link", { name: "sdlctools/cedit v0.3.6" })).toHaveAttribute("href", "https://github.com/sdlctools/cedit/releases/tag/v0.3.6");
    expect(github.getByText("2026-08-14")).toBeInTheDocument();
    expect(github.queryByText("MIT")).toBeNull();
    expect(github.queryByText("Version")).toBeNull();
    expect(screen.getByTestId("product-install")).toHaveTextContent("pipx install cedit");
    expect(within(screen.getByTestId("product-links-hero")).getAllByRole("link").map((link) => link.textContent)).toEqual(["Docs", "Repository", "PyPI"]);
    expect(screen.getByTestId("product-guide")).toHaveAttribute("href", "/blog/guides/cedit");
  });

  it("cl10n: a library on PyPI as markdown-localization, its latest GitHub release beside it, its guide on GitHub", async () => {
    renderApp("/products/cl10n");
    await screen.findByTestId("product-cl10n");
    expect(screen.getByRole("heading", { level: 1, name: "cl10n" })).toBeInTheDocument();
    expect(productsByFamily().find((group) => group.family === "python")?.products.map((product) => product.id)).toEqual(["cedit", "cl10n", "dream-cli"]);
    expect(screen.getByTestId("product-version")).toHaveTextContent("v0.1.5");
    const release = within(screen.getByTestId("product-release"));
    expect(release.getByText(">=3.11")).toBeInTheDocument();
    expect(release.getByText("MIT")).toBeInTheDocument();
    // Its README's install line (a provider's extra), in place of PyPI's default, and said so.
    expect(screen.getByTestId("product-install")).toHaveTextContent("pip install markdown-localization[groq]");
    expect(screen.getByTestId("product-install")).not.toHaveTextContent("pipx");
    expect(screen.getByText("As its README has it:")).toBeInTheDocument();
    expect(within(screen.getByTestId("product-github-release")).getByRole("link", { name: "sdlctools/cl10n v0.1.5" })).toHaveAttribute("href", "https://github.com/sdlctools/cl10n/releases/tag/v0.1.5");
    expect(screen.getByTestId("product-code-block-code")).toHaveTextContent("cl10n plan");
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).toContain("https://github.com/sdlctools/cl10n/blob/main/cl10n/USERGUIDE.md");
    expect(hrefs).toContain("https://github.com/sdlctools/cl10n");
    expect(hrefs.some((href) => href?.includes("sdlctools/markdown-localization"))).toBe(false);
    expect(hrefs).toContain("https://pypi.org/project/markdown-localization/");
  });

  it("the marketplace: a live site with no versioned release, nothing to install", async () => {
    renderApp("/products/marketplace");
    await screen.findByTestId("product-marketplace");
    expect(screen.getByTestId("product-no-release")).toHaveTextContent("No versioned release");
    expect(screen.queryByTestId("product-install")).toBeNull();
    expect(screen.queryByTestId("product-version")).toBeNull();
  });

  it("xstate-online-editor: a library released only on GitHub, its version its latest release's, nothing to install", async () => {
    renderApp("/products/xstate-online-editor");
    await screen.findByTestId("product-xstate-online-editor");
    expect(screen.getByRole("heading", { level: 1, name: "xstate-online-editor" })).toBeInTheDocument();
    expect(productsByFamily().find((group) => group.family === "javascript")?.products.map((product) => product.id)).toEqual(["conversationjs", "xstate-online-editor"]);
    expect(screen.getByTestId("product-version")).toHaveTextContent("v0.1.1");
    expect(within(screen.getByTestId("product-tags")).getByText("Apache-2.0")).toBeInTheDocument();
    expect(screen.getByTestId("product-release-section")).toHaveTextContent("As its latest GitHub release says");
    const github = within(screen.getByTestId("product-github-release"));
    expect(github.getByText("0.1.1")).toBeInTheDocument();
    expect(github.getByRole("link", { name: "sdlctools/xstate-online-editor v0.1.1" })).toHaveAttribute("href", "https://github.com/sdlctools/xstate-online-editor/releases/tag/v0.1.1");
    expect(github.getByText("2026-12-12").closest("time")).toHaveAttribute("datetime", "2026-12-12");
    expect(github.getByText("Apache-2.0")).toBeInTheDocument();
    expect(screen.queryByTestId("product-no-release")).toBeNull();
    expect(screen.queryByTestId("product-install")).toBeNull();
    const hrefs = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(hrefs).toContain("https://sdlctools.github.io/xstate-online-editor/");
    expect(hrefs).toContain("https://github.com/sdlctools/xstate-online-editor");
    expect(screen.getByTestId("product-code-block-code")).toHaveTextContent("yarn local");
  });

  it("the jira-sdlc web app: released with the platform, its version the platform's latest GitHub release", async () => {
    renderApp("/products/jira-sdlc-web");
    await screen.findByTestId("product-jira-sdlc-web");
    expect(screen.getByRole("heading", { level: 1, name: "jira-sdlc web app" })).toBeInTheDocument();
    expect(productsByFamily().find((group) => group.family === "web")?.products.map((product) => product.id)).toEqual(["jira-sdlc-web"]);
    expect(screen.getByTestId("product-version")).toHaveTextContent("v0.1.0");
    expect(within(screen.getByTestId("product-tags")).getByText("Apache-2.0")).toBeInTheDocument();
    const github = within(screen.getByTestId("product-github-release"));
    expect(github.getByRole("link", { name: "sdlctools/jira-sdlc v0.1.0" })).toHaveAttribute("href", "https://github.com/sdlctools/jira-sdlc/releases/tag/v0.1.0");
    expect(github.getByText("2026-12-15").closest("time")).toHaveAttribute("datetime", "2026-12-15");
    expect(screen.queryByTestId("product-no-release")).toBeNull();
    expect(screen.queryByTestId("product-install")).toBeNull();
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toContain("https://github.com/sdlctools/jira-sdlc");
    expect(screen.getByTestId("product-code-block-code")).toHaveTextContent("git clone --recurse-submodules https://github.com/sdlctools/jira-sdlc.git");
  });

  it("is in Hebrew under Hebrew: the chrome translated, the product's words marked as English", async () => {
    await i18n.changeLanguage("he");
    renderApp("/products/dream-cli");
    await screen.findByTestId("product-dream-cli");
    expect(screen.getByRole("heading", { level: 2, name: "איך זה עובד" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "dream-cli" }).querySelector("[lang='en']")).not.toBeNull();
    expect(screen.getByRole("link", { name: "כל המוצרים" })).toHaveAttribute("href", "/products");
  });

  it("is not found for a Lab project, which has no page, or an id no product has — and not to be indexed", async () => {
    for (const id of ["sayit", "nothing-here"]) {
      const { unmount } = renderApp(`/products/${id}`);
      expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
      expect(screen.getByText("There is no product at this address.")).toBeInTheDocument();
      await waitFor(() => expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex"));
      unmount();
    }
  });
});
