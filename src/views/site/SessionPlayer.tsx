import { use, type ReactNode } from "react";
import { Terminal, useTranscriptPlayer } from "@conversationjs/react";
import "@conversationjs/react/styles.css";
import Forward5Rounded from "@mui/icons-material/Forward5Rounded";
import PauseRounded from "@mui/icons-material/PauseRounded";
import PlayArrowRounded from "@mui/icons-material/PlayArrowRounded";
import Replay5Rounded from "@mui/icons-material/Replay5Rounded";
import RestartAltRounded from "@mui/icons-material/RestartAltRounded";
import Box from "@mui/material/Box";
import { useTheme, type Theme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";

import { monospaceOf, paletteVar } from "../../design-system/theme";
import { loadSession } from "../../data/sessions";

/** The library's colours from the app's palette, so the window follows light and dark and the theme. */
const terminalColours = (theme: Theme) => {
  const colour = (key: string) => paletteVar(theme, key);
  const tint = (key: string, percent: number) => `color-mix(in srgb, ${colour(key)} ${percent}%, transparent)`;
  return {
    "--cvj-bg": colour("background.paper"),
    "--cvj-titlebar-bg": colour("background.sunken"),
    "--cvj-fg": colour("text.primary"),
    "--cvj-dim": colour("text.secondary"),
    "--cvj-border": colour("divider"),
    "--cvj-accent": colour("warning.main"),
    "--cvj-accent-light": colour("text.primary"),
    "--cvj-success": colour("success.main"),
    "--cvj-error": colour("error.main"),
    "--cvj-prompt-bg": colour("action.selected"),
    "--cvj-add-bg": tint("success.main", 16),
    "--cvj-del-bg": tint("error.main", 16),
    "--cvj-code": colour("primary.main"),
    "--cvj-shadow": theme.shadows[12],
    colorScheme: "inherit",
  };
};

/** A step back or forward: 5 seconds as the reader watches, the player's `speed` times as much of the recording (the icons show the 5: change them with it). */
export const SEEK_STEP_SECONDS = 5;

/** A title-bar button, drawn as the library draws its own (`cvj-button`). */
const TitleButton = ({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) => (
  <button type="button" className="cvj-button" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
    {children}
  </button>
);

/**
 * **A recorded session, replayed** — a real run (masked:
 * `docs/sessions-review.md`) in a terminal by
 * [conversationjs](https://github.com/sdlctools/conversationjs). Loaded with
 * its page (this module and each log are chunks of their own), inside the
 * page's `Suspense`. The window stays left to right, as a terminal is; its
 * rows scroll like a terminal's (`scrollback`: scrolled up, it stays where the
 * reader put it, so a session can be read back while it plays), twice as fast
 * as recorded, played once: it stays on its last screen, and the restart
 * button plays it again; paused and settled under reduced motion (the
 * player's own). The title bar's buttons are this site's, on the library's
 * hook (`useTranscriptPlayer`), so they come in a player's order: play again,
 * back 5 seconds, play or pause, forward 5 seconds (`SEEK_STEP_SECONDS`).
 */
const SessionPlayer = ({ path, title, rows = 18 }: { path: string; title: string; rows?: number }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const log = use(loadSession(path));
  const player = useTranscriptPlayer(log, { speed: 2 });
  const step = SEEK_STEP_SECONDS * 1000 * player.speed;
  const atStart = player.position <= 0;
  const atEnd = player.status === "ended";
  const icon = { fontSize: 16 } as const;
  return (
    <Box
      dir="ltr"
      data-testid="session-player"
      data-session={path}
      sx={{
        minWidth: 0,
        "& .cvj-button:disabled": { opacity: 0.4, cursor: "default", bgcolor: "transparent" },
        "& .cvj-terminal": {
          ...terminalColours(theme),
          "--cvj-font": monospaceOf(theme),
          "--cvj-font-size": { xs: "12px", sm: "13px" },
          "--cvj-radius": "12px",
        },
      }}
    >
      <Terminal
        frame={player.frame}
        title={title}
        rows={rows}
        scrollback
        label={t("session.label", { title })}
        actions={
          <>
            <TitleButton label={t("session.restart")} onClick={player.restart}>
              <RestartAltRounded sx={icon} />
            </TitleButton>
            <TitleButton label={t("session.back", { count: SEEK_STEP_SECONDS })} onClick={() => player.seek(Math.max(0, player.position - step))} disabled={atStart}>
              <Replay5Rounded sx={icon} />
            </TitleButton>
            <TitleButton label={player.playing ? t("session.pause") : t("session.play")} onClick={player.toggle}>
              {player.playing ? <PauseRounded sx={icon} /> : <PlayArrowRounded sx={icon} />}
            </TitleButton>
            <TitleButton label={t("session.forward", { count: SEEK_STEP_SECONDS })} onClick={() => player.seek(Math.min(player.position + step, Math.max(0, player.duration - 1)))} disabled={atEnd}>
              <Forward5Rounded sx={icon} />
            </TitleButton>
          </>
        }
      />
    </Box>
  );
};

export default SessionPlayer;
