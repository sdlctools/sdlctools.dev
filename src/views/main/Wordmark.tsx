import Box from "@mui/material/Box";
import { monospaceOf } from "../../design-system/theme";

/**
 * **The mark**: a prompt, `›_`, on a tile of the brand's accent — the same
 * drawing as the favicon (`public/favicon.svg`). Decoration: the wordmark or
 * a label beside it names the brand.
 */
export const BrandMark = ({ size = 26 }: { size?: number }) => (
    <Box
        aria-hidden
        sx={{
            width: size,
            height: size,
            flexShrink: 0,
            borderRadius: `${Math.round(size * 0.24)}px`,
            display: "grid",
            placeItems: "center",
            bgcolor: "primary.main",
            color: "primary.contrastText",
        }}
    >
        {/* The prompt drawn, not typed: the same in every font (the favicon's paths, without its tile). */}
        <svg viewBox="8 8 48 48" width={size} height={size} focusable="false">
            <path d="M16 20 L29 32 L16 44" fill="none" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="33" y="40.5" width="17" height="6.5" rx="3" fill="currentColor" />
        </svg>
    </Box>
);

/**
 * **The wordmark**: `sdlctools` in the theme's monospace, lower case, after
 * the mark. Always left to right, as a name in Latin letters is. Its text is
 * the brand's name for a screen reader too.
 */
export const Wordmark = ({ size = 26 }: { size?: number }) => (
    <Box component="span" dir="ltr" sx={{ display: "inline-flex", alignItems: "center", gap: `${Math.round(size * 0.38)}px` }}>
        <BrandMark size={size} />
        <Box
            component="span"
            sx={(theme) => ({
                fontFamily: monospaceOf(theme),
                fontWeight: 700,
                fontSize: size * 0.68,
                letterSpacing: "-0.03em",
                lineHeight: 1,
            })}
        >
            sdlctools
        </Box>
    </Box>
);
