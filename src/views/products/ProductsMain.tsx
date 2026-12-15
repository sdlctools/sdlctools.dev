import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";

import { LAB, SHOW_LAB, productsByFamily } from "../../data/products";
import { useOwnPageHeading } from "../main/pageTitle";
import { paletteVar } from "../../design-system/theme";
import { CardGrid, Eyebrow, LabCard, ProductCard, Section, Wrap } from "../site/parts";
import { tint } from "../site/style";

/**
 * **The products** (`/products`) — every released product as a card,
 * grouped by family (Platform, Libraries, Tools, Skills), each a section of
 * its own; then the Lab: early or unreleased work, marked so, with no page.
 */
export default function ProductsMain() {
  const { t } = useTranslation();
  useOwnPageHeading();
  return (
    <>
      <Box component="section" aria-labelledby="products-heading" sx={(theme) => ({ backgroundImage: `radial-gradient(ellipse 60% 80% at 20% 0%, ${tint(paletteVar(theme, "primary.main"), 0.1)}, transparent 70%)` })}>
        <Wrap sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 4, md: 6 } }}>
          <Eyebrow>{t("products.eyebrow")}</Eyebrow>
          <Typography id="products-heading" component="h1" variant="h1" tabIndex={-1} sx={{ maxWidth: 820, outline: "none", textWrap: "balance" }}>
            {t("products.title")}
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 2.5, maxWidth: 680, fontSize: { xs: "1.0625rem", md: "1.1875rem" }, lineHeight: 1.6 }}>{t("products.intro")}</Typography>
        </Wrap>
      </Box>
      {productsByFamily().map(({ family, products, lab }) => (
        <Section key={family} id={`family-${family}`} eyebrow={t("products.familyEyebrow", { count: products.length + lab.length })} title={t(`products.families.${family}`)} intro={t(`products.familyText.${family}`)} testId={`products-family-${family}`}>
          <CardGrid label={t(`products.families.${family}`)} testId={`products-${family}`}>
            {[
              ...products.map((product) => <ProductCard key={product.id} product={product} />),
              ...lab.map((project) => <LabCard key={project.id} project={project} />),
            ]}
          </CardGrid>
        </Section>
      ))}
      {SHOW_LAB && LAB.length > 0 && (
        <Section id="lab" eyebrow={t("lab.eyebrow")} title={t("lab.title")} intro={t("lab.intro")} testId="products-lab">
          <CardGrid label={t("lab.title")} testId="lab-cards">
            {LAB.map((project) => (
              <LabCard key={project.id} project={project} />
            ))}
          </CardGrid>
        </Section>
      )}
    </>
  );
}
