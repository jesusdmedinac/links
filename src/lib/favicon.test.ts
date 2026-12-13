import { describe, expect, it } from "vitest";
import { resolveLinkIcon } from "./favicon.ts";

describe("resolveLinkIcon", () => {
  it("uses automatic site favicon when Notion Icon is unset", () => {
    const resolved = resolveLinkIcon("https://www.youtube.com/@jesusdmedinac/");

    expect(resolved).toEqual({
      kind: "favicon",
      src: "https://www.google.com/s2/favicons?domain=youtube.com&sz=64",
      fallbackIcon: "globe",
    });
  });

  it("preserves explicit Notion Icon as an SVG override", () => {
    const resolved = resolveLinkIcon("https://github.com/jesusdmedinac", "github");

    expect(resolved).toEqual({
      kind: "svg",
      icon: "github",
    });
  });

  it("falls back to mail SVG icon for mailto links", () => {
    const resolved = resolveLinkIcon("mailto:hi@jesusdmedinac.com");

    expect(resolved).toEqual({
      kind: "svg",
      icon: "mail",
    });
  });
});
