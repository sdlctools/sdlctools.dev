import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { SxProps, Theme } from "@mui/material/styles";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";

import { monospaceOf } from "../../design-system/theme";
import { productPath, registryOf, versionOf, type LabProject, type Product } from "../../data/products";
import { InLanguage } from "../shared/InLanguage";
import { accentOf, tint } from "./style";
import { useCopy } from "./useCopy";

/*
  **The site's own pieces** — what the home, products, product and About
  pages share: the content's width, a section with its mono eyebrow and
  heading, the products' accents, a command to copy, and the product and Lab
  cards. All of it from the theme: a product's accent is one of its series
  colours (3:1 on every surface: decoration and large text only).
*/

/** The content's width inside a full-width band. */
export const Wrap = ({ children, narrow = false, sx }: { children: ReactNode; narrow?: boolean; sx?: SxProps<Theme> }) => (
  <Box sx={[{ width: "100%", maxWidth: narrow ? 800 : 1200, mx: "auto", px: { xs: 2, sm: 3, md: 4 } }, ...(Array.isArray(sx) ? sx : [sx])]}>{children}</Box>
);

/** Words that are data in English (a product's), marked as English under another language (WCAG 3.1.2). */
export const En = ({ children }: { children: ReactNode }) => <InLanguage language="en">{children}</InLanguage>;

/** A small label in monospace capitals, over a heading: what the section is. */
export const Eyebrow = ({ children, colour, sx }: { children: ReactNode; colour?: (theme: Theme) => string; sx?: SxProps<Theme> }) => (
  <Typography
    component="p"
    sx={[
      (theme) => ({
        fontFamily: monospaceOf(theme),
        fontSize: "0.75rem",
        fontWeight: 600,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: colour?.(theme) ?? "primary.main",
        mb: 1.5,
      }),
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {children}
  </Typography>
);

/**
 * **A section of a page** — a `section` named by its heading (`h2`), under
 * a mono eyebrow, with an optional line under the heading and a link at the
 * heading's end. Sections after the first are divided by a hairline.
 */
export const Section = ({
  id,
  eyebrow,
  title,
  intro,
  more,
  children,
  testId,
  divided = true,
}: {
  id: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  more?: { to: string; label: string };
  children: ReactNode;
  testId?: string;
  divided?: boolean;
}) => (
  <Box component="section" aria-labelledby={`${id}-heading`} data-testid={testId} sx={divided ? { borderBlockStart: "1px solid", borderColor: "divider" } : undefined}>
    <Wrap sx={{ py: { xs: 6, md: 9 } }}>
      <Stack direction={{ xs: "column", sm: "row" }} sx={{ alignItems: { sm: "flex-end" }, justifyContent: "space-between", gap: 2, mb: { xs: 3, md: 4 } }}>
        <Box sx={{ minWidth: 0, maxWidth: 720 }}>
          {eyebrow !== undefined && <Eyebrow>{eyebrow}</Eyebrow>}
          <Typography id={`${id}-heading`} component="h2" variant="h2">
            {title}
          </Typography>
          {intro !== undefined && <Typography sx={{ color: "text.secondary", mt: 1.5, fontSize: "1.0625rem", lineHeight: 1.6 }}>{intro}</Typography>}
        </Box>
        {more !== undefined && (
          <Link component={RouterLink} to={more.to} underline="hover" sx={{ fontWeight: 600, flexShrink: 0 }}>
            {more.label}
          </Link>
        )}
      </Stack>
      {children}
    </Wrap>
  </Box>
);

/** **Commands to copy**: each line in monospace, left to right, a prompt before it, one copy button for them all. */
export const CommandBox = ({ lines, testId }: { lines: readonly string[]; testId?: string }) => {
  const copy = useCopy();
  const { t } = useTranslation();
  const text = lines.join("\n");
  return (
    <Box
      data-testid={testId}
      sx={{ display: "flex", alignItems: "flex-start", gap: 1, p: 1, ps: 2, borderRadius: 2, border: "1px solid", borderColor: "divider", bgcolor: "background.sunken" }}
    >
      <Box component="pre" dir="ltr" sx={(theme) => ({ flexGrow: 1, minWidth: 0, m: 0, py: 0.75, overflowX: "auto", fontFamily: monospaceOf(theme), fontSize: "0.875rem", lineHeight: 1.7 })}>
        {lines.map((line) => (
          <Box component="code" key={line} sx={{ display: "block", "&::before": { content: '"$ "', color: "text.secondary" } }}>
            {line}
          </Box>
        ))}
      </Box>
      <Button size="small" color="inherit" startIcon={<ContentCopyRoundedIcon />} onClick={() => void copy(text)} aria-label={`${t("site.copy")}: ${text}`} sx={{ flexShrink: 0, color: "text.secondary" }}>
        {t("site.copy")}
      </Button>
    </Box>
  );
};

/** A small mono chip: a version, a stage. */
export const Tag = ({ children, colour, testId }: { children: ReactNode; colour?: (theme: Theme) => string; testId?: string }) => (
  <Box
    component="span"
    data-testid={testId}
    sx={(theme) => ({
      display: "inline-flex",
      alignItems: "center",
      gap: 0.75,
      px: 1,
      py: 0.25,
      borderRadius: 99,
      border: "1px solid",
      borderColor: "divider",
      fontFamily: monospaceOf(theme),
      fontSize: "0.75rem",
      fontWeight: 600,
      color: "text.secondary",
      whiteSpace: "nowrap",
      ...(colour !== undefined && { "&::before": { content: '""', width: 6, height: 6, borderRadius: "50%", bgcolor: colour(theme) } }),
    })}
  >
    {children}
  </Box>
);

/**
 * **A product's version as a badge**: `npm | v0.1.6`, `PyPI | v0.3.6` (the
 * registry it is published on, then the version, as a README's badge has
 * them), or the version alone for a plugin or a GitHub-only release. None
 * without a version.
 */
export const VersionBadge = ({ product, testId }: { product: Pick<Product, "release" | "github">; testId?: string }) => {
  const version = versionOf(product);
  const registry = registryOf(product);
  if (version === undefined) return null;
  if (registry === undefined) return <Tag testId={testId}>v{version}</Tag>;
  return (
    <Box
      component="span"
      data-testid={testId}
      sx={(theme) => ({
        display: "inline-flex",
        alignItems: "stretch",
        borderRadius: 99,
        border: "1px solid",
        borderColor: "divider",
        overflow: "hidden",
        fontFamily: monospaceOf(theme),
        fontSize: "0.75rem",
        fontWeight: 600,
        whiteSpace: "nowrap",
      })}
    >
      <Box component="span" sx={{ px: 0.875, py: 0.25, bgcolor: "action.selected", color: "text.primary" }}>
        {registry}
      </Box>
      <Box component="span" sx={{ px: 0.875, py: 0.25, color: "text.secondary" }}>
        v{version}
      </Box>
    </Box>
  );
};

/** The card's frame: a hairline, lifted on hover and focus, its one link stretched over it. */
const cardSx = (accent: number) => (theme: Theme) => ({
  position: "relative" as const,
  height: "100%",
  display: "flex",
  flexDirection: "column" as const,
  gap: 1.5,
  p: 3,
  borderRadius: 3,
  border: "1px solid",
  borderColor: "divider",
  bgcolor: "background.paper",
  overflow: "hidden",
  transition: theme.transitions.create(["border-color", "transform"], { duration: theme.transitions.duration.shorter }),
  // The accent as a faint glow from the card's top corner.
  backgroundImage: `radial-gradient(ellipse 80% 60% at 0% 0%, ${tint(accentOf(theme, accent), 0.1)}, transparent 70%)`,
  "&:hover, &:focus-within": { borderColor: accentOf(theme, accent) },
});

const stretched = { "&::after": { content: '""', position: "absolute", inset: 0, borderRadius: "inherit" } } as const;

/** **A product as a card**: its accent, its tags and version, its name (the link to its page) and tagline. */
export const ProductCard = ({ product, headingLevel = "h3" }: { product: Product; headingLevel?: "h2" | "h3" | "h4" }) => {
  const { t } = useTranslation();
  const version = versionOf(product);
  return (
    <Box data-testid={`product-card-${product.id}`} sx={cardSx(product.accent)}>
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}>
        <Box aria-hidden sx={(theme) => ({ width: 10, height: 10, borderRadius: "3px", bgcolor: accentOf(theme, product.accent) })} />
        <Stack direction="row" sx={{ alignItems: "center", gap: 0.75, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {product.tags.map((tag) => (
            <Tag key={tag} testId={`product-card-${product.id}-tag-${tag}`}>
              <En>{tag}</En>
            </Tag>
          ))}
          {/* No version: its tags say what it is; with neither, its family's name. */}
          {version !== undefined ? (
            <VersionBadge product={product} testId={`product-card-${product.id}-version`} />
          ) : (
            product.tags.length === 0 && <Tag>{t(`products.families.${product.family}`)}</Tag>
          )}
        </Stack>
      </Stack>
      <Typography component={headingLevel} sx={(theme) => ({ fontFamily: monospaceOf(theme), fontWeight: 700, fontSize: "1.125rem", letterSpacing: "-0.02em" })}>
        <Link component={RouterLink} to={productPath(product)} color="inherit" underline="none" sx={{ ...stretched, "&:focus-visible": { outline: "none" } }}>
          <En>{product.name}</En>
        </Link>
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.6 }}>
        <En>{product.tagline}</En>
      </Typography>
    </Box>
  );
};

/** **A Lab project as a card**: marked Lab and its stage; no page, so no link of its own (a link out if it has one). */
export const LabCard = ({ project, headingLevel = "h3" }: { project: LabProject; headingLevel?: "h2" | "h3" | "h4" }) => {
  const { t } = useTranslation();
  const link = project.links[0];
  return (
    <Box data-testid={`lab-card-${project.id}`} sx={[cardSx(project.accent), { borderStyle: "dashed" }]}>
      <Stack direction="row" sx={{ alignItems: "center", gap: 1, flexWrap: "wrap" }}>
        <Tag colour={(theme) => accentOf(theme, project.accent)}>{t("lab.badge")}</Tag>
        <Tag testId={`lab-card-${project.id}-stage`}>{t(`lab.stages.${project.stage}`)}</Tag>
      </Stack>
      <Typography component={headingLevel} sx={(theme) => ({ fontFamily: monospaceOf(theme), fontWeight: 700, fontSize: "1.125rem", letterSpacing: "-0.02em" })}>
        <En>{project.name}</En>
      </Typography>
      <Typography variant="body2" sx={{ color: "text.secondary", lineHeight: 1.6 }}>
        {/* One English run: two would be reordered by a right-to-left paragraph under Hebrew. */}
        <En>{`${project.tagline} ${project.summary}`}</En>
      </Typography>
      {link !== undefined && (
        <Link href={link.url} target="_blank" rel="noopener" underline="hover" variant="body2" sx={{ fontWeight: 600, mt: "auto" }}>
          {t(`product.links.${link.kind}`)}
        </Link>
      )}
    </Box>
  );
};

/** Cards in a responsive grid, each a list item. */
export const CardGrid = ({ label, children, testId, columns = 3 }: { label: string; children: ReactNode[]; testId: string; columns?: 2 | 3 }) => (
  <Box
    component="ul"
    aria-label={label}
    data-testid={testId}
    sx={{
      listStyle: "none",
      m: 0,
      p: 0,
      display: "grid",
      gap: 2,
      gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))", ...(columns === 3 && { lg: "repeat(3, minmax(0, 1fr))" }) },
    }}
  >
    {children.map((child, index) => (
      <Box component="li" key={index} sx={{ minWidth: 0 }}>
        {child}
      </Box>
    ))}
  </Box>
);
