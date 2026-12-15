/*
  **The products as the site shows them** — the shape of
  `src/generated/products.ts`, which `yarn sync` writes from the site's own
  words (`content/products/<id>.yaml`) and the released facts it reads at
  build time (the plugins repository at a pinned tag, npm's registry, PyPI's
  JSON API, GitHub's latest release of a repository). `scripts/products/sync.ts` builds it; `tsc` holds the generated
  module to it. Plain types only: the sync runs this file in Node.
*/

/** A released product's family, in the order the site groups them. */
export const PRODUCT_FAMILIES = ["web", "javascript", "python", "plugins", "skills"] as const;
export type ProductFamily = (typeof PRODUCT_FAMILIES)[number];

/** Where a link goes, in the order a product page lists them. */
export const LINK_KINDS = ["site", "docs", "marketplace", "repo", "npm", "pypi"] as const;
export type LinkKind = (typeof LINK_KINDS)[number];
export type ProductLink = { kind: LinkKind; url: string };

/** A step of "How it works". */
export type ProductStep = { title: string; text: string };

/** Code shown on a product's page: its use, as its README has it. */
export type CodeSample = { language: string; text: string };

/** A recorded session to replay: its log under `content/` and the terminal's title. */
export type SessionRef = { path: string; title: string; label: string };

/** A plugin of the sdlctools marketplace, as its manifests say at the pinned tag. */
export type PluginRelease = {
  source: "plugins";
  /** `owner/name` of the marketplace repository, and the release tag read. */
  repo: string;
  ref: string;
  /** The marketplace's name (`/plugin install <plugin>@<marketplace>`). */
  marketplace: string;
  plugin: string;
  /** The plugin's version: its `plugin.json`'s as written, else the marketplace listing's, else the release tag's. */
  version?: string;
  /** Where `version` was read. */
  versionFrom?: "plugin.json" | "marketplace" | "tag";
  /** The marketplace listing's version, as written (may differ from `version`). */
  listedVersion?: string;
  license?: string;
  /** Its skills: every folder of `skills/` but `_shared`, by name. */
  skills: { name: string; invocation: string; description: string }[];
  install: string[];
  releaseUrl: string;
};

/** Packages on npm, each at its `latest`. */
export type NpmRelease = {
  source: "npm";
  packages: { name: string; version: string; description?: string; license?: string; url: string }[];
  install: string[];
};

/** A package on PyPI, at its latest release. */
export type PypiRelease = {
  source: "pypi";
  package: string;
  version: string;
  summary?: string;
  requiresPython?: string;
  license?: string;
  url: string;
  install: string[];
};

export type Release = PluginRelease | NpmRelease | PypiRelease;

/**
 * **A repository's latest GitHub release** (never a draft or a pre-release),
 * beside a package's release or on its own: its tag, when, where, and the
 * repository's license.
 */
export type GithubRelease = {
  /** `owner/name`. */
  repo: string;
  tag: string;
  /** The tag without its leading `v` (`v0.1.1` → `0.1.1`): the version it is shown with. */
  version: string;
  /** The day it was published, `YYYY-MM-DD`. */
  published: string;
  url: string;
  /** The repository's license, its SPDX id. */
  license?: string;
};

/** **A released product**: its page's words, its links out, and what its release says. */
export type Product = {
  id: string;
  name: string;
  family: ProductFamily;
  /** Its place in its family. */
  order: number;
  /** Its accent: a series colour of the theme (0–7), so 3:1 on every surface. */
  accent: number;
  /** Short marks shown as written on its card and its page (`claude`); none for most. */
  tags: string[];
  tagline: string;
  summary: string;
  why: string[];
  how: ProductStep[];
  code?: CodeSample;
  /** Install lines its content file writes, in place of its release's (a PyPI package's extra, say). */
  install?: string[];
  /** Recorded sessions to replay, as tabs; none for most. */
  sessions: SessionRef[];
  /** The Blog article that is its guide, for a product with no docs of its own (`guides/dream-cli`). */
  guide?: string;
  links: ProductLink[];
  /** Its package's release: the plugins at the pinned tag, npm or PyPI. */
  release?: Release;
  /** Its repository's latest GitHub release, beside the package's or on its own. */
  github?: GithubRelease;
};

/** How far a Lab project is: shown as a mark on its card. */
export const LAB_STAGES = ["proof-of-concept", "in-development", "private"] as const;
export type LabStage = (typeof LAB_STAGES)[number];

/** **Early or unreleased work**: a card, no page; in the Lab, or in a family's section when it names one. */
export type LabProject = {
  id: string;
  name: string;
  /** The family whose section shows it; none: the Lab's own section. */
  family?: ProductFamily;
  order: number;
  accent: number;
  tagline: string;
  summary: string;
  stage: LabStage;
  links: ProductLink[];
};

export type Catalog = {
  products: Product[];
  lab: LabProject[];
};
