import { describe, expect, it } from "vitest";
import {
  getFaviconCandidates,
  resolveLinkIcon,
  sanitizeDomain,
} from "./favicon.ts";

describe("resolveLinkIcon", () => {
  it("uses automatic site favicon proxy when Notion Icon is unset", () => {
    const resolved = resolveLinkIcon("https://www.youtube.com/@jesusdmedinac/");

    expect(resolved).toEqual({
      kind: "favicon",
      src: "/api/favicon?domain=youtube.com",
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

describe("sanitizeDomain", () => {
  it("accepts valid public hostnames and rejects unsafe inputs", () => {
    expect(sanitizeDomain("zora.jesusdmedinac.com")).toBe("zora.jesusdmedinac.com");
    expect(sanitizeDomain("WWW.YouTube.com")).toBe("youtube.com");
    expect(sanitizeDomain("localhost")).toBeNull();
    expect(sanitizeDomain("127.0.0.1")).toBeNull();
    expect(sanitizeDomain("evil.com/path?x=1")).toBeNull();
    expect(sanitizeDomain("")).toBeNull();
  });
});

describe("getFaviconCandidates", () => {
  it("prioritizes native /favicon.svg before Google S2 and /favicon.ico", () => {
    expect(getFaviconCandidates("zora.jesusdmedinac.com")).toEqual([
      "https://zora.jesusdmedinac.com/favicon.svg",
      "https://www.google.com/s2/favicons?domain=zora.jesusdmedinac.com&sz=64",
      "https://zora.jesusdmedinac.com/favicon.ico",
    ]);
  });
});
