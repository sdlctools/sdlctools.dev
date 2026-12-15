import { beforeAll, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "../../i18n";
import { renderApp } from "../../test/renderApp";
import { preloadSessions } from "../../test/sessions";

/* A recorded session's player (`SessionPlayer.tsx`): its title bar's buttons, << to the start, play or pause, >> to the end. */

const ASSIGNER = "sessions/jira-sdlc/jira-task-assigner.jsonl";

const openPlayer = async () => {
  renderApp("/products/jira-sdlc");
  const player = await screen.findByTestId("session-player", {}, { timeout: 15000 });
  expect(player).toHaveAttribute("data-session", ASSIGNER);
  return within(player);
};

const shown = () => screen.getByTestId("session-player").textContent?.length ?? 0;

describe("the session player", () => {
  beforeAll(() => preloadSessions(ASSIGNER));

  it("has to the start, play or pause, and to the end, in that order", async () => {
    const player = await openPlayer();
    expect(player.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual(["To the start", "Pause", "To the end"]);
  });

  it("jumps to the end, paused there with the whole session shown, and back to the start", async () => {
    const user = userEvent.setup();
    const player = await openPlayer();
    const toStart = player.getByRole("button", { name: "To the start" });
    const toEnd = player.getByRole("button", { name: "To the end" });
    await user.click(player.getByRole("button", { name: "Pause" }));
    await user.click(toStart);
    await waitFor(() => expect(toStart).toBeDisabled());
    const atStart = shown();

    await user.click(toEnd);
    await waitFor(() => expect(toEnd).toBeDisabled());
    expect(toStart).toBeEnabled();
    expect(shown()).toBeGreaterThan(atStart);
    expect(player.getByRole("button", { name: "Play" })).toBeInTheDocument();
    // The assigner's last words are on screen.
    expect(screen.getByTestId("session-player")).toHaveTextContent(/CVJ-106/);
    const atEnd = shown();

    await user.click(toStart);
    await waitFor(() => expect(toStart).toBeDisabled());
    expect(toEnd).toBeEnabled();
    expect(shown()).toBeLessThan(atEnd);
  });

  it("plays again from the start after the end", async () => {
    const user = userEvent.setup();
    const player = await openPlayer();
    await user.click(player.getByRole("button", { name: "To the end" }));
    await user.click(player.getByRole("button", { name: "Play" }));
    await waitFor(() => expect(player.getByRole("button", { name: "To the end" })).toBeEnabled());
    expect(player.getByRole("button", { name: "Pause" })).toBeInTheDocument();
  });

  it("names the buttons in Hebrew", async () => {
    await i18n.changeLanguage("he");
    const player = await openPlayer();
    expect(player.getByRole("button", { name: "להתחלה" })).toBeInTheDocument();
    expect(player.getByRole("button", { name: "לסוף" })).toBeInTheDocument();
  });
});
