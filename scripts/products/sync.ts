/*
  **The products, read at build time** — the logic of `yarn sync`
  (`scripts/sync-products.ts`). Two halves:

  - **the site's words**, `content/products/<id>.yaml`, one file per product,
    checked strictly (an unknown key, a missing one or a wrong type fails);
  - **the released facts**, read from where each product is released: the
    sdlctools/plugins repository at the tag `products.config.json` pins (its
    public tarball, or a checkout at `MARKETPLACE_DIR`), npm's registry,
    PyPI's JSON API, and GitHub's API for a repository's latest release.
    Cached in `.cache/` (the tarball for good — a tag doesn't move —, a
    registry's or GitHub's answer for a day).

  Together they are written as one typed module the app imports
  (`src/generated/products.ts`, gitignored). Every problem is listed at once
  and fails the sync; a fetch that fails names its URL.

  `--fixtures` reads the same words with the released facts from
  `scripts/products/fixtures/` instead, never the network, into
  `src/generated/products.fixtures.ts`: what the tests run on.

  Plain Node (24 runs this TypeScript as is): no dependency but `yaml`, and
  `tar` to unpack the tarball.
*/
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parse as parseYaml } from "yaml";

import {
  LAB_STAGES,
  LINK_KINDS,
  PRODUCT_FAMILIES,
  type Catalog,
  type CodeSample,
  type GithubRelease,
  type LabProject,
  type LabStage,
  type LinkKind,
  type NpmRelease,
  type PluginRelease,
  type Product,
  type ProductFamily,
  type ProductLink,
  type ProductStep,
  type PypiRelease,
  type Release,
  type SessionRef,
} from "../../src/data/types.ts";

/** Everything wrong, one line each: the sync stops on it and prints them all. */
export class SyncError extends Error {
  readonly problems: readonly string[];
  constructor(problems: readonly string[]) {
    super(`products sync failed:\n${problems.map((problem) => `  - ${problem}`).join("\n")}`);
    this.name = "SyncError";
    this.problems = problems;
  }
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTPS = /^https:\/\/[^\s]+$/;

/* --- the config ------------------------------------------------------------ */

/** `products.config.json`: where the plugins are released, at which tag. */
export type SyncConfig = { plugins: { repo: string; ref: string } };

export const readConfig = (file: string): SyncConfig => {
  let config: unknown;
  try {
    config = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new SyncError([`${file}: ${(error as Error).message}`]);
  }
  const plugins = isObject(config) ? config.plugins : undefined;
  const problems: string[] = [];
  if (!isObject(config) || !isObject(plugins)) throw new SyncError([`${file}: must be { "plugins": { "repo": "owner/name", "ref": "<tag>" } }`]);
  for (const key of Object.keys(config)) if (key !== "plugins") problems.push(`${file}: unknown key "${key}"`);
  for (const key of Object.keys(plugins)) if (key !== "repo" && key !== "ref") problems.push(`${file}: plugins: unknown key "${key}"`);
  if (typeof plugins.repo !== "string" || !/^[\w.-]+\/[\w.-]+$/.test(plugins.repo)) problems.push(`${file}: plugins.repo must be owner/name`);
  if (typeof plugins.ref !== "string" || !/^[\w.-]+$/.test(plugins.ref)) problems.push(`${file}: plugins.ref must be a release tag (letters, digits, . _ -)`);
  if (problems.length > 0) throw new SyncError(problems);
  return { plugins: { repo: plugins.repo as string, ref: plugins.ref as string } };
};

/* --- fetching ---------------------------------------------------------------- */

/** Fetches a URL's bytes, or throws a `SyncError` naming it. The sync's own is `fetch`; a test passes its own. */
export type Http = (url: string) => Promise<Uint8Array>;

/**
 * The headers for a URL: GitHub's API with `GITHUB_TOKEN` when it is set (the Pages workflow's own token: 1,000 calls
 * an hour for the repository, where a runner's shared address may have spent the 60 an anonymous caller gets). The
 * token goes to api.github.com only, never to another host.
 */
export const headersFor = (url: string, env: Record<string, string | undefined> = process.env): Record<string, string> => {
  const token = env.GITHUB_TOKEN?.trim();
  const github = url.startsWith("https://api.github.com/");
  return { accept: "application/json, application/octet-stream", ...(github && token ? { authorization: `Bearer ${token}` } : {}) };
};

export const httpGet: Http = async (url) => {
  let response: Response;
  try {
    response = await fetch(url, { redirect: "follow", headers: headersFor(url) });
  } catch (error) {
    throw new SyncError([`${url}: ${(error as Error).message} (no network? the sync reads released facts at build time)`]);
  }
  if (!response.ok) throw new SyncError([`${url}: HTTP ${response.status}`]);
  return new Uint8Array(await response.arrayBuffer());
};

export const npmUrl = (name: string): string => `https://registry.npmjs.org/${name}/latest`;
export const pypiUrl = (name: string): string => `https://pypi.org/pypi/${name}/json`;
/** GitHub's API, without a token unless GITHUB_TOKEN is set (`headersFor`; 60 calls an hour without; the cache asks once a day): a repository's latest release, and the repository. */
export const githubReleaseUrl = (repo: string): string => `https://api.github.com/repos/${repo}/releases/latest`;
export const githubRepoUrl = (repo: string): string => `https://api.github.com/repos/${repo}`;
export const tarballUrl = (config: SyncConfig): string =>
  `https://codeload.github.com/${config.plugins.repo}/tar.gz/refs/tags/${config.plugins.ref}`;

/**
 * **The fixtures' answers** — npm's and PyPI's from
 * `fixtures/npm/<name>.json` (`@scope/name` → `scope-name.json`) and
 * `fixtures/pypi/<name>.json`, GitHub's from `fixtures/github/<owner>-<name>.release.json`
 * (the latest release) and `….repo.json` (the repository); anything else is
 * a 404. What `--fixtures` and the tests read instead of the network.
 */
export const fixtureHttp =
  (dir: string): Http =>
  async (url) => {
    const npm = /^https:\/\/registry\.npmjs\.org\/(.+)\/latest$/.exec(url);
    const pypi = /^https:\/\/pypi\.org\/pypi\/([^/]+)\/json$/.exec(url);
    const github = /^https:\/\/api\.github\.com\/repos\/([\w.-]+)\/([\w.-]+)(\/releases\/latest)?$/.exec(url);
    const file =
      npm !== null
        ? join(dir, "npm", `${npm[1].replace(/^@/, "").replace("/", "-")}.json`)
        : pypi !== null
          ? join(dir, "pypi", `${pypi[1]}.json`)
          : github !== null
            ? join(dir, "github", `${github[1]}-${github[2]}.${github[3] === undefined ? "repo" : "release"}.json`)
            : undefined;
    if (file === undefined || !existsSync(file)) throw new SyncError([`${url}: HTTP 404`]);
    return new Uint8Array(readFileSync(file));
  };

/** A day: how long a registry's answer is kept in `.cache/` before it is asked again. */
export const REGISTRY_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * **A registry's JSON answer**, through the cache: kept in
 * `cacheDir/<file>` with when it was fetched, reused while younger than
 * `maxAgeMs` (unless `refresh`), else fetched again. No cache dir: always
 * fetched. A failed fetch fails, whatever the cache holds: a build never
 * ships facts it could not confirm.
 */
export const getJson = async (
  url: string,
  { http, cacheDir, refresh = false, now = Date.now(), maxAgeMs = REGISTRY_MAX_AGE_MS }: { http: Http; cacheDir?: string; refresh?: boolean; now?: number; maxAgeMs?: number },
): Promise<unknown> => {
  const file = cacheDir === undefined ? undefined : join(cacheDir, `${url.replace(/^https:\/\//, "").replace(/[^\w.-]+/g, "_")}.json`);
  if (file !== undefined && !refresh && existsSync(file)) {
    try {
      const cached = JSON.parse(readFileSync(file, "utf8")) as { fetchedAt?: number; url?: string; body?: unknown };
      if (cached.url === url && typeof cached.fetchedAt === "number" && now - cached.fetchedAt < maxAgeMs) return cached.body;
    } catch {
      // A torn or hand-edited cache file: fetched again below.
    }
  }
  const bytes = await http(url);
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch (error) {
    throw new SyncError([`${url}: not JSON (${(error as Error).message})`]);
  }
  if (file !== undefined) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${JSON.stringify({ url, fetchedAt: now, body })}\n`);
  }
  return body;
};

/* --- the plugins repository: a folder, or the pinned tag's tarball ---------- */

export const MANIFEST = ".claude-plugin/marketplace.json";

export type PluginsSource = { dir: string; from: "dir" | "cache" | "download" };

/**
 * **Where the plugins are read from.** `marketplaceDir` (`MARKETPLACE_DIR`)
 * when given: a checkout, as it is. Otherwise the pinned tag's tarball,
 * unpacked once into `cacheDir/<owner>-<repo>-<ref>/` (marked complete only
 * once whole) and reused after: a tag doesn't move.
 */
export const resolvePluginsSource = async ({
  config,
  marketplaceDir,
  cacheDir,
  http,
}: {
  config: SyncConfig;
  marketplaceDir?: string;
  cacheDir: string;
  http: Http;
}): Promise<PluginsSource> => {
  if (marketplaceDir !== undefined && marketplaceDir !== "") {
    const dir = resolve(marketplaceDir);
    if (!existsSync(join(dir, MANIFEST))) throw new SyncError([`MARKETPLACE_DIR=${marketplaceDir}: no ${MANIFEST} there`]);
    return { dir, from: "dir" };
  }
  const target = join(cacheDir, `${config.plugins.repo.replace("/", "-")}-${config.plugins.ref}`);
  if (existsSync(join(target, ".complete"))) return { dir: target, from: "cache" };
  const url = tarballUrl(config);
  const bytes = await http(url);
  mkdirSync(cacheDir, { recursive: true });
  // Unpacked in a new, empty folder of its own; moved into place only once whole.
  const work = mkdtempSync(join(cacheDir, ".download-"));
  try {
    const archive = join(work, "source.tar.gz");
    writeFileSync(archive, bytes);
    const tree = join(work, "tree");
    mkdirSync(tree);
    try {
      execFileSync("tar", ["-xzf", archive, "-C", tree, "--strip-components=1"], { stdio: ["ignore", "ignore", "pipe"] });
    } catch (error) {
      throw new SyncError([`${url}: not a tarball tar can unpack (${String((error as { stderr?: Buffer }).stderr ?? error).trim()})`]);
    }
    if (!existsSync(join(tree, MANIFEST))) throw new SyncError([`${url}: the archive has no ${MANIFEST}`]);
    writeFileSync(join(tree, ".complete"), `${url}\n`);
    rmSync(target, { recursive: true, force: true });
    renameSync(tree, target);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  return { dir: target, from: "download" };
};

const readJsonFile = (file: string, shown: string, problems: string[]): Json | undefined => {
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    problems.push(`${shown}: ${existsSync(file) ? `not valid JSON (${(error as Error).message})` : "missing"}`);
    return undefined;
  }
  if (!isObject(value)) {
    problems.push(`${shown}: not a JSON object`);
    return undefined;
  }
  return value;
};

const stringField = (object: Json, key: string): string | undefined => (typeof object[key] === "string" ? (object[key] as string) : undefined);

/** A `SKILL.md`'s frontmatter, parsed — `undefined` when it has none. */
const frontmatterOf = (text: string): unknown => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  return match === null ? undefined : parseYaml(match[1]);
};

/** A release tag's version: `v0.11.0` → `0.11.0`; none for a ref that isn't a version (a branch, a commit). */
export const versionOfTag = (ref: string): string | undefined => (/^v?\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(ref) ? ref.replace(/^v/, "") : undefined);

/**
 * **One plugin's released facts**: its listing in the marketplace manifest,
 * its `plugin.json` and its skills' names and descriptions, at the tag.
 */
export const readPluginRelease = (dir: string, config: SyncConfig, plugin: string, problems: string[], where: string): PluginRelease | undefined => {
  const at = `${config.plugins.repo}@${config.plugins.ref}`;
  const manifest = readJsonFile(join(dir, MANIFEST), `${at}: ${MANIFEST}`, problems);
  if (manifest === undefined) return undefined;
  const marketplace = stringField(manifest, "name");
  if (marketplace === undefined || !KEBAB.test(marketplace)) {
    problems.push(`${at}: ${MANIFEST}: "name" must be a kebab-case name`);
    return undefined;
  }
  const entries = Array.isArray(manifest.plugins) ? manifest.plugins.filter(isObject) : [];
  const entry = entries.find((candidate) => candidate.name === plugin);
  if (entry === undefined) {
    problems.push(`${where}: release.plugins "${plugin}": ${at} lists no such plugin (it has ${entries.map((candidate) => String(candidate.name)).join(", ") || "none"})`);
    return undefined;
  }
  const source = stringField(entry, "source");
  const path = source?.startsWith("./") ? source.slice(2).replace(/\/+$/, "") : undefined;
  if (path === undefined || path === "" || path.split("/").some((part) => part === ".." || part === "." || part === "")) {
    problems.push(`${at}: ${MANIFEST}: plugin "${plugin}": "source" must be a folder inside the repository`);
    return undefined;
  }
  if (!existsSync(join(dir, path)) || !statSync(join(dir, path)).isDirectory()) {
    problems.push(`${at}: plugin "${plugin}": its source ${path}/ is missing`);
    return undefined;
  }
  const json = readJsonFile(join(dir, path, ".claude-plugin/plugin.json"), `${at}: ${path}/.claude-plugin/plugin.json`, problems);
  if (json === undefined) return undefined;
  if (json.name !== plugin) problems.push(`${at}: ${path}/.claude-plugin/plugin.json: "name" is ${JSON.stringify(json.name)}, not "${plugin}"`);

  const skillsDir = join(dir, path, "skills");
  const skills = existsSync(skillsDir)
    ? readdirSync(skillsDir, { withFileTypes: true })
        .filter((folder) => folder.isDirectory() && !folder.name.startsWith("_") && !folder.name.startsWith("."))
        .map((folder) => folder.name)
        .sort()
        .flatMap((folder) => {
          const shown = `${at}: ${path}/skills/${folder}/SKILL.md`;
          const file = join(skillsDir, folder, "SKILL.md");
          if (!existsSync(file)) {
            problems.push(`${shown}: missing`);
            return [];
          }
          let data: unknown;
          try {
            data = frontmatterOf(readFileSync(file, "utf8"));
          } catch (error) {
            problems.push(`${shown}: its frontmatter is not valid YAML (${(error as Error).message.split("\n")[0]})`);
            return [];
          }
          if (!isObject(data) || data.name !== folder) {
            problems.push(`${shown}: its frontmatter name must be "${folder}"`);
            return [];
          }
          const description = typeof data.description === "string" ? data.description.trim() : "";
          return [{ name: folder, invocation: `/${plugin}:${folder}`, description }];
        })
    : [];

  // Its version: its plugin.json's, else the marketplace listing's, else the release tag's (from v0.11.0 the
  // manifests name none: "the version lives only in the tag").
  const ownVersion = stringField(json, "version");
  const listedVersion = stringField(entry, "version");
  const tagVersion = versionOfTag(config.plugins.ref);
  const version = ownVersion ?? listedVersion ?? tagVersion;
  const versionFrom = ownVersion !== undefined ? "plugin.json" : listedVersion !== undefined ? "marketplace" : tagVersion !== undefined ? "tag" : undefined;
  const license = stringField(json, "license");
  return {
    source: "plugins",
    repo: config.plugins.repo,
    ref: config.plugins.ref,
    marketplace,
    plugin,
    ...(version !== undefined && { version }),
    ...(versionFrom !== undefined && { versionFrom }),
    ...(listedVersion !== undefined && { listedVersion }),
    ...(license !== undefined && { license }),
    skills,
    install: [`/plugin marketplace add ${config.plugins.repo}`, `/plugin install ${plugin}@${marketplace}`],
    releaseUrl: `https://github.com/${config.plugins.repo}/releases/tag/${config.plugins.ref}`,
  };
};

/* --- npm and PyPI ------------------------------------------------------------- */

const NPM_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
const PYPI_NAME = /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/;

/** npm's `latest` of each package, in the order the content file lists them; the first is the one to install. */
export const readNpmRelease = async (names: readonly string[], get: (url: string) => Promise<unknown>): Promise<NpmRelease> => {
  const problems: string[] = [];
  const packages: NpmRelease["packages"] = [];
  for (const name of names) {
    const url = npmUrl(name);
    let body: unknown;
    try {
      body = await get(url);
    } catch (error) {
      if (!(error instanceof SyncError)) throw error;
      problems.push(...error.problems.map((problem) => `npm ${name}: ${problem}`));
      continue;
    }
    if (!isObject(body) || body.name !== name || typeof body.version !== "string") {
      problems.push(`npm ${name}: ${url} answered no "name" ${JSON.stringify(name)} and "version"`);
      continue;
    }
    const description = stringField(body, "description");
    const license = stringField(body, "license");
    packages.push({ name, version: body.version, ...(description !== undefined && { description }), ...(license !== undefined && { license }), url: `https://www.npmjs.com/package/${name}` });
  }
  if (problems.length > 0) throw new SyncError(problems);
  return { source: "npm", packages, install: [`npm install ${names[0]}`] };
};

/** PyPI's latest release of a package. */
export const readPypiRelease = async (name: string, get: (url: string) => Promise<unknown>): Promise<PypiRelease> => {
  const url = pypiUrl(name);
  let body: unknown;
  try {
    body = await get(url);
  } catch (error) {
    if (error instanceof SyncError) throw new SyncError(error.problems.map((problem) => `PyPI ${name}: ${problem}`));
    throw error;
  }
  const info = isObject(body) && isObject(body.info) ? body.info : undefined;
  if (info === undefined || typeof info.version !== "string" || typeof info.name !== "string" || info.name.toLowerCase() !== name.toLowerCase()) {
    throw new SyncError([`PyPI ${name}: ${url} answered no "info" with its "name" and "version"`]);
  }
  const summary = stringField(info, "summary");
  const requiresPython = stringField(info, "requires_python");
  // PEP 639's `license_expression` first; the older free-text `license` only when short (some packages paste the whole text).
  const expression = stringField(info, "license_expression");
  const freeText = stringField(info, "license");
  const license = expression ?? (freeText !== undefined && freeText.length <= 40 ? freeText : undefined);
  return {
    source: "pypi",
    package: name,
    version: info.version,
    ...(summary !== undefined && summary !== "" && { summary }),
    ...(requiresPython !== undefined && requiresPython !== "" && { requiresPython }),
    ...(license !== undefined && license !== "" && { license }),
    url: `https://pypi.org/project/${name}/`,
    install: [`pipx install ${name}`],
  };
};

/* --- GitHub ------------------------------------------------------------------- */

const GITHUB_REPO = /^[\w.-]+\/[\w.-]+$/;

/**
 * **A repository's latest GitHub release** (GitHub never answers a draft or a
 * pre-release there), and the repository's license. A repository with no
 * release is GitHub's 404, and fails like any fetch.
 */
export const readGithubRelease = async (repo: string, get: (url: string) => Promise<unknown>): Promise<GithubRelease> => {
  const ask = async (url: string): Promise<unknown> => {
    try {
      return await get(url);
    } catch (error) {
      if (error instanceof SyncError) throw new SyncError(error.problems.map((problem) => `GitHub ${repo}: ${problem}`));
      throw error;
    }
  };
  const url = githubReleaseUrl(repo);
  const release = await ask(url);
  const tag = isObject(release) ? stringField(release, "tag_name") : undefined;
  const page = isObject(release) ? stringField(release, "html_url") : undefined;
  const published = isObject(release) ? stringField(release, "published_at") : undefined;
  if (!isObject(release) || tag === undefined || page === undefined || !HTTPS.test(page) || published === undefined || !/^\d{4}-\d{2}-\d{2}T/.test(published)) {
    throw new SyncError([`GitHub ${repo}: ${url} answered no "tag_name", "html_url" and "published_at"`]);
  }
  if (release.draft === true || release.prerelease === true) throw new SyncError([`GitHub ${repo}: ${url} answered a draft or a pre-release`]);
  const repository = await ask(githubRepoUrl(repo));
  // "NOASSERTION" is GitHub's "a license it can't name": none shown, as with no license.
  const spdx = isObject(repository) && isObject(repository.license) ? stringField(repository.license, "spdx_id") : undefined;
  const license = spdx !== undefined && spdx !== "" && spdx !== "NOASSERTION" ? spdx : undefined;
  return { repo, tag, version: tag.replace(/^v(?=\d)/, ""), published: published.slice(0, 10), url: page, ...(license !== undefined && { license }) };
};

/* --- the site's words: content/products/<id>.yaml ------------------------------ */

/** What a content file says of its package's release: one source, by name. */
export type ReleaseRequest = { plugins: string } | { npm: string[] } | { pypi: string };

type ProductWords = Omit<Product, "release" | "github"> & { releaseRequest?: ReleaseRequest; githubRequest?: string };

export type Content = { products: ProductWords[]; lab: LabProject[] };

const RELEASED_KEYS = ["name", "family", "order", "accent", "tags", "tagline", "summary", "why", "how", "code", "install", "sessions", "guide", "links", "release"] as const;
const LAB_KEYS = ["name", "family", "order", "accent", "tagline", "summary", "stage", "links"] as const;
/** The links a content file writes; a package's page (npm, PyPI) comes from its release. */
const WRITTEN_LINKS: readonly LinkKind[] = LINK_KINDS.filter((kind) => kind !== "npm" && kind !== "pypi");

const TAG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** `tags`: short kebab-case marks (`claude`), shown as written; none when absent. */
const tagsOf = (object: Json, shown: string, problems: string[]): string[] => {
  const value = object.tags;
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length === 0 || !value.every((tag) => typeof tag === "string" && TAG.test(tag)) || new Set(value).size !== value.length) {
    problems.push(`${shown}: "tags" must be a list of distinct kebab-case words (claude)`);
    return [];
  }
  return value as string[];
};

const unknownKeys = (object: Json, allowed: readonly string[], shown: string, problems: string[]) => {
  for (const key of Object.keys(object)) if (!allowed.includes(key)) problems.push(`${shown}: unknown key "${key}" (allowed: ${allowed.join(", ")})`);
};

const text = (object: Json, key: string, shown: string, problems: string[]): string => {
  const value = object[key];
  if (typeof value !== "string" || value.trim() === "") {
    problems.push(`${shown}: "${key}" must be a non-empty string`);
    return "";
  }
  return value.trim();
};

const integer = (object: Json, key: string, shown: string, problems: string[], min: number, max: number): number => {
  const value = object[key];
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    problems.push(`${shown}: "${key}" must be a whole number from ${min} to ${max}`);
    return min;
  }
  return value;
};

const textList = (object: Json, key: string, shown: string, problems: string[]): string[] => {
  const value = object[key];
  if (!Array.isArray(value) || value.length === 0 || !value.every((item) => typeof item === "string" && item.trim() !== "")) {
    problems.push(`${shown}: "${key}" must be a list of at least one non-empty string`);
    return [];
  }
  return value.map((item: string) => item.trim());
};

const linksOf = (object: Json, shown: string, problems: string[]): ProductLink[] => {
  const value = object.links;
  if (value === undefined) return [];
  if (!isObject(value)) {
    problems.push(`${shown}: "links" must be a mapping of ${WRITTEN_LINKS.join(", ")} to https URLs`);
    return [];
  }
  unknownKeys(value, WRITTEN_LINKS, `${shown}: links`, problems);
  return WRITTEN_LINKS.flatMap((kind) => {
    const url = value[kind];
    if (url === undefined) return [];
    if (typeof url !== "string" || !HTTPS.test(url)) {
      problems.push(`${shown}: links.${kind} must be an https URL`);
      return [];
    }
    return [{ kind, url }];
  });
};

const stepsOf = (object: Json, shown: string, problems: string[]): ProductStep[] => {
  const value = object.how;
  if (!Array.isArray(value) || value.length === 0) {
    problems.push(`${shown}: "how" must be a list of at least one { title, text }`);
    return [];
  }
  return value.flatMap((step: unknown, index: number) => {
    const where = `${shown}: how[${index}]`;
    if (!isObject(step)) {
      problems.push(`${where}: must have a title and a text`);
      return [];
    }
    unknownKeys(step, ["title", "text"], where, problems);
    return [{ title: text(step, "title", where, problems), text: text(step, "text", where, problems) }];
  });
};

const codeOf = (object: Json, shown: string, problems: string[]): CodeSample | undefined => {
  const value = object.code;
  if (value === undefined) return undefined;
  if (!isObject(value)) {
    problems.push(`${shown}: "code" must have a language and a text`);
    return undefined;
  }
  unknownKeys(value, ["language", "text"], `${shown}: code`, problems);
  const language = text(value, "language", `${shown}: code`, problems);
  const body = typeof value.text === "string" ? value.text.replace(/\s+$/, "") : "";
  if (body.trim() === "") problems.push(`${shown}: code.text must be a non-empty string`);
  return { language, text: body };
};

/** `install`: the lines to install it with, one command each, in place of its release's (`pipx install <name>`). */
const installOf = (object: Json, shown: string, problems: string[]): string[] | undefined => {
  const value = object.install;
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length === 0 || !value.every((line) => typeof line === "string" && line.trim() !== "" && !line.includes("\n"))) {
    problems.push(`${shown}: "install" must be a list of at least one command, each on one line`);
    return undefined;
  }
  return value.map((line: string) => line.trim());
};

const sessionsOf = (object: Json, shown: string, contentDir: string, problems: string[]): SessionRef[] => {
  const value = object.sessions;
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length === 0) {
    problems.push(`${shown}: "sessions" must be a list of at least one { path, title, label }`);
    return [];
  }
  return value.flatMap((session: unknown, index: number) => {
    const where = `${shown}: sessions[${index}]`;
    if (!isObject(session)) {
      problems.push(`${where}: must have a path, a title and a label`);
      return [];
    }
    unknownKeys(session, ["path", "title", "label"], where, problems);
    const path = text(session, "path", where, problems);
    if (path !== "" && (!/^sessions\/[\w.-]+(?:\/[\w.-]+)*\.jsonl$/.test(path) || path.includes(".."))) {
      problems.push(`${where}: "path" must be a .jsonl file under content/sessions/ (sessions/<product>/<name>.jsonl)`);
    } else if (path !== "" && !existsSync(join(contentDir, path))) problems.push(`${where}: content/${path} is missing`);
    return [{ path, title: text(session, "title", where, problems), label: text(session, "label", where, problems) }];
  });
};

const PACKAGE_SOURCES = ["plugins", "npm", "pypi"];

/**
 * `release`: at most one package source — `{ plugins: <plugin> }`,
 * `{ npm: [<package>, …] }` or `{ pypi: <package> }` — and/or
 * `{ github: <owner/name> }`, its repository's latest release. Not `github`
 * with `plugins`: a plugin's release is already the marketplace's tag.
 */
const releaseOf = (object: Json, shown: string, problems: string[]): { request?: ReleaseRequest; github?: string } => {
  const value = object.release;
  if (value === undefined) return {};
  const keys = isObject(value) ? Object.keys(value) : [];
  const sources = keys.filter((key) => PACKAGE_SOURCES.includes(key));
  if (!isObject(value) || keys.length === 0 || sources.length > 1 || keys.some((key) => key !== "github" && !PACKAGE_SOURCES.includes(key))) {
    problems.push(`${shown}: "release" must name one package source, { plugins: <plugin> }, { npm: [<package>, …] } or { pypi: <package> }, and/or { github: <owner/name> }`);
    return {};
  }
  let github: string | undefined;
  if (value.github !== undefined) {
    if (sources[0] === "plugins") problems.push(`${shown}: release.github can't go with release.plugins: a plugin's release is already the marketplace's tag`);
    else if (typeof value.github !== "string" || !GITHUB_REPO.test(value.github)) problems.push(`${shown}: release.github must be a GitHub repository, owner/name`);
    else github = value.github;
  }
  const withGithub = <T extends object>(result: T): T & { github?: string } => ({ ...result, ...(github !== undefined && { github }) });
  if (sources[0] === "plugins") {
    if (typeof value.plugins !== "string" || !KEBAB.test(value.plugins)) problems.push(`${shown}: release.plugins must be a plugin's kebab-case name`);
    return { request: { plugins: String(value.plugins) } };
  }
  if (sources[0] === "npm") {
    if (!Array.isArray(value.npm) || value.npm.length === 0 || !value.npm.every((name) => typeof name === "string" && NPM_NAME.test(name))) {
      problems.push(`${shown}: release.npm must be a list of at least one npm package name`);
      return withGithub({});
    }
    return withGithub({ request: { npm: value.npm as string[] } });
  }
  if (sources[0] === "pypi") {
    if (typeof value.pypi !== "string" || !PYPI_NAME.test(value.pypi)) {
      problems.push(`${shown}: release.pypi must be a PyPI package name`);
      return withGithub({});
    }
    return withGithub({ request: { pypi: value.pypi } });
  }
  return withGithub({});
};

const byOrder = <T extends { order: number; name: string }>(a: T, b: T) => a.order - b.order || a.name.localeCompare(b.name);

/**
 * **The site's words**, every file of `content/products/` checked: its name
 * is the product's id (kebab-case); a file with a `stage` (or `family: lab`)
 * is a Lab card (its own, smaller set of keys), shown in the Lab, or in a
 * family's section when its `family` names one; any other file a released
 * product's page.
 * `guide` names a Blog article (`src/views/blog/articles/<guide>.mdx`) that
 * must be there; a session's log must be under `content/sessions/`.
 */
export const readContent = (contentDir: string, articlesDir: string): Content => {
  const problems: string[] = [];
  const dir = join(contentDir, "products");
  const products: ProductWords[] = [];
  const lab: LabProject[] = [];
  const entries = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)) : [];
  if (entries.length === 0) problems.push("content/products/: no product files");
  for (const entry of entries) {
    const shown = `content/products/${entry.name}`;
    if (!entry.isFile() || !entry.name.endsWith(".yaml")) {
      problems.push(`${shown}: not a .yaml file`);
      continue;
    }
    const id = entry.name.slice(0, -".yaml".length);
    if (!KEBAB.test(id)) problems.push(`${shown}: its name must be kebab-case (it is the product's id and address)`);
    let data: unknown;
    try {
      data = parseYaml(readFileSync(join(dir, entry.name), "utf8"));
    } catch (error) {
      problems.push(`${shown}: not valid YAML (${(error as Error).message.split("\n")[0]})`);
      continue;
    }
    if (!isObject(data)) {
      problems.push(`${shown}: not a mapping`);
      continue;
    }
    const family = data.family;
    const base = {
      id,
      name: text(data, "name", shown, problems),
      order: integer(data, "order", shown, problems, 0, 999),
      accent: integer(data, "accent", shown, problems, 0, 7),
      tagline: text(data, "tagline", shown, problems),
      summary: text(data, "summary", shown, problems),
      links: linksOf(data, shown, problems),
    };
    if (family === "lab" || data.stage !== undefined) {
      unknownKeys(data, LAB_KEYS, shown, problems);
      const stage = data.stage;
      if (typeof stage !== "string" || !(LAB_STAGES as readonly string[]).includes(stage)) problems.push(`${shown}: "stage" must be one of ${LAB_STAGES.join(", ")}`);
      if (family !== "lab" && (typeof family !== "string" || !(PRODUCT_FAMILIES as readonly string[]).includes(family))) {
        problems.push(`${shown}: "family" must be one of ${[...PRODUCT_FAMILIES, "lab"].join(", ")}`);
      }
      lab.push({ ...base, ...(family !== "lab" && { family: family as ProductFamily }), stage: stage as LabStage });
      continue;
    }
    if (typeof family !== "string" || !(PRODUCT_FAMILIES as readonly string[]).includes(family)) {
      problems.push(`${shown}: "family" must be one of ${[...PRODUCT_FAMILIES, "lab"].join(", ")}`);
      continue;
    }
    unknownKeys(data, RELEASED_KEYS, shown, problems);
    const code = codeOf(data, shown, problems);
    const install = installOf(data, shown, problems);
    const { request: releaseRequest, github: githubRequest } = releaseOf(data, shown, problems);
    let guide: string | undefined;
    if (data.guide !== undefined) {
      if (typeof data.guide !== "string" || !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(data.guide)) problems.push(`${shown}: "guide" must be a Blog article's path (guides/<name>)`);
      else if (!existsSync(join(articlesDir, `${data.guide}.mdx`))) problems.push(`${shown}: its guide src/views/blog/articles/${data.guide}.mdx is missing`);
      else guide = data.guide;
    }
    products.push({
      ...base,
      family: family as ProductFamily,
      tags: tagsOf(data, shown, problems),
      why: textList(data, "why", shown, problems),
      how: stepsOf(data, shown, problems),
      ...(code !== undefined && { code }),
      ...(install !== undefined && { install }),
      sessions: sessionsOf(data, shown, contentDir, problems),
      ...(guide !== undefined && { guide }),
      ...(releaseRequest !== undefined && { releaseRequest }),
      ...(githubRequest !== undefined && { githubRequest }),
    });
  }
  if (problems.length > 0) throw new SyncError(problems);
  return { products: products.sort(byOrder), lab: lab.sort(byOrder) };
};

/* --- the whole --------------------------------------------------------------- */

/** A package's page link, from its release, after the written ones. */
const packageLinks = (release: Release | undefined): ProductLink[] =>
  release?.source === "npm" ? [{ kind: "npm", url: release.packages[0].url }] : release?.source === "pypi" ? [{ kind: "pypi", url: release.url }] : [];

/**
 * **The catalog**: each product's words with its release read from its
 * source, and its repository's latest GitHub release when it names one. The
 * plugins repository is read only when a product names it.
 */
export const buildCatalog = async ({
  content,
  config,
  plugins,
  getJson: get,
}: {
  content: Content;
  config: SyncConfig;
  /** The plugins repository's folder, resolved only when asked for. */
  plugins: () => Promise<string>;
  getJson: (url: string) => Promise<unknown>;
}): Promise<Catalog> => {
  const problems: string[] = [];
  let pluginsDir: Promise<string> | undefined;
  const products: Product[] = [];
  for (const { releaseRequest, githubRequest, ...words } of content.products) {
    const where = `content/products/${words.id}.yaml`;
    let release: Release | undefined;
    try {
      if (releaseRequest === undefined) release = undefined;
      else if ("plugins" in releaseRequest) {
        pluginsDir ??= plugins();
        release = readPluginRelease(await pluginsDir, config, releaseRequest.plugins, problems, where);
      } else if ("npm" in releaseRequest) release = await readNpmRelease(releaseRequest.npm, get);
      else release = await readPypiRelease(releaseRequest.pypi, get);
    } catch (error) {
      if (!(error instanceof SyncError)) throw error;
      problems.push(...error.problems.map((problem) => `${where}: ${problem}`));
    }
    let github: GithubRelease | undefined;
    try {
      if (githubRequest !== undefined) github = await readGithubRelease(githubRequest, get);
    } catch (error) {
      if (!(error instanceof SyncError)) throw error;
      problems.push(...error.problems.map((problem) => `${where}: ${problem}`));
    }
    products.push({
      ...words,
      links: [...words.links, ...packageLinks(release)].sort((a, b) => LINK_KINDS.indexOf(a.kind) - LINK_KINDS.indexOf(b.kind)),
      ...(release !== undefined && { release }),
      ...(github !== undefined && { github }),
    });
  }
  if (problems.length > 0) throw new SyncError(problems);
  return { products, lab: content.lab };
};

/** Differences worth a line, not a failure: a plugin whose two manifests give different versions. */
export const warningsOf = (catalog: Catalog): string[] =>
  catalog.products.flatMap(({ release }) =>
    release?.source === "plugins" && release.versionFrom === "plugin.json" && release.listedVersion !== undefined && release.listedVersion !== release.version
      ? [`plugin "${release.plugin}": ${release.repo}@${release.ref} lists version ${release.listedVersion}, its plugin.json says ${release.version}`]
      : [],
  );

/** The generated module: the data as a typed constant, so `tsc` holds it to `Catalog`. */
export const renderModule = (catalog: Catalog, from: string): string =>
  [
    `// Generated by scripts/sync-products.ts from content/products/ and ${from}. Do not edit: run \`yarn sync\`.`,
    'import type { Catalog } from "../data/types";',
    "",
    `export const CATALOG: Catalog = ${JSON.stringify(catalog, null, 2)};`,
    "",
  ].join("\n");

export type SyncResult = { catalog: Catalog; out: string; written: boolean; warnings: string[]; plugins?: PluginsSource };

/**
 * **The whole sync**: the config, the words, each release from its source
 * (the network through the cache, or the fixtures), the module written only
 * when it changed (so a running dev server isn't reloaded for nothing).
 */
export const syncProducts = async ({
  root,
  fixtures = false,
  marketplaceDir,
  http = httpGet,
  refresh = false,
  now,
  out = join(root, fixtures ? "src/generated/products.fixtures.ts" : "src/generated/products.ts"),
}: {
  root: string;
  fixtures?: boolean;
  marketplaceDir?: string;
  http?: Http;
  refresh?: boolean;
  now?: number;
  out?: string;
}): Promise<SyncResult> => {
  const config = readConfig(join(root, "products.config.json"));
  const content = readContent(join(root, "content"), join(root, "src/views/blog/articles"));
  const fixturesDir = join(root, "scripts/products/fixtures");
  const source = fixtures ? fixtureHttp(fixturesDir) : http;
  let plugins: PluginsSource | undefined;
  const catalog = await buildCatalog({
    content,
    config,
    plugins: async () => {
      plugins = fixtures
        ? { dir: join(fixturesDir, "plugins"), from: "dir" }
        : await resolvePluginsSource({ config, marketplaceDir, cacheDir: join(root, ".cache/plugins"), http: source });
      return plugins.dir;
    },
    getJson: (url) => getJson(url, { http: source, cacheDir: fixtures ? undefined : join(root, ".cache/registry"), refresh, now }),
  });
  const from = fixtures ? "scripts/products/fixtures/" : `${config.plugins.repo}@${config.plugins.ref}, npm, PyPI and GitHub`;
  const moduleText = renderModule(catalog, from);
  const written = !existsSync(out) || readFileSync(out, "utf8") !== moduleText;
  if (written) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, moduleText);
  }
  return { catalog, out, written, warnings: warningsOf(catalog), ...(plugins !== undefined && { plugins }) };
};
