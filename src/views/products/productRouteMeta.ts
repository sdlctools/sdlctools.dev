import type { UIMatch } from "react-router";

import { productById } from "../../data/products";
import type { AppLanguage } from "../../languages";
import type { PageMeta } from "../main/routeHandle";

/**
 * **A product page's head, from its address** — `/products/:productId`:
 * the product's name first in the title, its tagline as the description; an
 * id no released product has (a Lab project's, a typo) is no page to index.
 */
export const productRouteMeta = (match: UIMatch, _language: AppLanguage): PageMeta => {
  const product = productById(match.params.productId);
  if (product === undefined) return { index: false };
  return { title: product.name, description: `${product.tagline} ${product.summary}` };
};
