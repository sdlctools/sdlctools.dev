import { keyframes } from "@emotion/react";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import { useTranslation } from "react-i18next";

import { paletteVar, seriesColor } from "../../design-system/theme";
import { tint } from "../site/style";

/* The loop's dashes run along it; the terminal's cursor blinks. Both hold still under reduced motion. */
const flow = keyframes({ to: { strokeDashoffset: -20 } });
const blink = keyframes({ "0%, 49%": { opacity: 1 }, "50%, 100%": { opacity: 0 } });

/** The three agents, in the loop's order: where each sits, its series colour, and its mark. */
const AGENTS = [
  // Plan: a list.
  { x: 52, y: 58, slot: 1, mark: "M42 50h4M50 50h12M42 58h4M50 58h12M42 66h4M50 66h8" },
  // Build: </>.
  { x: 388, y: 58, slot: 2, mark: "M382 50l-8 8 8 8M394 50l8 8-8 8" },
  // Review: a check.
  { x: 220, y: 266, slot: 3, mark: "M210 266l6 6 12-12" },
] as const;

/** The loop: plan → build → review → plan, around the terminal. */
const EDGES = ["M82 46Q220 -6 358 46", "M398 88Q424 236 252 264", "M188 264Q16 236 42 88"] as const;

/** The terminal's lines: [x, y, width, colour] — a colour key, or a series slot. */
const LINES: readonly (readonly [number, number, number, string | number])[] = [
  [134, 110, 96, 1],
  [134, 130, 150, "text.secondary"],
  [134, 150, 64, 2],
  [206, 150, 74, "text.secondary"],
  [134, 170, 118, 3],
];

/**
 * **The home hero's illustration**: "built by agents, for agents" drawn — a
 * terminal, and around it three agents, plan, build and review, in a loop.
 * Inline SVG, every colour from the theme (light and dark follow); one image
 * to a screen reader, named by `home.illustration`.
 */
export const HeroIllustration = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const colour = (key: string | number) => (typeof key === "number" ? seriesColor(theme, key) : paletteVar(theme, key));
  const primary = colour("primary.main");
  const line = colour("divider");
  return (
    <Box
      component="svg"
      role="img"
      aria-label={t("home.illustration")}
      data-testid="home-illustration"
      viewBox="0 0 440 300"
      sx={{
        display: "block",
        width: "100%",
        maxWidth: 460,
        height: "auto",
        overflow: "visible",
        "& .flow": { animation: `${flow} 1.2s linear infinite` },
        "& .cursor": { animation: `${blink} 1.1s steps(1) infinite` },
        "@media (prefers-reduced-motion: reduce)": { "& .flow, & .cursor": { animation: "none" } },
      }}
    >
      <defs>
        <marker id="hero-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1L8 5L1 9" fill="none" stroke={colour("text.secondary")} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
        <radialGradient id="hero-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={tint(primary, 0.22)} />
          <stop offset="100%" stopColor={tint(primary, 0)} />
        </radialGradient>
      </defs>

      <ellipse cx="220" cy="142" rx="200" ry="120" fill="url(#hero-glow)" />

      {EDGES.map((d) => (
        <path key={d} className="flow" d={d} fill="none" stroke={colour("text.secondary")} strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="4 6" strokeLinecap="round" markerEnd="url(#hero-arrow)" />
      ))}

      {/* The terminal. */}
      <rect x="100" y="66" width="240" height="150" rx="12" fill={colour("background.paper")} stroke={line} strokeWidth="1.5" />
      <path d="M100 90h240" stroke={line} strokeWidth="1.5" />
      {[118, 131, 144].map((cx) => (
        <circle key={cx} cx={cx} cy="78" r="3.5" fill={line} />
      ))}
      <path d="M118 104l6 6-6 6" fill="none" stroke={primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {LINES.map(([x, y, width, key]) => (
        <rect key={`${x}-${y}`} x={x} y={y - 4} width={width} height="8" rx="4" fill={colour(key)} fillOpacity={typeof key === "number" ? 0.85 : 0.3} />
      ))}
      <path d="M118 188l6 6-6 6" fill="none" stroke={primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect className="cursor" x="134" y="186" width="9" height="16" rx="1.5" fill={primary} />

      {/* The agents. */}
      {AGENTS.map(({ x, y, slot, mark }) => (
        <g key={slot}>
          <circle cx={x} cy={y} r="27" fill={tint(seriesColor(theme, slot), 0.14)} stroke={seriesColor(theme, slot)} strokeWidth="1.75" />
          <path d={mark} fill="none" stroke={seriesColor(theme, slot)} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
    </Box>
  );
};
