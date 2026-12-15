import { beforeAll, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";

import i18n from "../../i18n";
import { expectNoAxeViolations, PAGE_STRUCTURE_RULES } from "../../test/axe";
import { renderApp } from "../../test/renderApp";
import { preloadSessions } from "../../test/sessions";
import { SHOW_ABOUT } from "../main/siteNav";

/* About (`/about`): the story in the maker's words, how the products are made, one issue's three sessions, and where else to look. */

// About is hidden for now (`SHOW_ABOUT`: no route); these come back with it.
describe.skipIf(!SHOW_ABOUT)("About", () => {
  // The player and its logs loaded ahead, so the page never suspends on them (`src/test/sessions.ts`).
  beforeAll(() => preloadSessions("sessions/jira-sdlc/jira-task-assigner.jsonl", "sessions/jira-sdlc/jira-task-executor.jsonl", "sessions/jira-sdlc/jira-task-reviewer.jsonl"));

  it("tells the story in the first person, and how the products are made", async () => {
    renderApp("/about");
    expect(screen.getByRole("heading", { level: 1, name: "A dev house of one." })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("About — sdlctools"));
    const story = within(screen.getByTestId("about-story"));
    expect(story.getByRole("heading", { level: 2, name: "Built by agents, for agents" })).toBeInTheDocument();
    expect(screen.getByTestId("about-story")).toHaveTextContent("I'm a software developer, and sdlctools is my dev house");
    const how = within(screen.getByTestId("about-how"));
    expect(how.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent)).toEqual([
      "I describe the work",
      "An agent plans it",
      "Agents build it",
      "An agent reviews it, I merge it",
    ]);
  });

  it("replays one issue's three sessions, as tabs", async () => {
    renderApp("/about");
    const runs = within(screen.getByTestId("about-runs"));
    expect(runs.getByRole("heading", { level: 2, name: "One issue, three sessions" })).toBeInTheDocument();
    expect(runs.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["Plan", "Implement", "Review"]);
    expect(await runs.findByTestId("session-player", {}, { timeout: 15000 })).toHaveAttribute("data-session", "sessions/jira-sdlc/jira-task-assigner.jsonl");
  });

  it("links to GitHub, the products and the Blog", () => {
    renderApp("/about");
    const elsewhere = within(screen.getByRole("region", { name: "Where to find it" }));
    expect(elsewhere.getByRole("link", { name: "github.com/sdlctools" })).toHaveAttribute("href", "https://github.com/sdlctools");
    expect(elsewhere.getByRole("link", { name: "Every product" })).toHaveAttribute("href", "/products");
    expect(elsewhere.getByRole("link", { name: "The blog" })).toHaveAttribute("href", "/blog");
  });

  it("is in Hebrew under Hebrew", async () => {
    await i18n.changeLanguage("he");
    renderApp("/about");
    expect(screen.getByRole("heading", { level: 1, name: "בית פיתוח של אדם אחד." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "משימה אחת, שלוש שיחות" })).toBeInTheDocument();
  });

  it("has one h1, no skipped heading level, and passes axe's page rules", async () => {
    renderApp("/about");
    await screen.findByTestId("session-player", {}, { timeout: 15000 });
    const levels = screen.getAllByRole("heading").map((heading) => Number(heading.tagName.slice(1)));
    expect(levels.filter((level, index) => index > 0 && level > levels[index - 1] + 1)).toEqual([]);
    await expectNoAxeViolations(document.documentElement, { enable: PAGE_STRUCTURE_RULES });
  });
});
