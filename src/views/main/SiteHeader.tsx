import { useState } from "react";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import GitHubIcon from "@mui/icons-material/GitHub";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import { Link as RouterLink, useLocation } from "react-router";
import { useTranslation } from "react-i18next";

import { NavDrawer } from "../../design-system/components/navigation";
import { IconAction } from "../../design-system/components/toolbars";
import ColorModeIconDropdown from "../../theme/ColorModeIconDropdown";
import LanguageSwitch from "../../theme/LanguageSwitch";
import { GITHUB_URL, inSection, SITE_NAV } from "./siteNav";
import { Wordmark } from "./Wordmark";

const NavLinks = ({ pathname, vertical = false }: { pathname: string; vertical?: boolean }) => {
  const { t } = useTranslation();
  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 0.5 : 0.5 }}>
      {SITE_NAV.map(({ to, labelKey }) => {
        const current = inSection(pathname, to);
        return (
          <li key={to}>
            <Link
              component={RouterLink}
              to={to}
              underline="none"
              aria-current={current ? "page" : undefined}
              data-testid={`site-nav-${to.slice(1)}`}
              sx={{
                display: "block",
                px: vertical ? 2 : 1.25,
                py: vertical ? 1.25 : 0.75,
                borderRadius: 1.5,
                fontSize: vertical ? "1rem" : "0.9375rem",
                fontWeight: current ? 600 : 500,
                color: current ? "text.primary" : "text.secondary",
                "&:hover": { color: "text.primary", bgcolor: "action.hover" },
              }}
            >
              {t(labelKey)}
            </Link>
          </li>
        );
      })}
    </Box>
  );
};

/**
 * **The site's bar** — sticky over a blurred page, a hairline under it: the
 * wordmark (home), the sections (Products, Blog, About; the current one
 * `aria-current`), and at its end GitHub, the language, light / dark and
 * Settings. Under the shell's breakpoint the sections and the rest go into
 * a drawer behind a menu button; the language and the scheme stay.
 */
export const SiteHeader = ({ compact }: { compact: boolean }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  // The drawer closes on a navigation (a new location key) and when the window grows past the breakpoint.
  const [seenKey, setSeenKey] = useState(location.key);
  if (seenKey !== location.key) {
    setSeenKey(location.key);
    if (menuOpen) setMenuOpen(false);
  }
  if (menuOpen && !compact) setMenuOpen(false);
  const onSettings = inSection(location.pathname, "/settings");

  return (
    <Box
      component="header"
      data-testid="site-header"
      sx={(theme) => ({
        position: "sticky",
        top: 0,
        zIndex: theme.zIndex.appBar,
        bgcolor: "background.translucent",
        backdropFilter: "blur(12px)",
        borderBlockEnd: "1px solid",
        borderColor: "divider",
      })}
    >
      <Stack direction="row" sx={{ alignItems: "center", gap: { xs: 1, md: 3 }, maxWidth: 1200, mx: "auto", px: { xs: 2, sm: 3, md: 4 }, minHeight: 60 }}>
        <Link component={RouterLink} to="/" underline="none" color="inherit" data-testid="site-home-link" aria-label={t("nav.home")} sx={{ display: "inline-flex", borderRadius: 1 }}>
          <Wordmark />
        </Link>
        {!compact && (
          <Box component="nav" aria-label={t("nav.ariaLabel")} sx={{ flexGrow: 1 }}>
            <NavLinks pathname={location.pathname} />
          </Box>
        )}
        <Stack direction="row" spacing={compact ? 0.5 : 1} sx={{ alignItems: "center", marginInlineStart: "auto" }}>
          {!compact && (
            <IconAction label={t("nav.github")} link={{ href: GITHUB_URL, target: "_blank", rel: "noopener" }} testId="site-github-link">
              <GitHubIcon fontSize="small" />
            </IconAction>
          )}
          <LanguageSwitch compact={compact} />
          <ColorModeIconDropdown />
          {compact ? (
            <IconAction label={t("shell.openNav")} onClick={() => setMenuOpen(true)} edge="end" testId="site-menu-button">
              <MenuRoundedIcon fontSize="small" />
            </IconAction>
          ) : (
            <IconAction label={t("shell.settings")} link={{ component: RouterLink, to: "/settings" }} color={onSettings ? "primary" : "default"} testId="site-settings-link">
              <SettingsRoundedIcon fontSize="small" />
            </IconAction>
          )}
        </Stack>
      </Stack>
      {compact && (
        <NavDrawer open={menuOpen} onClose={() => setMenuOpen(false)} label={t("nav.ariaLabel")} testId="site-menu" width={300}>
          <Box component="nav" aria-label={t("nav.ariaLabel")} sx={{ p: 1.5, display: "flex", flexDirection: "column", gap: 1 }}>
            <Box sx={{ px: 2, py: 1.5 }}>
              <Wordmark />
            </Box>
            <NavLinks pathname={location.pathname} vertical />
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, borderBlockStart: "1px solid", borderColor: "divider", pt: 1 }}>
              <li>
                <Link component={RouterLink} to="/settings" underline="none" color="text.secondary" sx={{ display: "block", px: 2, py: 1.25 }}>
                  {t("shell.settings")}
                </Link>
              </li>
              <li>
                <Link href={GITHUB_URL} target="_blank" rel="noopener" underline="none" color="text.secondary" sx={{ display: "block", px: 2, py: 1.25 }}>
                  {t("nav.github")}
                </Link>
              </li>
            </Box>
          </Box>
        </NavDrawer>
      )}
    </Box>
  );
};
