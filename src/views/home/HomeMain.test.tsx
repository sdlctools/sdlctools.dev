import { beforeAll, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";

import i18n from "../../i18n";
import { LAB, productsByFamily } from "../../data/products";
import { expectNoAxeViolations, PAGE_STRUCTURE_RULES } from "../../test/axe";
import { renderApp } from "../../test/renderApp";
import { preloadSessions } from "../../test/sessions";

/* The home page (`/`): the claim over a replayed session, the products by family, the Lab, the maker, the latest articles. */

describe("the home page", () => {
  // The player and its logs loaded ahead, so the page never suspends on them (`src/test/sessions.ts`).
  beforeAll(() => preloadSessions("sessions/jira-sdlc/jira-task-assigner.jsonl"));

  it("is the claim, the maker in a sentence, and the two calls", async () => {
    renderApp("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Tools for software work with coding agents. Built by agents, for agents.");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByTestId("home-hero")).toHaveTextContent("I'm Valentin Kantor.");
    expect(screen.getByRole("link", { name: "See the products" })).toHaveAttribute("href", "/products");
    expect(screen.getByRole("link", { name: "Read the story" })).toHaveAttribute("href", "/about");
    await waitFor(() => expect(document.title).toBe("Home — sdlctools"));
  });

  it("replays jira-sdlc's assigner planning CVJ-106 in a conversationjs terminal, once, with a restart", async () => {
    renderApp("/");
    const player = await screen.findByTestId("session-player", {}, { timeout: 15000 });
    expect(player).toHaveAttribute("data-session", "sessions/jira-sdlc/jira-task-assigner.jsonl");
    expect(player).toHaveAttribute("dir", "ltr");
    expect(within(player).getByRole("button", { name: /^(Play|Pause)$/ })).toBeInTheDocument();
    const figure = within(screen.getByTestId("home-session"));
    expect(figure.getByText(/jira-sdlc's assigner plans issue CVJ-106/)).toBeInTheDocument();
    expect(figure.getByRole("link", { name: "All three runs of CVJ-106" })).toHaveAttribute("href", "/products/jira-sdlc");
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

  it("shows the Lab: each project marked Lab with its stage, and no page of its own", () => {
    renderApp("/");
    const lab = within(screen.getByTestId("home-lab"));
    for (const project of LAB) {
      const card = within(lab.getByTestId(`lab-card-${project.id}`));
      expect(card.getByText("Lab")).toBeInTheDocument();
      expect(card.queryByRole("link", { name: project.name })).toBeNull();
    }
    expect(within(lab.getByTestId("lab-card-sayit")).getByTestId("lab-card-sayit-stage")).toHaveTextContent("Proof of concept");
    expect(within(lab.getByTestId("lab-card-jira-sdlc-web")).getByTestId("lab-card-jira-sdlc-web-stage")).toHaveTextContent("Private for now");
  });

  it("has the maker in a line, and the latest published articles, never a draft", () => {
    renderApp("/");
    expect(within(screen.getByTestId("home-maker")).getByRole("link", { name: "The story" })).toHaveAttribute("href", "/about");
    const articles = within(screen.getByTestId("home-articles"));
    const links = articles.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(links).toContain("/blog/posts/introducing-sdlctools");
    expect(links).toContain("/blog");
    expect(links.some((href) => href?.startsWith("/blog/writing-an-article"))).toBe(false);
  });

  it("is in Hebrew under Hebrew, the products' own words marked as English", async () => {
    await i18n.changeLanguage("he");
    renderApp("/");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("כלים לעבודת תוכנה עם סוכני קוד.");
    const card = within(screen.getByTestId("product-card-cedit"));
    expect(card.getByText(/Keeps local adaptations/).closest("[lang='en']")).not.toBeNull();
  });

  it("has one h1, no skipped heading level, and passes axe's page rules", async () => {
    renderApp("/");
    await screen.findByTestId("session-player", {}, { timeout: 15000 });
    const levels = screen.getAllByRole("heading").map((heading) => Number(heading.tagName.slice(1)));
    const skips = levels.filter((level, index) => index > 0 && level > levels[index - 1] + 1);
    expect(skips).toEqual([]);
    await expectNoAxeViolations(document.documentElement, { enable: PAGE_STRUCTURE_RULES });
  });
});
