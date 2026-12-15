import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";

import { monospaceOf, paletteVar } from "../../design-system/theme";
import { LAB, SHOW_LAB, productsByFamily } from "../../data/products";
import { HERO_SESSION } from "../../data/sessions";
import { asAppLanguage } from "../../i18n";
import { localizedTextOf } from "../../lib/localizedText";
import { latestArticles } from "../blog/articles";
import { useOwnPageHeading } from "../main/pageTitle";
import { SHOW_ABOUT } from "../main/siteNav";
import { HeroIllustration } from "./HeroIllustration";
import { BrandMark } from "../main/Wordmark";
import { InLanguage } from "../shared/InLanguage";
import { CardGrid, LabCard, ProductCard, Section, Wrap } from "../site/parts";
import { tint } from "../site/style";
import { Session } from "../site/Sessions";

/** The hero's replayed session (`HERO_SESSION`), hidden for now: `true` brings it back, caption and link included. */
const SHOW_HERO_SESSION: boolean = false;

/** **The hero**: the claim (the page's `h1`, its second line in the brand's colour), its illustration (`HeroIllustration`), the calls (the products; About's hidden for now: `SHOW_ABOUT`); then, when shown, a real session, wide, on the brand's glow. */
const Hero = () => {
  const { t } = useTranslation();
  useOwnPageHeading();
  return (
    <Box component="section" aria-labelledby="home-heading" data-testid="home-hero" sx={{ position: "relative", isolation: "isolate", overflow: "hidden" }}>
      <Box
        aria-hidden
        sx={(theme) => ({
          position: "absolute",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
          backgroundImage: `radial-gradient(ellipse 70% 55% at 50% -10%, ${tint(paletteVar(theme, "primary.main"), 0.22)}, transparent 70%), linear-gradient(${paletteVar(theme, "divider")} 1px, transparent 1px), linear-gradient(90deg, ${paletteVar(theme, "divider")} 1px, transparent 1px)`,
          backgroundSize: "100% 100%, 64px 64px, 64px 64px",
          maskImage: "linear-gradient(to bottom, black 40%, transparent 85%)",
        })}
      />
      <Wrap sx={{ pt: { xs: 7, md: 12 }, pb: { xs: 6, md: 10 } }}>
        <Box sx={{ display: "grid", gap: { xs: 5, md: 6 }, alignItems: "center", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 1fr)" } }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              id="home-heading"
              component="h1"
              tabIndex={-1}
              sx={{ outline: "none", fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 1.02, fontSize: { xs: "2.75rem", sm: "3.75rem", md: "4.5rem" }, textWrap: "balance" }}
            >
              {t("home.title.lead")}{" "}
              <Box component="span" sx={{ display: "block", color: "primary.main" }}>
                {t("home.title.accent")}
              </Box>
            </Typography>
            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1.5, mt: { xs: 3.5, md: 5 } }}>
              <Button component={RouterLink} to="/products" variant="contained" disableElevation size="large" data-testid="home-products-call">
                {t("home.primary")}
              </Button>
              {SHOW_ABOUT && (
                <Button component={RouterLink} to="/about" variant="outlined" color="inherit" size="large" sx={{ borderColor: "divider" }}>
                  {t("home.secondary")}
                </Button>
              )}
            </Stack>
          </Box>
          <Box sx={{ minWidth: 0, display: "flex", justifyContent: "center" }}>
            <HeroIllustration />
          </Box>
        </Box>
        {SHOW_HERO_SESSION && (
          <Box
            component="figure"
            data-testid="home-session"
            sx={(theme) => ({
              m: 0,
              mt: { xs: 6, md: 9 },
              position: "relative",
              "&::before": {
                content: '""',
                position: "absolute",
                inset: "-8% -4% auto",
                height: "80%",
                zIndex: -1,
                backgroundImage: `radial-gradient(ellipse 50% 50% at 50% 50%, ${tint(paletteVar(theme, "primary.main"), 0.18)}, transparent 70%)`,
              },
            })}
          >
            <Session session={HERO_SESSION} rows={20} />
            <Stack component="figcaption" direction={{ xs: "column", sm: "row" }} sx={{ justifyContent: "space-between", gap: 1, mt: 2 }}>
              <Typography variant="body2" sx={(theme) => ({ color: "text.secondary", fontFamily: monospaceOf(theme), fontSize: "0.8125rem" })}>
                {t("home.session.caption")}
              </Typography>
              <Link component={RouterLink} to="/products/jira-sdlc" underline="hover" variant="body2" sx={{ fontWeight: 600, flexShrink: 0 }}>
                {t("home.session.more")}
              </Link>
            </Stack>
          </Box>
        )}
      </Wrap>
    </Box>
  );
};

/**
 * **The home page** (`/`) — the brand at a glance: the claim and the caption
 * (the real session replayed under them, jira-sdlc's assigner planning issue
 * CVJ-106, is hidden for now: `SHOW_HERO_SESSION`), the product family by
 * family, the Lab, the maker in a line, and the latest articles.
 */
export default function HomeMain() {
  const { t, i18n } = useTranslation();
  const language = asAppLanguage(i18n.language);
  const articles = latestArticles(3);
  return (
    <>
      <Hero />

      <Section id="home-products" eyebrow={t("home.products.eyebrow")} title={t("home.products.title")} intro={t("home.products.intro")} more={{ to: "/products", label: t("home.products.all") }} testId="home-products">
        <Stack spacing={{ xs: 5, md: 7 }} divider={<Divider flexItem aria-hidden data-testid="home-family-divider" />}>
          {productsByFamily().map(({ family, products, lab }) => (
            <Box key={family} sx={{ display: "grid", gap: { xs: 2, md: 4 }, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 3fr)" } }} data-testid={`home-family-${family}`}>
              <Box>
                <Typography component="h3" sx={(theme) => ({ fontFamily: monospaceOf(theme), fontSize: "0.8125rem", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 600, mb: 1 })}>
                  {t(`products.families.${family}`)}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {t(`products.familyText.${family}`)}
                </Typography>
              </Box>
              <CardGrid label={t(`products.families.${family}`)} testId={`home-products-${family}`} columns={products.length + lab.length > 2 ? 3 : 2}>
                {[
                  ...products.map((product) => <ProductCard key={product.id} product={product} headingLevel="h4" />),
                  ...lab.map((project) => <LabCard key={project.id} project={project} headingLevel="h4" />),
                ]}
              </CardGrid>
            </Box>
          ))}
        </Stack>
      </Section>

      {SHOW_LAB && LAB.length > 0 && (
        <Section id="home-lab" eyebrow={t("lab.eyebrow")} title={t("lab.title")} intro={t("lab.intro")} testId="home-lab">
          <CardGrid label={t("lab.title")} testId="home-lab-cards" columns={2}>
            {LAB.map((project) => (
              <LabCard key={project.id} project={project} />
            ))}
          </CardGrid>
        </Section>
      )}

      <Box component="section" aria-labelledby="home-maker-heading" data-testid="home-maker" sx={{ borderBlockStart: "1px solid", borderColor: "divider", bgcolor: "background.sunken" }}>
        <Wrap sx={{ py: { xs: 6, md: 8 } }}>
          <Stack direction={{ xs: "column", md: "row" }} sx={{ gap: { xs: 2.5, md: 5 }, alignItems: { md: "center" } }}>
            <BrandMark size={48} />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography id="home-maker-heading" component="h2" variant="h3" sx={{ mb: 1 }}>
                {t("home.maker.title")}
              </Typography>
              <Typography sx={{ color: "text.secondary", maxWidth: 720, lineHeight: 1.65 }}>{t("home.maker.text")}</Typography>
            </Box>
            {SHOW_ABOUT && (
              <Button component={RouterLink} to="/about" variant="outlined" color="inherit" sx={{ borderColor: "divider", flexShrink: 0, alignSelf: { xs: "flex-start", md: "center" } }}>
                {t("home.maker.link")}
              </Button>
            )}
          </Stack>
        </Wrap>
      </Box>

      {articles.length > 0 && (
        <Section id="home-articles" eyebrow={t("home.articles.eyebrow")} title={t("home.articles.title")} more={{ to: "/blog", label: t("home.articles.all") }} testId="home-articles">
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, borderBlockStart: "1px solid", borderColor: "divider" }}>
            {articles.map((article) => {
              const title = localizedTextOf(article.title, language);
              const summary = localizedTextOf(article.summary, language);
              return (
                <Box component="li" key={article.path} sx={{ borderBlockEnd: "1px solid", borderColor: "divider" }}>
                  <Box sx={{ display: "grid", gap: { xs: 0.5, md: 4 }, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "9rem minmax(0, 1fr)" }, py: 2.5 }}>
                    <Typography variant="body2" sx={(theme) => ({ color: "text.secondary", fontFamily: monospaceOf(theme), fontSize: "0.8125rem", pt: 0.25 })}>
                      {article.date !== undefined && <time dateTime={article.date}>{article.date}</time>}
                    </Typography>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography component="h3" sx={{ fontWeight: 650, fontSize: "1.0625rem" }}>
                        <Link component={RouterLink} to={`/blog/${article.path}`} color="inherit" underline="hover">
                          <InLanguage language={title.language}>{title.text}</InLanguage>
                        </Link>
                      </Typography>
                      <Typography variant="body2" sx={{ color: "text.secondary", mt: 0.5 }}>
                        <InLanguage language={summary.language}>{summary.text}</InLanguage>
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Section>
      )}
    </>
  );
}
