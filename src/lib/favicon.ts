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

const DOMAIN_PATTERN = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/;

export function sanitizeDomain(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase().replace(/^www\./, "");
  if (!cleaned || cleaned.length > 253) return null;
  if (!DOMAIN_PATTERN.test(cleaned)) return null;
  // Reject numeric IPv4 addresses and local hostnames
  if (/^\d+(\.\d+)+$/.test(cleaned) || cleaned.endsWith(".local") || cleaned.endsWith(".internal")) {
    return null;
  }
  return cleaned;
}

export function getFaviconCandidates(domain: string): string[] {
  return [
    `https://${domain}/favicon.svg`,
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`,
    `https://${domain}/favicon.ico`,
  ];
}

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
      const domain = sanitizeDomain(parsed.hostname);
      if (domain) {
        return {
          kind: "favicon",
          src: `/api/favicon?domain=${encodeURIComponent(domain)}`,
          fallbackIcon: "globe",
        };
      }
    }
  } catch {
    // Fall through to SVG fallback
  }

  return { kind: "svg", icon: "globe" };
}
