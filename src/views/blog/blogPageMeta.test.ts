import { describe, expect, it } from "vitest";

import { blogPageMeta } from "./blogPageMeta";

/* A Blog page's metadata, from its path and the registry alone — what the screens title the page with, and what a later `<meta>` or prerender step reads. */

describe("blogPageMeta", () => {
  it("describes an article: its title, description, share image, dates, tags and languages", () => {
    expect(blogPageMeta("posts/introducing-sdlctools", "en")).toEqual({
      kind: "article",
      path: "posts/introducing-sdlctools",
      title: "Introducing sdlctools",
      description: "sdlctools: a web platform, libraries, Python packages, Claude Code plugins and skills for software work with coding agents. Built by agents, for agents.",
      image: "posts/cover.png",
      imageAlt: expect.stringMatching(/^The sdlctools mark/),
      published: "2026-12-15",
      modified: "2026-12-15",
      tags: ["sdlctools", "agents", "claude-code"],
      languages: ["en", "he"],
    });
  });

  it("is in the page's language: the Hebrew words, the English file where there is no Hebrew one", () => {
    expect(blogPageMeta("posts/introducing-sdlctools", "he")).toMatchObject({
      title: "היכרות עם sdlctools",
      description: expect.stringMatching(/^sdlctools: פלטפורמת רשת, ספריות/),
      image: "posts/cover.png",
      imageAlt: expect.stringMatching(/^הסמל של sdlctools/),
    });
    expect(blogPageMeta("guides/cedit", "he")).toMatchObject({ title: "cedit: a short guide", languages: ["en"] });
    expect(blogPageMeta("writing-an-article/a-draft", "he")).toMatchObject({ title: "A draft", languages: ["en"] });
  });

  it("falls back to the summary for a description, and has no image where no level has one", () => {
    const guide = blogPageMeta("writing-an-article/guide", "en");
    expect(guide.description).toBe("Where an article's file goes, the frontmatter that describes it, and what it may embed.");
    expect(guide.image).toBeUndefined();
  });

  it("describes a folder by its name and summary, and the Blog's own index by its description alone", () => {
    expect(blogPageMeta("guides", "he")).toEqual({
      kind: "folder", path: "guides", title: "מדריכים", description: "מדריך קצר לכל מוצר שאין לו תיעוד משלו, מתוך ה-README שלו.", languages: ["en", "he"],
    });
    const root = blogPageMeta("", "en");
    expect(root).toMatchObject({ kind: "folder", path: "", languages: ["en", "he"] });
    expect(root.title).toBeUndefined();
    expect(root.description).toMatch(/^The sdlctools blog/);
  });

  it("gives an old address its article's canonical path, and nothing for a missing one", () => {
    expect(blogPageMeta("writing-an-article/draft", "en")).toEqual({ kind: "redirect", path: "writing-an-article/a-draft", title: "A draft", languages: ["en"] });
    expect(blogPageMeta("nowhere", "en")).toEqual({ kind: "missing", path: "nowhere", languages: [] });
  });
});
