import { describe, expect, it } from "vitest";

import { themes } from "../design-system/themes";
import { appRoutes } from "../routes";
import { SITE_NAV } from "../views/main/siteNav";
import { LAB_STAGES, LINK_KINDS, PRODUCT_FAMILIES } from "../data/types";
import type { ShellHandle } from "../views/main/routeHandle";
import en from "./en";
import he from "./he";

/** Every leaf key, as dotted paths, so two catalogs can be compared directly. */
const leafKeys = (value: unknown, prefix = ""): string[] =>
  typeof value === "object" && value !== null
    ? Object.entries(value).flatMap(([key, child]) => leafKeys(child, prefix ? `${prefix}.${key}` : key))
    : [prefix];

const read = (catalog: unknown, key: string): unknown =>
  key.split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], catalog);

/** Every route's `handle.title`, at any depth. */
const routeTitleKeys = (routes: typeof appRoutes): string[] =>
  routes.flatMap((route) => {
    const title = (route.handle as ShellHandle | undefined)?.title;
    return [...(title === undefined ? [] : [title]), ...routeTitleKeys(route.children ?? [])];
  });

describe("translation catalogs", () => {
  it("ship the same keys in both languages", () => {
    // `he: typeof en` makes a missing key a compile error; this keeps the
    // failure legible when the suite runs before `tsc`.
    expect(leafKeys(he).sort()).toEqual(leafKeys(en).sort());
  });

  it("leave no string untranslated in Hebrew", () => {
    // Language names are written in each catalog's language, so `language.*` differs anyway.
    const identicalOnPurpose = new Set<string>([
      // The brand's name, its caption (a slogan, in English everywhere) and its theme's name.
      "app.brandText",
      "home.eyebrow",
      "app.caption",
      "settings.appearance.themes.sdlctools",
      // Names written alike in both: a language, a registry, a package index.
      "product.release.python",
      "product.links.npm",
      "product.links.pypi",
    ]);
    const untranslated = leafKeys(en).filter((key) => !identicalOnPurpose.has(key) && read(en, key) === read(he, key));
    expect(untranslated).toEqual([]);
  });

  it("have no empty string", () => {
    for (const catalog of [en, he]) {
      const empty = leafKeys(catalog).filter((key) => String(read(catalog, key)).trim() === "");
      expect(empty).toEqual([]);
    }
  });

  it.each([
    ["the bar's sections", () => SITE_NAV.map((item) => item.labelKey)],
    ["the products' families, Lab stages and links", () => [...PRODUCT_FAMILIES.map((family) => `products.families.${family}`), ...PRODUCT_FAMILIES.map((family) => `products.familyText.${family}`), ...LAB_STAGES.map((stage) => `lab.stages.${stage}`), ...LINK_KINDS.map((kind) => `product.links.${kind}`)]],
    ["the routes' titles", () => routeTitleKeys(appRoutes)],
    ["the themes' names", () => themes.map((theme) => theme.labelKey)],
  ])("resolve every key %s use", (_name, keysOf) => {
    const keys = keysOf();
    expect(keys.length).toBeGreaterThan(0);
    for (const catalog of [en, he]) {
      const missing = keys.filter((key) => typeof read(catalog, key) !== "string");
      expect(missing).toEqual([]);
    }
  });
});
