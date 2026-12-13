import { describe, expect, it } from "vitest";
import { parseCacheTtl } from "./lib/cache.ts";
import { mapNotionPageToLink, sanitizeUrl } from "./notion.ts";

describe("sanitizeUrl", () => {
  it("allows https, http, and mailto URLs", () => {
    expect(sanitizeUrl("https://jesusdmedinac.com")).toBe("https://jesusdmedinac.com/");
    expect(sanitizeUrl("http://example.com/test")).toBe("http://example.com/test");
    expect(sanitizeUrl("mailto:hi@jesusdmedinac.com")).toBe("mailto:hi@jesusdmedinac.com");
  });

  it("rejects javascript and invalid URLs", () => {
    expect(sanitizeUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeUrl("data:text/html,hi")).toBeNull();
    expect(sanitizeUrl("not-a-url")).toBeNull();
    expect(sanitizeUrl("")).toBeNull();
  });
});

describe("mapNotionPageToLink", () => {
  it("maps a complete Notion page into a LinkItem", () => {
    const result = mapNotionPageToLink({
      id: "page-1",
      properties: {
        Title: { type: "title", title: [{ plain_text: "YouTube" }] },
        URL: { type: "url", url: "https://youtube.com/@jesusdmedinac" },
        Subtitle: { type: "rich_text", rich_text: [{ plain_text: "Kotlin & Android" }] },
        Category: { type: "select", select: { name: "Content" } },
        Icon: { type: "select", select: { name: "youtube" } },
        Order: { type: "number", number: 2 },
        Featured: { type: "checkbox", checkbox: true },
      },
    });

    expect(result).toEqual({
      id: "page-1",
      title: "YouTube",
      url: "https://youtube.com/@jesusdmedinac",
      subtitle: "Kotlin & Android",
      category: "Content",
      icon: "youtube",
      order: 2,
      featured: true,
    });
  });

  it("leaves icon undefined when Notion Icon is unset so automatic favicon is used", () => {
    const result = mapNotionPageToLink({
      id: "page-3",
      properties: {
        Title: { type: "title", title: [{ plain_text: "Blog" }] },
        URL: { type: "url", url: "https://blog.jesusdmedinac.com" },
      },
    });

    expect(result?.icon).toBeUndefined();
  });

  it("drops rows with missing title or unsafe URL", () => {
    expect(
      mapNotionPageToLink({
        id: "page-2",
        properties: {
          Title: { type: "title", title: [{ plain_text: "Bad" }] },
          URL: { type: "url", url: "javascript:void(0)" },
        },
      }),
    ).toBeNull();
  });
});

describe("parseCacheTtl", () => {
  it("falls back to 300 seconds for invalid values", () => {
    expect(parseCacheTtl("120")).toBe(120);
    expect(parseCacheTtl("0")).toBe(0);
    expect(parseCacheTtl("-10")).toBe(300);
    expect(parseCacheTtl(undefined)).toBe(300);
  });
});
