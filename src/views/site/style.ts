import type { Theme } from "@mui/material/styles";

import { seriesColor } from "../../design-system/theme";

/* The colours the site's pieces mix: always the theme's, never a literal. */

/** A colour faded to `opacity`, by `color-mix`: it takes a CSS variable as it is. */
export const tint = (colour: string, opacity: number): string => `color-mix(in srgb, ${colour} ${Math.round(opacity * 100)}%, transparent)`;

/** A product's accent: its series colour in the theme. */
export const accentOf = (theme: Theme, accent: number): string => seriesColor(theme, accent);
