import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import { Link as RouterLink, useParams } from "react-router";
import { useTranslation } from "react-i18next";

import { CodeBlock } from "../../design-system/components/content";
import { monospaceOf } from "../../design-system/theme";
import { licenseOf, productById, versionOf, type Product, type Release } from "../../data/products";
import { useOwnPageHeading } from "../main/pageTitle";
import NotFoundMain from "../main/NotFoundMain";
import { CommandBox, En, Eyebrow, Section, Tag, Wrap } from "../site/parts";
import { accentOf, tint } from "../site/style";
import { SessionTabs } from "../site/Sessions";

/** The direction-bearing arrow back, mirrored under a right-to-left language. */
const BackIcon = () => {
  const { direction } = useTheme();
  return <ArrowBackRoundedIcon fontSize="small" sx={direction === "rtl" ? { transform: "scaleX(-1)" } : undefined} />;
};

/** **The hero**: the family, the name (the page's `h1`), the tagline, the release's tags, the links out; on the product's glow. */
const Hero = ({ product }: { product: Product }) => {
  const { t } = useTranslation();
  useOwnPageHeading();
  const version = versionOf(product.release);
  const license = licenseOf(product.release);
  return (
    <Box
      component="section"
      aria-labelledby="product-heading"
      data-testid="product-hero"
      sx={(theme) => ({ backgroundImage: `radial-gradient(ellipse 70% 90% at 15% -10%, ${tint(accentOf(theme, product.accent), 0.2)}, transparent 70%)` })}
    >
      <Wrap sx={{ pt: { xs: 4, md: 6 }, pb: { xs: 5, md: 8 } }}>
        <Link component={RouterLink} to="/products" underline="hover" color="text.secondary" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, fontSize: "0.875rem", mb: { xs: 4, md: 6 } }}>
          <BackIcon />
          {t("product.back")}
        </Link>
        <Eyebrow colour={(theme) => accentOf(theme, product.accent)}>{t(`products.families.${product.family}`)}</Eyebrow>
        <Typography
          id="product-heading"
          component="h1"
          tabIndex={-1}
          sx={(theme) => ({ fontFamily: monospaceOf(theme), fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.05, fontSize: { xs: "2.5rem", sm: "3.25rem", md: "4rem" }, outline: "none" })}
        >
          <En>{product.name}</En>
        </Typography>
        <Typography sx={{ mt: 2.5, maxWidth: 720, fontSize: { xs: "1.1875rem", md: "1.375rem" }, lineHeight: 1.5, color: "text.secondary", textWrap: "pretty" }}>
          <En>{product.tagline}</En>
        </Typography>
        <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1, mt: 3 }} data-testid="product-tags">
          <Tag colour={(theme) => accentOf(theme, product.accent)}>{t("product.released")}</Tag>
          {version !== undefined && <Tag testId="product-version">v{version}</Tag>}
          {license !== undefined && <Tag>{license}</Tag>}
        </Stack>
        {product.links.length > 0 && (
          <Stack direction="row" sx={{ flexWrap: "wrap", gap: 1.5, mt: 4 }} data-testid="product-links-hero">
            {product.links.map((link, index) => (
              <Button
                key={link.kind}
                href={link.url}
                target="_blank"
                rel="noopener"
                variant={index === 0 ? "contained" : "outlined"}
                color={index === 0 ? "primary" : "inherit"}
                disableElevation
                endIcon={<ArrowOutwardRoundedIcon />}
                sx={index === 0 ? undefined : { borderColor: "divider" }}
              >
                {t(`product.links.${link.kind}`)}
              </Button>
            ))}
          </Stack>
        )}
      </Wrap>
    </Box>
  );
};

/** A fact of the release: its name and its value, a row of the list. */
const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "minmax(0, 11rem) minmax(0, 1fr)" }, gap: { xs: 0.25, sm: 2 }, py: 1.5, borderBlockEnd: "1px solid", borderColor: "divider" }}>
    <Box component="dt" sx={{ color: "text.secondary", fontSize: "0.875rem" }}>
      {label}
    </Box>
    <Box component="dd" sx={{ m: 0, minWidth: 0, fontSize: "0.9375rem" }}>
      {children}
    </Box>
  </Box>
);

const Mono = ({ children }: { children: ReactNode }) => (
  <Box component="code" dir="ltr" sx={(theme) => ({ fontFamily: monospaceOf(theme), fontSize: "0.875rem" })}>
    {children}
  </Box>
);

/** **What its release says**, read when the site was built: versions, where, license, and its skills or packages. */
const ReleaseFacts = ({ release }: { release: Release }) => {
  const { t } = useTranslation();
  if (release.source === "plugins") {
    return (
      <Box component="dl" sx={{ m: 0 }} data-testid="product-release">
        <Fact label={t("product.release.version")}>
          <Mono>{release.version ?? "—"}</Mono>
          {release.listedVersion !== undefined && release.listedVersion !== release.version && (
            <Typography component="span" variant="body2" sx={{ color: "text.secondary", marginInlineStart: 1 }}>
              {t("product.release.listed", { version: release.listedVersion })}
            </Typography>
          )}
        </Fact>
        <Fact label={t("product.release.in")}>
          <Link href={release.releaseUrl} target="_blank" rel="noopener" underline="hover">
            <Mono>
              {release.repo} {release.ref}
            </Mono>
          </Link>
        </Fact>
        {release.license !== undefined && (
          <Fact label={t("product.release.license")}>
            <Mono>{release.license}</Mono>
          </Fact>
        )}
        <Fact label={t("product.release.skills", { count: release.skills.length })}>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 0.5 }} data-testid="product-skills">
            {release.skills.map((skill) => (
              <li key={skill.name}>
                <Mono>{skill.invocation}</Mono>
              </li>
            ))}
          </Box>
        </Fact>
      </Box>
    );
  }
  if (release.source === "npm") {
    return (
      <Box component="dl" sx={{ m: 0 }} data-testid="product-release">
        <Fact label={t("product.release.in")}>npm</Fact>
        <Fact label={t("product.release.packages", { count: release.packages.length })}>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }} data-testid="product-packages">
            {release.packages.map((item) => (
              <li key={item.name}>
                <Link href={item.url} target="_blank" rel="noopener" underline="hover">
                  <Mono>{item.name}</Mono>
                </Link>{" "}
                <Mono>{item.version}</Mono>
                {item.description !== undefined && (
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    <En>{item.description}</En>
                  </Typography>
                )}
              </li>
            ))}
          </Box>
        </Fact>
        {release.packages[0]?.license !== undefined && (
          <Fact label={t("product.release.license")}>
            <Mono>{release.packages[0].license}</Mono>
          </Fact>
        )}
      </Box>
    );
  }
  return (
    <Box component="dl" sx={{ m: 0 }} data-testid="product-release">
      <Fact label={t("product.release.version")}>
        <Mono>{release.version}</Mono>
      </Fact>
      <Fact label={t("product.release.in")}>
        <Link href={release.url} target="_blank" rel="noopener" underline="hover">
          PyPI <Mono>{release.package}</Mono>
        </Link>
      </Fact>
      {release.requiresPython !== undefined && (
        <Fact label={t("product.release.python")}>
          <Mono>{release.requiresPython}</Mono>
        </Fact>
      )}
      {release.license !== undefined && (
        <Fact label={t("product.release.license")}>
          <Mono>{release.license}</Mono>
        </Fact>
      )}
    </Box>
  );
};

/** The heading of a part of a section. */
const SubHeading = ({ children }: { children: ReactNode }) => (
  <Typography component="h3" variant="h3" sx={{ mb: 1.5 }}>
    {children}
  </Typography>
);

/**
 * **A product's page** (`/products/:productId`) — its showcase: the hero,
 * its recorded sessions replayed (where it has them), what it is and why,
 * how it works, its code in use, how to install it, what its release says,
 * and its links out (its own site, docs, repository, package page; its guide
 * on the Blog). Its words are the content file's, in English
 * (`content/products/<id>.yaml`), and marked so under another language; its
 * release is what `yarn sync` read. An id no released product has is a miss.
 */
export default function ProductMain() {
  const { t } = useTranslation();
  const product = productById(useParams().productId);
  if (product === undefined)
    return (
      <Wrap sx={{ py: { xs: 3, md: 5 } }}>
        <NotFoundMain message={t("product.notFound")} />
      </Wrap>
    );
  const install = product.release?.install;

  return (
    <Box data-testid={`product-${product.id}`}>
      <Hero product={product} />

      {product.sessions.length > 0 && (
        <Section id="sessions" eyebrow={t("product.sessions.eyebrow")} title={t("product.sessions.title")} intro={t("product.sessions.intro")} testId="product-sessions">
          <SessionTabs sessions={product.sessions} label={t("product.sessions.tabs", { name: product.name })} id="product" />
        </Section>
      )}

      <Section id="what" eyebrow={t("product.what.eyebrow")} title={t("product.what.title")} testId="product-what">
        <Box sx={{ display: "grid", gap: { xs: 4, md: 8 }, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 1fr)" } }}>
          <Typography sx={{ fontSize: { xs: "1.125rem", md: "1.25rem" }, lineHeight: 1.6 }}>
            <En>{product.summary}</En>
          </Typography>
          <Box>
            <SubHeading>{t("product.what.why")}</SubHeading>
            <Stack spacing={2}>
              {product.why.map((paragraph) => (
                <Typography key={paragraph} sx={{ color: "text.secondary", lineHeight: 1.7 }}>
                  <En>{paragraph}</En>
                </Typography>
              ))}
            </Stack>
          </Box>
        </Box>
      </Section>

      <Section id="how" eyebrow={t("product.how.eyebrow")} title={t("product.how.title")} testId="product-how">
        <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 2, gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", lg: `repeat(${Math.min(product.how.length, 4)}, minmax(0, 1fr))` } }}>
          {product.how.map((step, index) => (
            <Box component="li" key={step.title} sx={{ p: 3, borderRadius: 3, border: "1px solid", borderColor: "divider", bgcolor: "background.paper" }}>
              <Typography aria-hidden sx={(theme) => ({ fontFamily: monospaceOf(theme), fontSize: "0.8125rem", color: accentOf(theme, product.accent), mb: 1.5 })}>
                {String(index + 1).padStart(2, "0")}
              </Typography>
              <Typography component="h3" sx={{ fontWeight: 650, fontSize: "1.0625rem", mb: 1 }}>
                <En>{step.title}</En>
              </Typography>
              <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.65 }}>
                <En>{step.text}</En>
              </Typography>
            </Box>
          ))}
        </Box>
      </Section>

      {product.code !== undefined && (
        <Section id="code" eyebrow={t("product.code.eyebrow")} title={t("product.code.title")} testId="product-code">
          <CodeBlock language={product.code.language} label={t("product.code.label", { language: product.code.language })} testId="product-code-block">
            {product.code.text}
          </CodeBlock>
        </Section>
      )}

      <Section id="release" eyebrow={t("product.release.eyebrow")} title={t("product.release.title")} intro={product.release === undefined ? undefined : t(`product.release.read.${product.release.source}`)} testId="product-release-section">
        <Box sx={{ display: "grid", gap: { xs: 5, md: 8 }, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 3fr) minmax(0, 2fr)" } }}>
          <Box sx={{ minWidth: 0 }}>
            {install !== undefined && (
              <Box sx={{ mb: 4 }}>
                <SubHeading>{t("product.install.title")}</SubHeading>
                <Typography variant="body2" sx={{ color: "text.secondary", mb: 1.5 }}>
                  {t(`product.install.${product.release!.source}`)}
                </Typography>
                <CommandBox lines={install} testId="product-install" />
              </Box>
            )}
            {product.release !== undefined ? (
              <ReleaseFacts release={product.release} />
            ) : (
              <Typography sx={{ color: "text.secondary" }} data-testid="product-no-release">
                {t("product.release.none")}
              </Typography>
            )}
          </Box>
          <Box component="nav" aria-labelledby="product-links-heading" sx={{ minWidth: 0 }}>
            <Typography id="product-links-heading" component="h3" variant="h3" sx={{ mb: 1.5 }}>
              {t("product.linksTitle")}
            </Typography>
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }} data-testid="product-links">
              {product.links.map((link) => (
                <Box component="li" key={link.kind} sx={{ borderBlockEnd: "1px solid", borderColor: "divider" }}>
                  <Link href={link.url} target="_blank" rel="noopener" underline="none" sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, py: 1.5, color: "text.primary", "&:hover": { color: "primary.main" } }}>
                    <Box component="span" sx={{ flexShrink: 0, whiteSpace: "nowrap" }}>{t(`product.links.${link.kind}`)}</Box>
                    <Box component="span" dir="ltr" sx={(theme) => ({ fontFamily: monospaceOf(theme), fontSize: "0.8125rem", color: "text.secondary", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" })}>
                      {link.url.replace(/^https:\/\//, "").replace(/\/$/, "")}
                    </Box>
                  </Link>
                </Box>
              ))}
              {product.guide !== undefined && (
                <Box component="li" sx={{ borderBlockEnd: "1px solid", borderColor: "divider" }}>
                  <Link component={RouterLink} to={`/blog/${product.guide}`} underline="none" data-testid="product-guide" sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, py: 1.5, color: "text.primary", "&:hover": { color: "primary.main" } }}>
                    <Box component="span" sx={{ flexShrink: 0, whiteSpace: "nowrap" }}>{t("product.guide")}</Box>
                    <Box component="span" sx={{ fontSize: "0.8125rem", color: "text.secondary" }}>
                      {t("nav.blog")}
                    </Box>
                  </Link>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Section>
    </Box>
  );
}
