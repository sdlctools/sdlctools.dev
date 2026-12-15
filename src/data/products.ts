import { CATALOG } from "../generated/products";
import { PRODUCT_FAMILIES, type LabProject, type Product, type ProductFamily, type Release } from "./types";

export type { Catalog, GithubRelease, LabProject, LabStage, LinkKind, Product, ProductFamily, ProductLink, Release, SessionRef } from "./types";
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
/** The Lab's own section: the Lab projects no family's section shows. */
export const LAB: readonly LabProject[] = CATALOG.lab.filter((project) => project.family === undefined);

/**
 * The Lab's own section, hidden for now on the home and products pages (its one project, sayit, is private):
 * `true` brings it back. Its cards stay in the data (`LAB`, `content/products/`); a Lab card placed in a family's
 * section (a `stage` and a product `family`) is shown there either way.
 */
export const SHOW_LAB: boolean = false;

export const productById = (id: string | undefined): Product | undefined => PRODUCTS.find((product) => product.id === id);

export const productPath = (product: Pick<Product, "id">): string => `/products/${product.id}`;

/** The families that have products or Lab projects placed in them, in the site's order, each with its products, then its Lab projects, in theirs. */
export const productsByFamily = (): { family: ProductFamily; products: Product[]; lab: LabProject[] }[] =>
  PRODUCT_FAMILIES.map((family) => ({
    family,
    products: PRODUCTS.filter((product) => product.family === family),
    lab: CATALOG.lab.filter((project) => project.family === family),
  })).filter((group) => group.products.length + group.lab.length > 0);

/** The version its package's release gives: its plugin.json's, its first npm package's, its PyPI release's. */
export const packageVersionOf = (release: Release | undefined): string | undefined =>
  release === undefined ? undefined : release.source === "npm" ? release.packages[0]?.version : release.version;

/** The license its package's release gives. */
export const packageLicenseOf = (release: Release | undefined): string | undefined =>
  release === undefined ? undefined : release.source === "npm" ? release.packages[0]?.license : release.license;

/** The version a product is shown with: its package's, else its latest GitHub release's; none without either. */
export const versionOf = (product: Pick<Product, "release" | "github">): string | undefined => packageVersionOf(product.release) ?? product.github?.version;

/** The registry its version is published on, as its badge names it: npm or PyPI; none for a plugin or a GitHub-only release. */
export const registryOf = (product: Pick<Product, "release">): "npm" | "PyPI" | undefined =>
  product.release?.source === "npm" ? "npm" : product.release?.source === "pypi" ? "PyPI" : undefined;

/** Its license: its package's, else its repository's. */
export const licenseOf = (product: Pick<Product, "release" | "github">): string | undefined => packageLicenseOf(product.release) ?? product.github?.license;
