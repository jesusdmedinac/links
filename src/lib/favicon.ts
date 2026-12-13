import type { IconName } from "../types.ts";

export type ResolvedLinkIcon =
  | {
      kind: "favicon";
      src: string;
      fallbackIcon: IconName;
    }
  | {
      kind: "svg";
      icon: IconName;
    };

export function resolveLinkIcon(
  url: string,
  explicitIcon?: IconName,
): ResolvedLinkIcon {
  if (explicitIcon) {
    return { kind: "svg", icon: explicitIcon };
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol === "mailto:") {
      return { kind: "svg", icon: "mail" };
    }
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      const domain = parsed.hostname.replace(/^www\./, "");
      if (domain) {
        return {
          kind: "favicon",
          src: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`,
          fallbackIcon: "globe",
        };
      }
    }
  } catch {
    // Fall through to SVG fallback
  }

  return { kind: "svg", icon: "globe" };
}
