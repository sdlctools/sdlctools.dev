import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";

import { productPath, productsByFamily } from "../../data/products";
import { LEGAL_ROUTES } from "../legal/legalPages";
import { En, Wrap } from "../site/parts";
import { accentOf } from "../site/style";
import { GITHUB_URL, SHOW_ABOUT } from "./siteNav";
import { Wordmark } from "./Wordmark";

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

/** Links in a line, wrapping when they must, as a named navigation. */
const LinkRow = ({ label, children }: { label: string; children: ReactNode[] }) => (
  <Box component="nav" aria-label={label}>
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexWrap: "wrap", columnGap: 3, rowGap: 1 }}>
      {children.map((child, index) => (
        <li key={index}>{child}</li>
      ))}
    </Box>
  </Box>
);

/** The families the footer lists: those with a product (a Lab project has no page to link to). */
const FAMILIES = productsByFamily().filter(({ products }) => products.length > 0);

/**
 * **The site's footer** — two bands. The products, a column per family,
 * each with its accent as on its card; under a hairline, the wordmark
 * (home), the site's pages (the legal pages too, in a build that has them:
 * `views/legal/legalPages.ts`) and the brand's places elsewhere.
 */
export const SiteFooter = () => {
  const { t } = useTranslation();
  return (
    <Box component="footer" data-testid="site-footer" sx={{ borderBlockStart: "1px solid", borderColor: "divider", mt: "auto" }}>
      <Wrap sx={{ py: { xs: 5, md: 6 } }}>
        <Box
          component="nav"
          aria-label={t("footer.products")}
          sx={{
            display: "grid",
            columnGap: { xs: 2, sm: 4 },
            rowGap: 4,
            gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(3, minmax(0, 1fr))", lg: `repeat(${FAMILIES.length}, minmax(0, 1fr))` },
          }}
        >
          {FAMILIES.map(({ family, products }) => (
            <div key={family}>
              <Typography id={`footer-${family}`} component="h2" sx={{ fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.5, mb: 1.5 }}>
                {t(`products.families.${family}`)}
              </Typography>
              <Box component="ul" aria-labelledby={`footer-${family}`} sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }}>
                {products.map((product) => (
                  <Box component="li" key={product.id} sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
                    <Box aria-hidden sx={(theme) => ({ width: 7, height: 7, flexShrink: 0, borderRadius: "2px", bgcolor: accentOf(theme, product.accent) })} />
                    <Internal to={productPath(product)}>
                      <En>{product.name}</En>
                    </Internal>
                  </Box>
                ))}
              </Box>
            </div>
          ))}
        </Box>
      </Wrap>
      <Wrap>
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "flex-start", md: "center" },
            columnGap: 5,
            rowGap: 2.5,
            py: 3,
            borderBlockStart: "1px solid",
            borderColor: "divider",
          }}
        >
          <Link component={RouterLink} to="/" underline="none" color="inherit" aria-label={t("nav.home")} sx={{ display: "inline-flex", borderRadius: 1 }}>
            <Wordmark size={24} />
          </Link>
          <LinkRow label={t("footer.site")}>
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
          </LinkRow>
          <Box sx={{ marginInlineStart: { md: "auto" } }}>
            <LinkRow label={t("footer.elsewhere")}>
              {[
                <External key="github" href={GITHUB_URL}>GitHub</External>,
                <External key="marketplace" href="https://sdlctools.github.io/marketplace/">{t("footer.marketplace")}</External>,
                <External key="conversationjs" href="https://conversationjs.dev">conversationjs.dev</External>,
              ]}
            </LinkRow>
          </Box>
        </Box>
      </Wrap>
    </Box>
  );
};
