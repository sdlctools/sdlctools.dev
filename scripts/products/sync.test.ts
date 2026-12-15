/*
  The products sync (`scripts/products/sync.ts`), in plain Node: every
  source from the fixtures (`scripts/products/fixtures/`) or a scratch folder,
  never the network — the plugins repository as a folder and as a tarball, npm,
  PyPI, GitHub's latest release, the cache — and every way each one fails; the content files' checks;
  the whole sync into a scratch root.
*/
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import {
  buildCatalog,
  fixtureHttp,
  getJson,
  githubReleaseUrl,
  githubRepoUrl,
  headersFor,
  npmUrl,
  pypiUrl,
  readConfig,
  readContent,
  readGithubRelease,
  readNpmRelease,
  readPluginRelease,
  versionOfTag,
  readPypiRelease,
  renderModule,
  resolvePluginsSource,
  SyncError,
  syncProducts,
  tarballUrl,
  warningsOf,
  type Http,
  type SyncConfig,
} from "./sync.ts";

const FIXTURES = fileURLToPath(new URL("./fixtures", import.meta.url));
const PLUGINS_DIR = join(FIXTURES, "plugins");
const CONFIG: SyncConfig = { plugins: { repo: "sdlctools/plugins", ref: "v0.11.0" } };

const scratch: string[] = [];
const tempDir = (): string => {
  const dir = mkdtempSync(join(tmpdir(), "products-sync-"));
  scratch.push(dir);
  return dir;
};
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** The problems a call throws, or a failure if it throws none. */
const problemsOf = async (call: () => unknown): Promise<string[]> => {
  try {
    await call();
  } catch (error) {
    if (error instanceof SyncError) return [...error.problems];
    throw error;
  }
  throw new Error("expected a SyncError");
};

const write = (root: string, path: string, text: string) => {
  mkdirSync(join(root, path, ".."), { recursive: true });
  writeFileSync(join(root, path), text);
};

/** A released product's file: every required key, plus `extra` lines. */
const released = (extra = "", family = "python") => `name: Thing
family: ${family}
order: 1
accent: 2
tagline: One line.
summary: A paragraph.
why: [Because.]
how:
  - { title: First, text: Do this. }
${extra}`;

/** A scratch site root: the config, `content/` and the Blog's articles folder, with the files given. */
const siteRoot = (files: Record<string, string>): string => {
  const root = tempDir();
  write(root, "products.config.json", JSON.stringify(CONFIG));
  mkdirSync(join(root, "content/products"), { recursive: true });
  mkdirSync(join(root, "src/views/blog/articles"), { recursive: true });
  for (const [path, text] of Object.entries(files)) write(root, path, text);
  return root;
};

const contentOf = (root: string) => readContent(join(root, "content"), join(root, "src/views/blog/articles"));

/** An `Http` that answers from a map, counting the calls, a 404 for anything else. */
const mapHttp = (answers: Record<string, Uint8Array | string>) => {
  const calls: string[] = [];
  const http: Http = async (url) => {
    calls.push(url);
    const answer = answers[url];
    if (answer === undefined) throw new SyncError([`${url}: HTTP 404`]);
    return typeof answer === "string" ? new TextEncoder().encode(answer) : answer;
  };
  return { http, calls };
};

/** The fixtures' plugins folder as GitHub's tarball would hold it: one top folder. */
const fixturesTarball = (): Uint8Array => {
  const dir = tempDir();
  cpSync(PLUGINS_DIR, join(dir, "plugins-0.10.0"), { recursive: true });
  execFileSync("tar", ["-czf", join(dir, "out.tar.gz"), "-C", dir, "plugins-0.10.0"]);
  return new Uint8Array(readFileSync(join(dir, "out.tar.gz")));
};

describe("the config", () => {
  it("reads products.config.json", () => {
    const root = siteRoot({});
    expect(readConfig(join(root, "products.config.json"))).toEqual(CONFIG);
  });

  it.each([
    ["not JSON", "{", /products\.config\.json: /],
    ["no plugins", "{}", /must be \{ "plugins"/],
    ["a bad repo", JSON.stringify({ plugins: { repo: "plugins", ref: "v1" } }), /plugins\.repo must be owner\/name/],
    ["a bad ref", JSON.stringify({ plugins: { repo: "a/b", ref: "v1 two" } }), /plugins\.ref must be a release tag/],
    ["an unknown key", JSON.stringify({ plugins: { repo: "a/b", ref: "v1", branch: "x" } }), /plugins: unknown key "branch"/],
  ])("refuses %s", async (_case, text, problem) => {
    const root = siteRoot({ "products.config.json": text });
    expect((await problemsOf(() => readConfig(join(root, "products.config.json")))).join("\n")).toMatch(problem);
  });
});

describe("the site's words: content/products/", () => {
  it("reads a released product and a Lab card, each in its order", () => {
    const root = siteRoot({
      "content/products/thing.yaml": released(`code: { language: bash, text: "thing --help\\n" }
sessions:
  - { path: sessions/thing/run.jsonl, title: /thing, label: Run }
guide: guides/thing
links: { repo: "https://github.com/x/thing", docs: "https://x.dev/docs" }
release: { pypi: thing }
tags: [claude]`),
      "content/sessions/thing/run.jsonl": "{}\n",
      "src/views/blog/articles/guides/thing.mdx": "---\ntitle: T\nsummary: S\n---\n\nBody.\n",
      "content/products/idea.yaml": "name: Idea\nfamily: lab\nstage: private\norder: 1\naccent: 7\ntagline: Soon.\nsummary: Early.\n",
    });
    const content = contentOf(root);
    expect(content.products).toEqual([
      {
        id: "thing",
        name: "Thing",
        family: "python",
        order: 1,
        accent: 2,
        tags: ["claude"],
        tagline: "One line.",
        summary: "A paragraph.",
        why: ["Because."],
        how: [{ title: "First", text: "Do this." }],
        code: { language: "bash", text: "thing --help" },
        sessions: [{ path: "sessions/thing/run.jsonl", title: "/thing", label: "Run" }],
        guide: "guides/thing",
        links: [
          { kind: "docs", url: "https://x.dev/docs" },
          { kind: "repo", url: "https://github.com/x/thing" },
        ],
        releaseRequest: { pypi: "thing" },
      },
    ]);
    expect(content.lab).toEqual([{ id: "idea", name: "Idea", order: 1, accent: 7, tagline: "Soon.", summary: "Early.", stage: "private", links: [] }]);
  });

  it.each([
    ["an unknown key", released("colour: red"), /thing\.yaml: unknown key "colour"/],
    ["a missing tagline", released().replace("tagline: One line.\n", ""), /"tagline" must be a non-empty string/],
    ["an unknown family", released("", "gadgets"), /"family" must be one of web, javascript, python, plugins, skills, lab/],
    ["an accent out of the series", released().replace("accent: 2", "accent: 8"), /"accent" must be a whole number from 0 to 7/],
    ["an empty why", released().replace("why: [Because.]", "why: []"), /"why" must be a list of at least one non-empty string/],
    ["a step without a text", released().replace("{ title: First, text: Do this. }", "{ title: First }"), /how\[0\]: "text" must be a non-empty string/],
    ["a link that isn't https", released('links: { repo: "http://x" }'), /links\.repo must be an https URL/],
    ["a package link written by hand", released('links: { npm: "https://npmjs.com/x" }'), /links: unknown key "npm"/],
    ["a missing session log", released("sessions: [{ path: sessions/none.jsonl, title: t, label: l }]"), /content\/sessions\/none\.jsonl is missing/],
    ["a session outside content/sessions", released("sessions: [{ path: ../x.jsonl, title: t, label: l }]"), /must be a \.jsonl file under content\/sessions/],
    ["a missing guide", released("guide: guides/none"), /its guide src\/views\/blog\/articles\/guides\/none\.mdx is missing/],
    ["two release sources", released("release: { npm: [a], pypi: b }"), /"release" must name one package source/],
    ["an unknown release source", released("release: { cargo: thing }"), /"release" must name one package source/],
    ["an empty release", released("release: {}"), /"release" must name one package source/],
    ["a GitHub release that isn't owner/name", released("release: { github: thing }"), /release\.github must be a GitHub repository, owner\/name/],
    ["a GitHub release beside a plugin's", released("release: { plugins: stack, github: sdlctools/plugins }", "plugins"), /release\.github can't go with release\.plugins/],
    ["tags that aren't kebab-case words", released("tags: [Claude Code]"), /"tags" must be a list of distinct kebab-case words/],
    ["a tag twice", released("tags: [claude, claude]"), /"tags" must be a list of distinct kebab-case words/],
    ["a Lab card in a family that isn't one", "name: Idea\nfamily: gadgets\nstage: private\norder: 1\naccent: 7\ntagline: Soon.\nsummary: Early.\n", /"family" must be one of web, javascript, python, plugins, skills, lab/],
    ["an empty install", released("install: []"), /"install" must be a list of at least one command, each on one line/],
    ["an install line that isn't one line", released('install: ["a\\nb"]'), /"install" must be a list of at least one command, each on one line/],
    ["a bad npm name", released("release: { npm: [Not A Name] }"), /release\.npm must be a list of at least one npm package name/],
    ["code without a text", released("code: { language: bash }"), /code\.text must be a non-empty string/],
    ["not YAML", "name: [", /thing\.yaml: not valid YAML/],
    ["not a mapping", "- a\n- b\n", /thing\.yaml: not a mapping/],
  ])("refuses %s", async (_case, text, problem) => {
    const root = siteRoot({ "content/products/thing.yaml": text });
    expect((await problemsOf(() => contentOf(root))).join("\n")).toMatch(problem);
  });

  it("reads install lines written in place of the release's", () => {
    const root = siteRoot({ "content/products/thing.yaml": released('release: { pypi: thing }\ninstall: ["pip install thing[extra]"]') });
    expect(contentOf(root).products[0]).toMatchObject({ install: ["pip install thing[extra]"], releaseRequest: { pypi: "thing" } });
  });

  it("reads a GitHub release beside a package's, or on its own", () => {
    const root = siteRoot({
      "content/products/both.yaml": released("release: { pypi: thing, github: x/thing }"),
      "content/products/only.yaml": released("release: { github: x/only }"),
    });
    const [both, only] = contentOf(root).products.sort((a, b) => a.id.localeCompare(b.id));
    expect(both).toMatchObject({ releaseRequest: { pypi: "thing" }, githubRequest: "x/thing" });
    expect(only).toMatchObject({ githubRequest: "x/only" });
    expect(only).not.toHaveProperty("releaseRequest");
  });

  it("reads a Lab card a family's section shows: a stage and a product family", () => {
    const root = siteRoot({ "content/products/app.yaml": "name: App\nfamily: web\nstage: in-development\norder: 1\naccent: 0\ntagline: Soon.\nsummary: Early.\n" });
    expect(contentOf(root)).toEqual({ products: [], lab: [{ id: "app", name: "App", family: "web", order: 1, accent: 0, tagline: "Soon.", summary: "Early.", stage: "in-development", links: [] }] });
  });

  it("refuses a Lab card with a released product's keys or no stage", async () => {
    const root = siteRoot({ "content/products/idea.yaml": "name: Idea\nfamily: lab\norder: 1\naccent: 0\ntagline: t\nsummary: s\nwhy: [x]\n" });
    const problems = await problemsOf(() => contentOf(root));
    expect(problems).toEqual(expect.arrayContaining([expect.stringMatching(/idea\.yaml: unknown key "why"/), expect.stringMatching(/"stage" must be one of proof-of-concept, in-development, private/)]));
  });

  it("refuses a file that isn't .yaml, a name that isn't kebab-case, and an empty folder", async () => {
    expect(await problemsOf(() => contentOf(siteRoot({ "content/products/notes.md": "x" })))).toEqual(["content/products/notes.md: not a .yaml file"]);
    expect((await problemsOf(() => contentOf(siteRoot({ "content/products/My_Thing.yaml": released() })))).join("\n")).toMatch(/its name must be kebab-case/);
    expect(await problemsOf(() => contentOf(siteRoot({})))).toEqual(["content/products/: no product files"]);
  });

  it("lists every problem of every file at once", async () => {
    const root = siteRoot({ "content/products/a.yaml": released("x: 1"), "content/products/b.yaml": released("y: 2") });
    expect(await problemsOf(() => contentOf(root))).toEqual([
      expect.stringMatching(/a\.yaml: unknown key "x"/),
      expect.stringMatching(/b\.yaml: unknown key "y"/),
    ]);
  });
});

describe("fetching", () => {
  it("sends GITHUB_TOKEN to GitHub's API only, and nothing without one", () => {
    const env = { GITHUB_TOKEN: "test-token" };
    expect(headersFor(githubReleaseUrl("sdlctools/cedit"), env)).toEqual({ accept: "application/json, application/octet-stream", authorization: "Bearer test-token" });
    expect(headersFor(githubRepoUrl("sdlctools/cedit"), env).authorization).toBe("Bearer test-token");
    expect(headersFor(npmUrl("@conversationjs/react"), env).authorization).toBeUndefined();
    expect(headersFor(pypiUrl("cedit"), env).authorization).toBeUndefined();
    expect(headersFor("https://codeload.github.com/sdlctools/plugins/tar.gz/refs/tags/v0.11.0", env).authorization).toBeUndefined();
    expect(headersFor("https://api.github.com.evil.example/x", env).authorization).toBeUndefined();
    expect(headersFor(githubReleaseUrl("sdlctools/cedit"), {}).authorization).toBeUndefined();
    expect(headersFor(githubReleaseUrl("sdlctools/cedit"), { GITHUB_TOKEN: " " }).authorization).toBeUndefined();
  });
});

describe("the plugins repository", () => {
  it("reads a plugin's release from its manifests and skills", () => {
    const problems: string[] = [];
    const release = readPluginRelease(PLUGINS_DIR, CONFIG, "jira-sdlc", problems, "content/products/jira-sdlc.yaml");
    expect(problems).toEqual([]);
    expect(release).toMatchObject({
      source: "plugins",
      repo: "sdlctools/plugins",
      ref: "v0.11.0",
      marketplace: "sdlctools",
      plugin: "jira-sdlc",
      // From v0.11.0 neither manifest names a version: the tag's is the plugin's.
      version: "0.11.0",
      versionFrom: "tag",
      license: "Apache-2.0",
      install: ["/plugin marketplace add sdlctools/plugins", "/plugin install jira-sdlc@sdlctools"],
      releaseUrl: "https://github.com/sdlctools/plugins/releases/tag/v0.11.0",
    });
    // Every folder of skills/ but _shared, by name.
    expect(release?.skills.map((skill) => skill.invocation)).toEqual([
      "/jira-sdlc:handover",
      "/jira-sdlc:jira-task-assigner",
      "/jira-sdlc:jira-task-executor",
      "/jira-sdlc:jira-task-qa",
      "/jira-sdlc:jira-task-reviewer",
      "/jira-sdlc:jst-install",
      "/jira-sdlc:lead",
    ]);
    expect(release?.skills[2].description).toMatch(/^Implements the Jira issue/);
  });

  it("takes a plugin's version from its plugin.json, else the marketplace's listing, else the release tag", () => {
    const dir = tempDir();
    cpSync(PLUGINS_DIR, dir, { recursive: true });
    const manifest = JSON.parse(readFileSync(join(dir, ".claude-plugin/marketplace.json"), "utf8"));
    manifest.plugins[1].version = "0.2.0";
    write(dir, ".claude-plugin/marketplace.json", JSON.stringify(manifest));
    expect(readPluginRelease(dir, CONFIG, "stack", [], "x")).toMatchObject({ version: "0.2.0", versionFrom: "marketplace", listedVersion: "0.2.0" });
    write(dir, "plugins/stack/.claude-plugin/plugin.json", JSON.stringify({ name: "stack", version: "0.1.0" }));
    expect(readPluginRelease(dir, CONFIG, "stack", [], "x")).toMatchObject({ version: "0.1.0", versionFrom: "plugin.json", listedVersion: "0.2.0" });
    // A ref that isn't a version (a branch) gives none.
    const branch = readPluginRelease(PLUGINS_DIR, { plugins: { ...CONFIG.plugins, ref: "main" } }, "stack", [], "x");
    expect(branch?.version).toBeUndefined();
    expect(branch?.versionFrom).toBeUndefined();
  });

  it("reads a tag's version: v0.11.0 → 0.11.0, none for a branch or a commit", () => {
    expect(versionOfTag("v0.11.0")).toBe("0.11.0");
    expect(versionOfTag("1.2.3")).toBe("1.2.3");
    expect(versionOfTag("v1.0.0-rc.1")).toBe("1.0.0-rc.1");
    expect(versionOfTag("main")).toBeUndefined();
    expect(versionOfTag("eefd438")).toBeUndefined();
  });

  it("refuses a plugin the marketplace doesn't list, naming what it lists", () => {
    const problems: string[] = [];
    expect(readPluginRelease(PLUGINS_DIR, CONFIG, "devkit", problems, "content/products/skills.yaml")).toBeUndefined();
    expect(problems).toEqual(['content/products/skills.yaml: release.plugins "devkit": sdlctools/plugins@v0.11.0 lists no such plugin (it has jira-sdlc, stack)']);
  });

  it("refuses a malformed manifest, a skill whose name isn't its folder's, and a missing plugin.json", () => {
    const dir = tempDir();
    cpSync(PLUGINS_DIR, dir, { recursive: true });
    write(dir, "plugins/stack/skills/survey/SKILL.md", "---\nname: other\n---\n");
    rmSync(join(dir, "plugins/jira-sdlc/.claude-plugin/plugin.json"));
    const problems: string[] = [];
    readPluginRelease(dir, CONFIG, "stack", problems, "x");
    readPluginRelease(dir, CONFIG, "jira-sdlc", problems, "x");
    expect(problems).toEqual([
      'sdlctools/plugins@v0.11.0: plugins/stack/skills/survey/SKILL.md: its frontmatter name must be "survey"',
      "sdlctools/plugins@v0.11.0: plugins/jira-sdlc/.claude-plugin/plugin.json: missing",
    ]);
    write(dir, ".claude-plugin/marketplace.json", "{ not json");
    const broken: string[] = [];
    readPluginRelease(dir, CONFIG, "stack", broken, "x");
    expect(broken[0]).toMatch(/^sdlctools\/plugins@v0\.11\.0: \.claude-plugin\/marketplace\.json: not valid JSON/);
  });

  it("reads a local checkout from MARKETPLACE_DIR, as it is, and refuses one without a manifest", async () => {
    const { http, calls } = mapHttp({});
    await expect(resolvePluginsSource({ config: CONFIG, marketplaceDir: PLUGINS_DIR, cacheDir: tempDir(), http })).resolves.toEqual({ dir: PLUGINS_DIR, from: "dir" });
    expect(calls).toEqual([]);
    expect(await problemsOf(() => resolvePluginsSource({ config: CONFIG, marketplaceDir: tempDir(), cacheDir: tempDir(), http }))).toEqual([
      expect.stringMatching(/^MARKETPLACE_DIR=.*: no \.claude-plugin\/marketplace\.json there$/),
    ]);
  });

  it("downloads the pinned tag's tarball once, unpacks it, and reuses it after", async () => {
    const cacheDir = tempDir();
    const { http, calls } = mapHttp({ [tarballUrl(CONFIG)]: fixturesTarball() });
    const first = await resolvePluginsSource({ config: CONFIG, cacheDir, http });
    expect(first).toEqual({ dir: join(cacheDir, "sdlctools-plugins-v0.11.0"), from: "download" });
    expect(existsSync(join(first.dir, ".claude-plugin/marketplace.json"))).toBe(true);
    const second = await resolvePluginsSource({ config: CONFIG, cacheDir, http });
    expect(second.from).toBe("cache");
    expect(calls).toEqual(["https://codeload.github.com/sdlctools/plugins/tar.gz/refs/tags/v0.11.0"]);
  });

  it("fails on a tag that isn't there, a download that isn't a tarball, and an archive with no manifest, leaving no cache", async () => {
    const cacheDir = tempDir();
    expect(await problemsOf(() => resolvePluginsSource({ config: CONFIG, cacheDir, http: mapHttp({}).http }))).toEqual([`${tarballUrl(CONFIG)}: HTTP 404`]);
    expect((await problemsOf(() => resolvePluginsSource({ config: CONFIG, cacheDir, http: mapHttp({ [tarballUrl(CONFIG)]: "not a tarball" }).http }))).join()).toMatch(
      /not a tarball tar can unpack/,
    );
    const empty = tempDir();
    mkdirSync(join(empty, "top"));
    execFileSync("tar", ["-czf", join(empty, "x.tar.gz"), "-C", empty, "top"]);
    expect(await problemsOf(() => resolvePluginsSource({ config: CONFIG, cacheDir, http: mapHttp({ [tarballUrl(CONFIG)]: new Uint8Array(readFileSync(join(empty, "x.tar.gz"))) }).http }))).toEqual([
      `${tarballUrl(CONFIG)}: the archive has no .claude-plugin/marketplace.json`,
    ]);
    expect(existsSync(join(cacheDir, "sdlctools-plugins-v0.11.0"))).toBe(false);
  });
});

describe("npm", () => {
  const get = (url: string) => getJson(url, { http: fixtureHttp(FIXTURES) });

  it("reads each package's latest, the first one to install", async () => {
    const release = await readNpmRelease(["@conversationjs/react", "@conversationjs/core"], get);
    expect(release).toEqual({
      source: "npm",
      packages: [
        { name: "@conversationjs/react", version: "0.1.6", description: expect.stringMatching(/^React hook and components/), license: "MIT", url: "https://www.npmjs.com/package/@conversationjs/react" },
        { name: "@conversationjs/core", version: "0.1.6", description: expect.stringMatching(/^Replay Claude Code session logs/), license: "MIT", url: "https://www.npmjs.com/package/@conversationjs/core" },
      ],
      install: ["npm install @conversationjs/react"],
    });
  });

  it("fails on a package npm doesn't have, and on an answer without a version, naming each", async () => {
    const http = mapHttp({ [npmUrl("broken")]: JSON.stringify({ name: "broken" }) }).http;
    expect(await problemsOf(() => readNpmRelease(["missing", "broken"], (url) => getJson(url, { http })))).toEqual([
      "npm missing: https://registry.npmjs.org/missing/latest: HTTP 404",
      'npm broken: https://registry.npmjs.org/broken/latest answered no "name" "broken" and "version"',
    ]);
  });
});

describe("PyPI", () => {
  const get = (url: string) => getJson(url, { http: fixtureHttp(FIXTURES) });

  it("reads a package's latest release, its license from PEP 639's expression", async () => {
    expect(await readPypiRelease("cedit", get)).toEqual({
      source: "pypi",
      package: "cedit",
      version: "0.3.6",
      summary: "Continuous editing of vendored Markdown via 3-way structural merge",
      requiresPython: ">=3.10",
      license: "MIT",
      url: "https://pypi.org/project/cedit/",
      install: ["pipx install cedit"],
    });
    expect(await readPypiRelease("dream-cli", get)).toMatchObject({ version: "0.1.0", requiresPython: ">=3.11", license: "Apache-2.0" });
  });

  it("takes a short free-text license when there is no expression, and leaves out a long one", async () => {
    const answer = (license: string) => JSON.stringify({ info: { name: "pkg", version: "1.0", license } });
    const short = mapHttp({ [pypiUrl("pkg")]: answer("BSD-3-Clause") }).http;
    expect(await readPypiRelease("pkg", (url) => getJson(url, { http: short }))).toMatchObject({ license: "BSD-3-Clause" });
    const long = mapHttp({ [pypiUrl("pkg")]: answer("Permission is hereby granted, free of charge, to any person obtaining a copy") }).http;
    expect(await readPypiRelease("pkg", (url) => getJson(url, { http: long }))).not.toHaveProperty("license");
  });

  it("fails on a package PyPI doesn't have, and on an answer without its info", async () => {
    expect(await problemsOf(() => readPypiRelease("missing", get))).toEqual(["PyPI missing: https://pypi.org/pypi/missing/json: HTTP 404"]);
    const http = mapHttp({ [pypiUrl("odd")]: JSON.stringify({ releases: {} }) }).http;
    expect(await problemsOf(() => readPypiRelease("odd", (url) => getJson(url, { http })))).toEqual([
      'PyPI odd: https://pypi.org/pypi/odd/json answered no "info" with its "name" and "version"',
    ]);
  });
});

describe("GitHub", () => {
  const get = (url: string) => getJson(url, { http: fixtureHttp(FIXTURES) });

  it("reads a repository's latest release, its version the tag without its v, and the repository's license", async () => {
    expect(await readGithubRelease("sdlctools/xstate-online-editor", get)).toEqual({
      repo: "sdlctools/xstate-online-editor",
      tag: "v0.1.1",
      version: "0.1.1",
      published: "2026-12-12",
      url: "https://github.com/sdlctools/xstate-online-editor/releases/tag/v0.1.1",
      license: "Apache-2.0",
    });
    expect(await readGithubRelease("sdlctools/cedit", get)).toMatchObject({ tag: "v0.3.6", version: "0.3.6", license: "MIT" });
  });

  it("keeps a tag with no v as it is, and leaves out a license GitHub can't name", async () => {
    const http = mapHttp({
      [githubReleaseUrl("x/y")]: JSON.stringify({ tag_name: "2026.1", html_url: "https://github.com/x/y/releases/tag/2026.1", published_at: "2026-01-02T03:04:05Z", draft: false, prerelease: false }),
      [githubRepoUrl("x/y")]: JSON.stringify({ full_name: "x/y", license: { spdx_id: "NOASSERTION" } }),
    }).http;
    const release = await readGithubRelease("x/y", (url) => getJson(url, { http }));
    expect(release).toMatchObject({ tag: "2026.1", version: "2026.1", published: "2026-01-02" });
    expect(release).not.toHaveProperty("license");
  });

  it("fails on a repository with no release, on an answer without its tag, and on a pre-release", async () => {
    expect(await problemsOf(() => readGithubRelease("x/none", get))).toEqual(["GitHub x/none: https://api.github.com/repos/x/none/releases/latest: HTTP 404"]);
    const odd = mapHttp({ [githubReleaseUrl("x/odd")]: JSON.stringify({ name: "odd" }) }).http;
    expect(await problemsOf(() => readGithubRelease("x/odd", (url) => getJson(url, { http: odd })))).toEqual([
      'GitHub x/odd: https://api.github.com/repos/x/odd/releases/latest answered no "tag_name", "html_url" and "published_at"',
    ]);
    const pre = mapHttp({
      [githubReleaseUrl("x/pre")]: JSON.stringify({ tag_name: "v1.0.0-rc.1", html_url: "https://github.com/x/pre/releases/tag/v1.0.0-rc.1", published_at: "2026-01-02T03:04:05Z", prerelease: true }),
    }).http;
    expect(await problemsOf(() => readGithubRelease("x/pre", (url) => getJson(url, { http: pre })))).toEqual([
      "GitHub x/pre: https://api.github.com/repos/x/pre/releases/latest answered a draft or a pre-release",
    ]);
  });
});

describe("a registry's answer, through the cache", () => {
  const URL_ = "https://registry.npmjs.org/pkg/latest";

  it("keeps an answer for a day, asks again after it or when refreshing", async () => {
    const cacheDir = tempDir();
    const { http, calls } = mapHttp({ [URL_]: JSON.stringify({ v: 1 }) });
    const now = 1_000_000_000_000;
    expect(await getJson(URL_, { http, cacheDir, now })).toEqual({ v: 1 });
    expect(await getJson(URL_, { http, cacheDir, now: now + 60_000 })).toEqual({ v: 1 });
    expect(calls).toHaveLength(1);
    await getJson(URL_, { http, cacheDir, now: now + 25 * 60 * 60 * 1000 });
    expect(calls).toHaveLength(2);
    await getJson(URL_, { http, cacheDir, now: now + 25 * 60 * 60 * 1000 + 1, refresh: true });
    expect(calls).toHaveLength(3);
  });

  it("fails when the fetch fails, whatever a stale cache holds", async () => {
    const cacheDir = tempDir();
    await getJson(URL_, { http: mapHttp({ [URL_]: "{}" }).http, cacheDir, now: 0 });
    expect(await problemsOf(() => getJson(URL_, { http: mapHttp({}).http, cacheDir, now: 2 * 24 * 60 * 60 * 1000 }))).toEqual([`${URL_}: HTTP 404`]);
  });

  it("fails on an answer that isn't JSON, and reads a torn cache file again", async () => {
    expect((await problemsOf(() => getJson(URL_, { http: mapHttp({ [URL_]: "<html>" }).http })))[0]).toMatch(/: not JSON/);
    const cacheDir = tempDir();
    const { http, calls } = mapHttp({ [URL_]: "{}" });
    await getJson(URL_, { http, cacheDir, now: 0 });
    write(cacheDir, "registry.npmjs.org_pkg_latest.json", "{ torn");
    await getJson(URL_, { http, cacheDir, now: 1 });
    expect(calls).toHaveLength(2);
  });
});

describe("the catalog", () => {
  it("adds each product's release from its source, the package's page to its links, and reads the plugins only when asked", async () => {
    const root = siteRoot({
      "content/products/lib.yaml": released('links: { repo: "https://github.com/x/lib" }\nrelease: { npm: ["@conversationjs/react"] }', "javascript"),
      "content/products/tool.yaml": released("release: { pypi: cedit }"),
    });
    let asked = 0;
    const catalog = await buildCatalog({
      content: contentOf(root),
      config: CONFIG,
      plugins: async () => {
        asked += 1;
        return PLUGINS_DIR;
      },
      getJson: (url) => getJson(url, { http: fixtureHttp(FIXTURES) }),
    });
    expect(asked).toBe(0);
    expect(catalog.products.find((product) => product.id === "lib")?.links).toEqual([
      { kind: "repo", url: "https://github.com/x/lib" },
      { kind: "npm", url: "https://www.npmjs.com/package/@conversationjs/react" },
    ]);
    expect(catalog.products.find((product) => product.id === "tool")?.release).toMatchObject({ source: "pypi", version: "0.3.6" });
    expect(catalog.products.find((product) => product.id === "tool")?.links).toEqual([{ kind: "pypi", url: "https://pypi.org/project/cedit/" }]);
  });

  it("adds a GitHub release beside a package's release, or on its own", async () => {
    const root = siteRoot({
      "content/products/tool.yaml": released("release: { pypi: cedit, github: sdlctools/cedit }"),
      "content/products/editor.yaml": released("release: { github: sdlctools/xstate-online-editor }", "web"),
    });
    const catalog = await buildCatalog({ content: contentOf(root), config: CONFIG, plugins: async () => PLUGINS_DIR, getJson: (url) => getJson(url, { http: fixtureHttp(FIXTURES) }) });
    const tool = catalog.products.find((product) => product.id === "tool");
    expect(tool?.release).toMatchObject({ source: "pypi", version: "0.3.6" });
    expect(tool?.github).toMatchObject({ repo: "sdlctools/cedit", tag: "v0.3.6" });
    const editor = catalog.products.find((product) => product.id === "editor");
    expect(editor).not.toHaveProperty("release");
    expect(editor?.github).toMatchObject({ version: "0.1.1", published: "2026-12-12", license: "Apache-2.0" });
    expect(editor?.links).toEqual([]);
  });

  it("fails with every source's problem, each under its content file", async () => {
    const root = siteRoot({
      "content/products/a.yaml": released("release: { pypi: missing }"),
      "content/products/b.yaml": released("release: { plugins: devkit }", "plugins"),
      "content/products/c.yaml": released("release: { github: x/none }"),
    });
    const problems = await problemsOf(() =>
      buildCatalog({ content: contentOf(root), config: CONFIG, plugins: async () => PLUGINS_DIR, getJson: (url) => getJson(url, { http: fixtureHttp(FIXTURES) }) }),
    );
    expect(problems).toEqual([
      "content/products/a.yaml: PyPI missing: https://pypi.org/pypi/missing/json: HTTP 404",
      'content/products/b.yaml: release.plugins "devkit": sdlctools/plugins@v0.11.0 lists no such plugin (it has jira-sdlc, stack)',
      "content/products/c.yaml: GitHub x/none: https://api.github.com/repos/x/none/releases/latest: HTTP 404",
    ]);
  });

  it("warns when a plugin's listing and its plugin.json give different versions, and only then", () => {
    const dir = tempDir();
    cpSync(PLUGINS_DIR, dir, { recursive: true });
    write(dir, "plugins/stack/.claude-plugin/plugin.json", JSON.stringify({ name: "stack", version: "0.1.0" }));
    const release = readPluginRelease(dir, CONFIG, "stack", [], "x")!;
    expect(release).toMatchObject({ version: "0.1.0", versionFrom: "plugin.json" });
    const catalog = { products: [{ ...JSON.parse("{}"), release: { ...release, listedVersion: "0.2.0" } }], lab: [] };
    expect(warningsOf(catalog)).toEqual(['plugin "stack": sdlctools/plugins@v0.11.0 lists version 0.2.0, its plugin.json says 0.1.0']);
    expect(warningsOf({ products: [{ ...JSON.parse("{}"), release }], lab: [] })).toEqual([]);
    // No version of its own: the listing's is the plugin's, nothing to warn about.
    const listedOnly = readPluginRelease(PLUGINS_DIR, CONFIG, "stack", [], "x")!;
    expect(warningsOf({ products: [{ ...JSON.parse("{}"), release: { ...listedOnly, listedVersion: "0.2.0" } }], lab: [] })).toEqual([]);
  });

  it("renders a typed module", () => {
    const text = renderModule({ products: [], lab: [] }, "the fixtures");
    expect(text).toContain('import type { Catalog } from "../data/types";');
    expect(text).toContain("export const CATALOG: Catalog = {");
    expect(text.split("\n")[0]).toMatch(/^\/\/ Generated by scripts\/sync-products\.ts from content\/products\/ and the fixtures\. Do not edit/);
  });
});

describe("the whole sync", () => {
  /** A scratch root with this site's own content, and its fixtures. */
  const realRoot = (): string => {
    const root = tempDir();
    const here = fileURLToPath(new URL("../..", import.meta.url));
    cpSync(join(here, "products.config.json"), join(root, "products.config.json"));
    cpSync(join(here, "content"), join(root, "content"), { recursive: true });
    cpSync(join(here, "src/views/blog/articles"), join(root, "src/views/blog/articles"), { recursive: true });
    cpSync(FIXTURES, join(root, "scripts/products/fixtures"), { recursive: true });
    return root;
  };

  it("--fixtures: the site's content with the fixtures' facts, never the network, into products.fixtures.ts", async () => {
    const root = realRoot();
    const { http, calls } = mapHttp({});
    const result = await syncProducts({ root, fixtures: true, http });
    expect(calls).toEqual([]);
    expect(result.out).toBe(join(root, "src/generated/products.fixtures.ts"));
    expect(result.written).toBe(true);
    expect(result.catalog.products.map((product) => product.id).sort()).toEqual(["cedit", "cl10n", "conversationjs", "dream-cli", "jira-sdlc", "jira-sdlc-web", "marketplace", "stack", "xstate-online-editor"]);
    expect(result.catalog.lab.map((project) => project.id)).toEqual(["sayit"]);
    expect(result.warnings).toEqual([]);
    expect(readFileSync(result.out, "utf8")).toContain('"version": "0.11.0"');
    // Unchanged on a second run: not written again, so a running dev server isn't reloaded.
    expect((await syncProducts({ root, fixtures: true })).written).toBe(false);
  });

  it("the network through the cache: the tarball once, each registry's and GitHub's answer once a day", async () => {
    const root = realRoot();
    const answers: Record<string, Uint8Array> = { [tarballUrl(CONFIG)]: fixturesTarball() };
    for (const name of ["react", "core", "element", "server", "redact", "export"])
      answers[npmUrl(`@conversationjs/${name}`)] = new Uint8Array(readFileSync(join(FIXTURES, `npm/conversationjs-${name}.json`)));
    for (const name of ["dream-cli", "cedit", "markdown-localization"]) answers[pypiUrl(name)] = new Uint8Array(readFileSync(join(FIXTURES, `pypi/${name}.json`)));
    for (const name of ["cedit", "cl10n", "conversationjs", "jira-sdlc", "xstate-online-editor"]) {
      answers[githubReleaseUrl(`sdlctools/${name}`)] = new Uint8Array(readFileSync(join(FIXTURES, `github/sdlctools-${name}.release.json`)));
      answers[githubRepoUrl(`sdlctools/${name}`)] = new Uint8Array(readFileSync(join(FIXTURES, `github/sdlctools-${name}.repo.json`)));
    }
    const { http, calls } = mapHttp(answers);
    const result = await syncProducts({ root, http, now: 0 });
    expect(result.out).toBe(join(root, "src/generated/products.ts"));
    expect(result.plugins?.from).toBe("download");
    expect(calls).toHaveLength(20);
    await syncProducts({ root, http, now: 1000 });
    expect(calls).toHaveLength(20);
    expect(readFileSync(result.out, "utf8").split("\n")[0]).toContain("sdlctools/plugins@v0.11.0, npm, PyPI and GitHub");
  });

  it("fails, naming the URL, when a source can't be reached", async () => {
    const root = realRoot();
    const problems = await problemsOf(() => syncProducts({ root, http: mapHttp({}).http }));
    expect(problems).toEqual(
      expect.arrayContaining([
        `content/products/jira-sdlc.yaml: ${tarballUrl(CONFIG)}: HTTP 404`,
        "content/products/cedit.yaml: PyPI cedit: https://pypi.org/pypi/cedit/json: HTTP 404",
        "content/products/conversationjs.yaml: npm @conversationjs/react: https://registry.npmjs.org/@conversationjs/react/latest: HTTP 404",
        "content/products/xstate-online-editor.yaml: GitHub sdlctools/xstate-online-editor: https://api.github.com/repos/sdlctools/xstate-online-editor/releases/latest: HTTP 404",
      ]),
    );
    expect(existsSync(join(root, "src/generated/products.ts"))).toBe(false);
  });
});
