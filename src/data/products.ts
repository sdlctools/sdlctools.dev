import { CATALOG } from "../generated/products";
import { PRODUCT_FAMILIES, type LabProject, type Product, type ProductFamily, type Release } from "./types";

export type { Catalog, LabProject, LabStage, LinkKind, Product, ProductFamily, ProductLink, Release, SessionRef } from "./types";
export { LAB_STAGES, LINK_KINDS, PRODUCT_FAMILIES } from "./types";

/*
  **The products the site shows** — `src/generated/products.ts`, written by
  `yarn sync` from `content/products/` and the released facts (README.md,
  "The products"), and what the screens ask of it. Nothing here fetches: the
  data is part of the build. (Under Vitest the same module is the fixtures'
  `products.fixtures.ts`: `vite.config.ts`.)
*/

/** Every released product, family by family (`PRODUCT_FAMILIES`), each family in its own order: the footer's and the static build's order. */
export const PRODUCTS: readonly Product[] = PRODUCT_FAMILIES.flatMap((family) => CATALOG.products.filter((product) => product.family === family));
export const LAB: readonly LabProject[] = CATALOG.lab;

export const productById = (id: string | undefined): Product | undefined => PRODUCTS.find((product) => product.id === id);

export const productPath = (product: Pick<Product, "id">): string => `/products/${product.id}`;

/** The families that have products, in the site's order, each with its products in theirs. */
export const productsByFamily = (): { family: ProductFamily; products: Product[] }[] =>
  PRODUCT_FAMILIES.map((family) => ({ family, products: PRODUCTS.filter((product) => product.family === family) })).filter(
    (group) => group.products.length > 0,
  );

/** The version a product is shown with: its plugin.json's, its first npm package's, its PyPI release's; none without a release. */
export const versionOf = (release: Release | undefined): string | undefined =>
  release === undefined ? undefined : release.source === "npm" ? release.packages[0]?.version : release.version;

/** Its license, as its release says. */
export const licenseOf = (release: Release | undefined): string | undefined =>
  release === undefined ? undefined : release.source === "npm" ? release.packages[0]?.license : release.license;
