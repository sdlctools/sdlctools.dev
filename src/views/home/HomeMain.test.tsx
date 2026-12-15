import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";

import i18n from "../../i18n";
import { LAB, SHOW_LAB, productsByFamily } from "../../data/products";
import { expectNoAxeViolations, PAGE_STRUCTURE_RULES } from "../../test/axe";
import { SHOW_ABOUT } from "../main/siteNav";
import { renderApp } from "../../test/renderApp";

/* The home page (`/`): the claim (its replayed session hidden for now), the products by family (the Lab's own section hidden for now), the maker (About hidden for now), the latest articles. */

describe("the home page", () => {

  it("is the claim, its illustration, and the call to the products (About's hidden for now)", async () => {
    renderApp("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Built by agents for agents");
    expect(screen.getByTestId("home-hero")).not.toHaveTextContent("sdlctools");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("img", { name: "A terminal, and around it three agents, plan, build and review, working in a loop." })).toBe(screen.getByTestId("home-illustration"));
    expect(screen.getByTestId("home-hero")).not.toHaveTextContent("I build Claude Code plugins");
    expect(screen.getByRole("link", { name: "See the products" })).toHaveAttribute("href", "/products");
    expect(SHOW_ABOUT).toBe(false);
    expect(screen.queryByRole("link", { name: "Read the story" })).toBeNull();
    expect(document.querySelector('a[href="/about"]')).toBeNull();
    await waitFor(() => expect(document.title).toBe("Home — sdlctools"));
  });

  it("hides the replayed session for now: no player, no caption, no link to the three runs", () => {
    renderApp("/");
    expect(screen.queryByTestId("home-session")).toBeNull();
    expect(screen.queryByTestId("session-player")).toBeNull();
    expect(screen.queryByRole("link", { name: "All three runs of CVJ-106" })).toBeNull();
  });

  it("shows the product family by family, each card a link to its page with its version", () => {
    renderApp("/");
    const section = within(screen.getByTestId("home-products"));
    expect(section.getByRole("heading", { level: 2, name: "One family of tools" })).toBeInTheDocument();
    for (const { family, products } of productsByFamily()) {
      const group = within(screen.getByTestId(`home-family-${family}`));
      for (const product of products) expect(group.getByRole("link", { name: product.name })).toHaveAttribute("href", `/products/${product.id}`);
    }
    expect(within(screen.getByTestId("product-card-jira-sdlc")).getByTestId("product-card-jira-sdlc-version")).toHaveTextContent("v0.9.4");
    expect(within(screen.getByTestId("product-card-cedit")).getByTestId("product-card-cedit-version")).toHaveTextContent("v0.3.6");
    expect(section.getByRole("link", { name: "All products" })).toHaveAttribute("href", "/products");
  });

  it("hides the Lab's own section for now, its cards kept in the data", () => {
    renderApp("/");
    expect(SHOW_LAB).toBe(false);
    expect(screen.queryByTestId("home-lab")).toBeNull();
    expect(screen.queryByRole("heading", { name: "In the Lab" })).toBeNull();
    expect(screen.queryByTestId("lab-card-sayit")).toBeNull();
    expect(LAB.map((project) => [project.id, project.stage])).toEqual([["sayit", "proof-of-concept"]]);
  });

  it("shows a Lab project a family names in that family, still marked Lab with its stage", () => {
    renderApp("/");
    const card = within(within(screen.getByTestId("home-family-web")).getByTestId("lab-card-jira-sdlc-web"));
    expect(card.getByText("Lab")).toBeInTheDocument();
    expect(card.getByTestId("lab-card-jira-sdlc-web-stage")).toHaveTextContent("In development");
    expect(card.getByRole("link", { name: "Repository" })).toHaveAttribute("href", "https://github.com/sdlctools/jira-sdlc");
    expect(card.queryByRole("link", { name: "jira-sdlc web app" })).toBeNull();
  });

  it("has the maker in a line (no link to the hidden About), and the latest published articles, never a draft", () => {
    renderApp("/");
    expect(screen.getByTestId("home-maker")).toHaveTextContent("One developer, many agents.");
    expect(within(screen.getByTestId("home-maker")).queryByRole("link")).toBeNull();
    const articles = within(screen.getByTestId("home-articles"));
    const links = articles.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(links).toContain("/blog/posts/introducing-sdlctools");
    expect(links).toContain("/blog");
    expect(links.some((href) => href?.startsWith("/blog/writing-an-article"))).toBe(false);
  });

  it("is in Hebrew under Hebrew, the products' own words marked as English", async () => {
    await i18n.changeLanguage("he");
    renderApp("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("נבנים על ידי סוכנים בשביל סוכנים");
    const card = within(screen.getByTestId("product-card-cedit"));
    expect(card.getByText(/Keeps local adaptations/).closest("[lang='en']")).not.toBeNull();
    // A Lab card's tagline and summary are one English run, so a right-to-left paragraph doesn't reorder them.
    const lab = within(screen.getByTestId("lab-card-jira-sdlc-web")).getByText(/^The control plane for every jira-sdlc project\. A read model/);
    expect(lab).toHaveAttribute("lang", "en");
  });

  it("has one h1, no skipped heading level, and passes axe's page rules", async () => {
    renderApp("/");
    const levels = screen.getAllByRole("heading").map((heading) => Number(heading.tagName.slice(1)));
    const skips = levels.filter((level, index) => index > 0 && level > levels[index - 1] + 1);
    expect(skips).toEqual([]);
    await expectNoAxeViolations(document.documentElement, { enable: PAGE_STRUCTURE_RULES });
  });
});
