import { useEffect } from "react";
import Box from "@mui/material/Box";
import { Outlet, useLocation, useMatches, useNavigationType } from "react-router";

import { Wrap } from "../site/parts";
import { PageTitleContext } from "./pageTitle";
import { frameOf } from "./routeHandle";
import { useShellCompact } from "./shellCompact";
import { useShellPage } from "./shellPage";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SkipLink } from "./SkipLink";

/**
 * **The site's frame** — every page's: the bar (`SiteHeader`), the page,
 * the footer (`SiteFooter`). No sidebar: the site is a brand's, after
 * Linear's and Vercel's, so the window scrolls and the bar stays on top.
 * What a page owes its reader is the shell's own (`shellPage.tsx`): the
 * title and head, one `h1`, the focus on a navigation, the skip link.
 *
 * A page whose route says `frame: "bleed"` (the home, products, product and
 * About pages) runs edge to edge and keeps its own widths (`Wrap`); every
 * other one (the Blog, Settings, a miss) sits in the content's width with
 * room around it; `"wide"` (the dev-only gallery and editors), the window's
 * width with room around it.
 *
 * A move to another page starts it at its top; the history's Back and
 * Forward leave the browser's own scroll alone.
 */
export const SiteLayout = () => {
    const compact = useShellCompact();
    const { pageStore, head, mainProps, hiddenHeading, focusMain } = useShellPage();
    const frame = frameOf(useMatches());
    const { pathname } = useLocation();
    const navigationType = useNavigationType();
    useEffect(() => {
        if (navigationType !== "POP") window.scrollTo({ top: 0 });
    }, [pathname, navigationType]);

    return (
        <PageTitleContext.Provider value={pageStore}>
            {head}
            <Box data-testid="site-root" sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "background.default", color: "text.primary" }}>
                <SkipLink onSkip={focusMain} />
                <SiteHeader compact={compact} />
                <Box component="main" {...mainProps} data-testid="site-main" data-frame={frame} sx={{ flexGrow: 1, minWidth: 0, outline: "none", display: "flex", flexDirection: "column" }}>
                    {hiddenHeading}
                    {frame === "bleed" ? (
                        <Outlet />
                    ) : frame === "wide" ? (
                        <Box sx={{ px: { xs: 2, md: 3 }, py: { xs: 2, md: 3 }, flexGrow: 1, minWidth: 0 }}>
                            <Outlet />
                        </Box>
                    ) : (
                        <Wrap sx={{ py: { xs: 3, md: 5 }, flexGrow: 1 }}>
                            <Outlet />
                        </Wrap>
                    )}
                </Box>
                <SiteFooter />
            </Box>
        </PageTitleContext.Provider>
    );
};
