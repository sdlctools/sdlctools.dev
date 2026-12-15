import { seriesSlots } from "./series";
import type { ThemeDefinition } from "./types";

/** The brand's sans: Inter (bundled, `@fontsource-variable/inter`), then the system's. */
const SANS = [
  '"Inter Variable"',
  "Inter",
  "ui-sans-serif",
  "system-ui",
  "-apple-system",
  "BlinkMacSystemFont",
  '"Segoe UI"',
  "sans-serif",
].join(", ");

/** The brand's monospace: JetBrains Mono (bundled), then the machine's. Code, labels, the wordmark. */
const MONO = [
  '"JetBrains Mono Variable"',
  '"JetBrains Mono"',
  "ui-monospace",
  "Menlo",
  "Consolas",
  "monospace",
].join(", ");

/**
 * **sdlctools** — the brand's theme and the site's default. Dark and
 * terminal-native, after Linear and Vercel: a near-black page with hairline
 * dividers, quiet grey text, and one accent — a prompt's mint — for links,
 * focus and the mark. Light keeps the same accent, deepened to AA on paper.
 * The eight series colours are the products' own accents
 * (`content/products/*.yaml`, `accent`), each 3:1 on every surface.
 */
export const sdlctoolsTheme: ThemeDefinition = {
  id: "sdlctools",
  labelKey: "settings.appearance.themes.sdlctools",
  light: {
    contrastThreshold: 4.5,
    primary: { main: "#047857" },
    secondary: { main: "#4f46e5" },
    error: { main: "#c62828" },
    warning: { main: "#9a5b00" },
    info: { main: "#0b6aa2" },
    success: { main: "#047857" },
    background: {
      default: "#fafafa",
      paper: "#ffffff",
      translucent: "rgba(250, 250, 250, 0.82)",
      sunken: "#f1f2f4",
    },
    text: { primary: "#0b0d10", secondary: "#5b616b" },
    divider: "#e3e5e8",
    focusRing: "#047857",
    controlBorder: "#7c838f",
    series: seriesSlots(["#047857", "#2a78d6", "#7c4dde", "#c2410c", "#b45309", "#be185d", "#0e7490", "#4d7c0f"]),
  },
  dark: {
    contrastThreshold: 4.5,
    primary: { main: "#5eead4" },
    secondary: { main: "#a5b4fc" },
    error: { main: "#f87171" },
    warning: { main: "#fbbf24" },
    info: { main: "#7dd3fc" },
    success: { main: "#6ee7b7" },
    background: {
      default: "#08090a",
      paper: "#101114",
      translucent: "rgba(8, 9, 10, 0.78)",
      sunken: "#0c0d0f",
    },
    text: { primary: "#ededef", secondary: "#9a9ea6" },
    divider: "#1f2125",
    focusRing: "#5eead4",
    controlBorder: "#5c616b",
    series: seriesSlots(["#5eead4", "#60a5fa", "#a78bfa", "#fb923c", "#fbbf24", "#f472b6", "#22d3ee", "#a3e635"]),
  },
  focusRingWidth: 2,
  typography: {
    fontFamily: SANS,
    fontFamilyMonospace: MONO,
    h1: { fontSize: "clamp(30px, 4.4vw, 48px)", lineHeight: 1.05, letterSpacing: "-0.035em", fontWeight: 700 },
    h2: { fontSize: 26, letterSpacing: "-0.025em", fontWeight: 700 },
    h3: { fontSize: 19, letterSpacing: "-0.015em", fontWeight: 650 },
    button: { fontWeight: 600, textTransform: "none" },
  },
  shape: { borderRadius: 8 },
  components: {
    buttonRadius: 8,
    outlinedButtonBorder: null,
    selectedRow: { radius: 8, rest: 0.14, hover: 0.22, accent: 0 },
    linkUnderline: "hover",
    chipFontWeight: 600,
  },
};
