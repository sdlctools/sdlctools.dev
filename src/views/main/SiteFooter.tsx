import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";

import { monospaceOf } from "../../design-system/theme";
import { PRODUCTS, productPath } from "../../data/products";
import { LEGAL_ROUTES } from "../legal/legalPages";
import { En } from "../site/parts";
import { GITHUB_URL, SHOW_ABOUT } from "./siteNav";
import { Wordmark } from "./Wordmark";

/** A column of the footer: a heading and its links, as a named navigation. */
const Column = ({ id, title, children }: { id: string; title: string; children: ReactNode[] }) => (
  <Box component="nav" aria-labelledby={`footer-${id}`}>
    <Typography id={`footer-${id}`} component="h2" sx={(theme) => ({ fontFamily: monospaceOf(theme), fontSize: "0.75rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "text.secondary", mb: 1.5 })}>
      {title}
    </Typography>
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }}>
      {children.map((child, index) => (
        <li key={index}>{child}</li>
      ))}
    </Box>
  </Box>
);

const linkSx = { color: "text.secondary", fontSize: "0.875rem", "&:hover": { color: "text.primary" } } as const;
const Internal = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link component={RouterLink} to={to} underline="none" sx={linkSx}>
    {children}
  </Link>
);
const External = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} target="_blank" rel="noopener" underline="none" sx={linkSx}>
    {children}
  </Link>
);

/**
 * **The site's footer** — the wordmark and the caption, the products, the
 * site's pages, and the brand's places elsewhere; the legal pages too, in a
 * build that has them (`views/legal/legalPages.ts`).
 */
export const SiteFooter = () => {
  const { t } = useTranslation();
  return (
    <Box component="footer" data-testid="site-footer" sx={{ borderBlockStart: "1px solid", borderColor: "divider", mt: "auto" }}>
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, sm: 3, md: 4 }, py: { xs: 5, md: 7 } }}>
        <Box sx={{ display: "grid", gap: 4, gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", md: "minmax(0, 2fr) repeat(3, minmax(0, 1fr))" } }}>
          <Stack spacing={1.5} sx={{ alignItems: "flex-start" }}>
            <Wordmark size={24} />
            <Typography variant="body2" sx={{ color: "text.secondary", maxWidth: 320 }}>
              <span lang="en" dir="ltr">
                {t("app.caption")}
              </span>
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", maxWidth: 320 }}>
              {t("footer.madeBy")}
            </Typography>
          </Stack>
          <Column id="products" title={t("footer.products")}>
            {PRODUCTS.map((product) => (
              <Internal key={product.id} to={productPath(product)}>
                <En>{product.name}</En>
              </Internal>
            ))}
          </Column>
          <Column id="site" title={t("footer.site")}>
            {[
              <Internal key="products" to="/products">{t("nav.products")}</Internal>,
              <Internal key="blog" to="/blog">{t("nav.blog")}</Internal>,
              ...(SHOW_ABOUT ? [<Internal key="about" to="/about">{t("nav.about")}</Internal>] : []),
              <Internal key="settings" to="/settings">{t("shell.settings")}</Internal>,
              ...LEGAL_ROUTES.map(({ page, path, title }) => (
                <Internal key={page} to={path}>
                  {t(title)}
                </Internal>
              )),
            ]}
          </Column>
          <Column id="elsewhere" title={t("footer.elsewhere")}>
            {[
              <External key="github" href={GITHUB_URL}>GitHub</External>,
              <External key="marketplace" href="https://sdlctools.github.io/marketplace/">{t("footer.marketplace")}</External>,
              <External key="conversationjs" href="https://conversationjs.dev">conversationjs.dev</External>,
            ]}
          </Column>
        </Box>
      </Box>
    </Box>
  );
};
