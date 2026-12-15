import { describe, expect, it } from "vitest";
import type { UIMatch } from "react-router";

import { blogImageUrl, blogRouteMeta } from "./blogRouteMeta";

/* The Blog route's `handle.meta`: `blogPageMeta` as the shell's head reads it. */

const at = (pathname: string) => ({ id: "blog", pathname, params: {}, loaderData: undefined, handle: undefined }) as UIMatch;

describe("blogRouteMeta", () => {
  it("describes an article, its share image as the published file's URL", () => {
    expect(blogRouteMeta(at("/blog/posts/introducing-sdlctools"), "en")).toEqual({
      title: "Introducing sdlctools",
      description: expect.stringMatching(/^sdlctools: a web platform, libraries/),
      kind: "article",
      published: "2026-12-15",
      modified: "2026-12-15",
      tags: ["sdlctools", "agents", "claude-code"],
      languages: ["en", "he"],
      path: "/blog/posts/introducing-sdlctools",
      image: blogImageUrl("posts/cover.png"),
      imageAlt: expect.stringMatching(/^The sdlctools mark/),
    });
    expect(blogImageUrl("posts/cover.png")).toMatch(/cover\.png/);
  });

  it("describes a folder and the Blog's index as websites, with a trailing slash tolerated", () => {
    expect(blogRouteMeta(at("/blog/guides/"), "he")).toMatchObject({ kind: "website", path: "/blog/guides", title: "מדריכים" });
    expect(blogRouteMeta(at("/blog"), "en")).toMatchObject({ kind: "website", path: "/blog", languages: ["en", "he"] });
  });

  it("gives an old address its article's canonical path", () => {
    expect(blogRouteMeta(at("/blog/writing-an-article/draft"), "en")).toMatchObject({ path: "/blog/writing-an-article/a-draft", title: "A draft" });
  });

  it("marks an address that names nothing not to index", () => {
    expect(blogRouteMeta(at("/blog/no-such-article"), "en")).toEqual({ index: false });
  });

  it("has no URL for a file that is not beside an article", () => {
    expect(blogImageUrl("nowhere/x.png")).toBeUndefined();
  });
});
