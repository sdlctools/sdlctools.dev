#!/usr/bin/env node
/*
  **`yarn sync`** — reads the products the site shows and writes
  `src/generated/products.ts` (`scripts/products/sync.ts` is the logic).
  Runs before `yarn dev` and `yarn build` (their `pre*` scripts).

    yarn sync                                      the words in content/products/, the released facts from the
                                                   plugins repo's pinned tag (products.config.json), npm, PyPI and
                                                   GitHub's latest releases, through .cache/ (the tarball kept, a
                                                   registry's or GitHub's answer a day)
    yarn sync --refresh                            the same, asking npm, PyPI and GitHub again whatever the cache holds
    MARKETPLACE_DIR=../plugins yarn sync           the plugins from a local checkout, as it is
    yarn sync:fixtures                             the released facts from scripts/products/fixtures/, never the
                                                   network → src/generated/products.fixtures.ts (the tests' data)

  Exits 1 with every problem listed when a content file is wrong or a fetch fails.
*/
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

import { SyncError, syncProducts } from "./products/sync.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const unknown = args.filter((arg) => arg !== "--fixtures" && arg !== "--refresh");
if (unknown.length > 0) {
  console.error(`sync: unknown argument ${unknown.join(" ")} (allowed: --fixtures, --refresh)`);
  process.exit(2);
}
const fixtures = args.includes("--fixtures");
const FROM = { dir: "a folder", cache: "the cached tarball", download: "the tarball, downloaded now" } as const;

try {
  const { catalog, out, written, warnings, plugins } = await syncProducts({
    root,
    fixtures,
    refresh: args.includes("--refresh"),
    marketplaceDir: fixtures ? undefined : process.env.MARKETPLACE_DIR,
  });
  const source = fixtures ? "the fixtures" : `npm, PyPI, GitHub${plugins === undefined ? "" : ` and the plugins from ${FROM[plugins.from]}${plugins.from === "dir" ? ` (${plugins.dir})` : ""}`}`;
  console.log(
    `sync: ${catalog.products.length} products and ${catalog.lab.length} in the Lab, released facts from ${source} → ${relative(root, out)}${written ? "" : " (unchanged)"}`,
  );
  for (const warning of warnings) console.warn(`sync: warning: ${warning}`);
} catch (error) {
  console.error(error instanceof SyncError ? error.message : `products sync failed: ${(error as Error).stack ?? String(error)}`);
  process.exit(1);
}
