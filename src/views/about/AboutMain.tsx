import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";

import { monospaceOf, paletteVar } from "../../design-system/theme";
import { productById } from "../../data/products";
import { LEGAL_ROUTES } from "../legal/legalPages";
import { useOwnPageHeading } from "../main/pageTitle";
import { GITHUB_URL } from "../main/siteNav";
import { Eyebrow, Section, Wrap } from "../site/parts";
import { tint } from "../site/style";
import { SessionTabs } from "../site/Sessions";

const STORY = ["p1", "p2", "p3", "p4"] as const;
const STEPS = ["describe", "plan", "build", "review"] as const;

/**
 * **About** (`/about`) — the story, in the maker's words: a dev house of
 * one, how the products are made (planned, built and reviewed by Claude Code
 * sessions, decided and merged by a person), one change's three sessions
 * replayed, and where else to find the brand.
 */
export default function AboutMain() {
  const { t } = useTranslation();
  useOwnPageHeading();
  const runs = productById("jira-sdlc")?.sessions ?? [];
  return (
    <>
      <Box
        component="section"
        aria-labelledby="about-heading"
        sx={(theme) => ({ backgroundImage: `radial-gradient(ellipse 60% 80% at 20% 0%, ${tint(paletteVar(theme, "primary.main"), 0.12)}, transparent 70%)` })}
      >
        <Wrap sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 5, md: 8 } }}>
          <Eyebrow>{t("about.eyebrow")}</Eyebrow>
          <Typography id="about-heading" component="h1" variant="h1" tabIndex={-1} sx={{ outline: "none", fontSize: { xs: "2.5rem", md: "3.75rem" }, letterSpacing: "-0.04em" }}>
            {t("about.title")}
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 2.5, maxWidth: 700, fontSize: { xs: "1.125rem", md: "1.25rem" }, lineHeight: 1.6 }}>{t("about.lede")}</Typography>
        </Wrap>
      </Box>

      <Section id="about-story" eyebrow={t("about.story.eyebrow")} title={t("about.story.title")} testId="about-story">
        <Stack spacing={2.5} sx={{ maxWidth: 760 }}>
          {STORY.map((paragraph) => (
            <Typography key={paragraph} sx={{ fontSize: "1.0625rem", lineHeight: 1.75 }}>
              {t(`about.story.${paragraph}`)}
            </Typography>
          ))}
        </Stack>
      </Section>

      <Section id="about-how" eyebrow={t("about.how.eyebrow")} title={t("about.how.title")} intro={t("about.how.intro")} testId="about-how">
        <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 2, gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(4, minmax(0, 1fr))" } }}>
          {STEPS.map((step, index) => (
            <Box component="li" key={step} sx={{ p: 3, borderRadius: 3, border: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}>
              <Typography aria-hidden sx={(theme) => ({ fontFamily: monospaceOf(theme), fontSize: "0.8125rem", color: "primary.main", mb: 1.5 })}>
                {String(index + 1).padStart(2, "0")}
              </Typography>
              <Typography component="h3" sx={{ fontWeight: 650, fontSize: "1.0625rem", mb: 1 }}>
                {t(`about.how.steps.${step}.title`)}
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.65 }}>
                {t(`about.how.steps.${step}.text`)}
              </Typography>
            </Box>
          ))}
        </Box>
      </Section>

      {runs.length > 0 && (
        <Section id="about-runs" eyebrow={t("about.runs.eyebrow")} title={t("about.runs.title")} intro={t("about.runs.intro")} testId="about-runs">
          <SessionTabs sessions={runs} label={t("about.runs.tabs")} id="about" />
        </Section>
      )}

      <Section id="about-elsewhere" eyebrow={t("about.elsewhere.eyebrow")} title={t("about.elsewhere.title")} testId="about-elsewhere">
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1.5 }}>
          <li>
            <Link href={GITHUB_URL} target="_blank" rel="noopener" underline="hover" dir="ltr">
              github.com/sdlctools
            </Link>
          </li>
          <li>
            <Link component={RouterLink} to="/products" underline="hover">
              {t("about.elsewhere.products")}
            </Link>
          </li>
          <li>
            <Link component={RouterLink} to="/blog" underline="hover">
              {t("about.elsewhere.blog")}
            </Link>
          </li>
          {/* The legal pages, in a build that has them (`views/legal/legalPages.ts`). */}
          {LEGAL_ROUTES.map(({ page, path, title }) => (
            <li key={page} data-testid="about-legal">
              <Link component={RouterLink} to={path} underline="hover">
                {t(title)}
              </Link>
            </li>
          ))}
        </Box>
      </Section>
    </>
  );
}
