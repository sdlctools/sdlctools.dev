import { loadSession } from "../data/sessions";

/**
 * **A recorded session's player, loaded ahead** — the player's module and the
 * logs, before the page that plays them is rendered, so it renders the
 * player at once and never suspends. (Suspended in a test, the player waits
 * for a retry that React's test mode holds back for `act` when the log
 * arrives between two assertions; in a browser it simply retries.) The
 * module and each log are loaded once per test file and kept.
 */
export const preloadSessions = async (...paths: string[]): Promise<void> => {
  await import("../views/site/SessionPlayer");
  await Promise.all(paths.map(loadSession));
};
