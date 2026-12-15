import { beforeAll, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import i18n from "../../i18n";
import { renderApp } from "../../test/renderApp";
import { preloadSessions } from "../../test/sessions";

/* A recorded session's player (`SessionPlayer.tsx`): its title bar's buttons, in a player's order, and the steps back and forward. */

const ASSIGNER = "sessions/jira-sdlc/jira-task-assigner.jsonl";

const openPlayer = async () => {
  renderApp("/products/jira-sdlc");
  const player = await screen.findByTestId("session-player", {}, { timeout: 15000 });
  expect(player).toHaveAttribute("data-session", ASSIGNER);
  return within(player);
};

describe("the session player", () => {
  beforeAll(() => preloadSessions(ASSIGNER));

  it("has play again, back, play or pause, and forward, in that order", async () => {
    const player = await openPlayer();
    expect(player.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual([
      "Play again",
      "Back 5 seconds",
      "Pause",
      "Forward 5 seconds",
    ]);
  });

  it("steps forward and back while paused, staying paused, and stops each way at the session's ends", async () => {
    const user = userEvent.setup();
    const player = await openPlayer();
    await user.click(player.getByRole("button", { name: "Pause" }));
    await user.click(player.getByRole("button", { name: "Play again" }));
    const back = player.getByRole("button", { name: "Back 5 seconds" });
    const forward = player.getByRole("button", { name: "Forward 5 seconds" });
    await waitFor(() => expect(back).toBeDisabled());
    const shown = () => screen.getByTestId("session-player").textContent?.length ?? 0;
    const atStart = shown();

    await user.click(forward);
    await waitFor(() => expect(back).toBeEnabled());
    expect(shown()).toBeGreaterThan(atStart);
    expect(player.getByRole("button", { name: "Play" })).toBeInTheDocument();

    await user.click(back);
    await waitFor(() => expect(back).toBeDisabled());

    // The Plan session is about 16 seconds as watched: a few steps reach its end.
    for (let steps = 0; steps < 20 && !forward.hasAttribute("disabled"); steps += 1) await user.click(forward);
    expect(forward).toBeDisabled();
    expect(back).toBeEnabled();
  });

  it("names the steps in Hebrew", async () => {
    await i18n.changeLanguage("he");
    const player = await openPlayer();
    expect(player.getByRole("button", { name: "5 שניות אחורה" })).toBeInTheDocument();
    expect(player.getByRole("button", { name: "5 שניות קדימה" })).toBeInTheDocument();
  });
});
