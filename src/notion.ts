import { FALLBACK_LINKS } from "./config.ts";
import type { Env, IconName, LinkCategory, LinkItem, LinksResult } from "./types.ts";

const NOTION_API_VERSION = "2022-06-28";
const NOTION_API_BASE = "https://api.notion.com/v1";

const VALID_ICONS = new Set<IconName>([
  "globe",
  "youtube",
  "instagram",
  "linkedin",
  "github",
  "x",
  "tiktok",
  "book",
  "code",
  "mail",
  "sparkles",
  "discord",
  "twitch",
]);

const VALID_CATEGORIES = new Set<LinkCategory>([
  "Featured",
  "Content",
  "Projects",
  "Social",
  "Contact",
]);

interface NotionRichText {
  plain_text?: string;
}

interface NotionProperty {
  type: string;
  title?: NotionRichText[];
  rich_text?: NotionRichText[];
  url?: string | null;
  number?: number | null;
  checkbox?: boolean;
  select?: { name?: string } | null;
}

interface NotionPage {
  id: string;
  properties: Record<string, NotionProperty | undefined>;
}

interface NotionQueryResponse {
  results: NotionPage[];
}

export function sanitizeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function readPlainText(prop?: NotionProperty): string {
  const items = prop?.title ?? prop?.rich_text ?? [];
  return items
    .map((item) => item.plain_text ?? "")
    .join("")
    .trim();
}

export function mapNotionPageToLink(page: NotionPage): LinkItem | null {
  const props = page.properties;
  const title = readPlainText(props.Title ?? props.Name);
  const url = sanitizeUrl(props.URL?.url);

  if (!title || !url) {
    return null;
  }

  const subtitle = readPlainText(props.Subtitle) || undefined;
  const rawIcon = props.Icon?.select?.name?.toLowerCase() as IconName | undefined;
  const icon: IconName | undefined =
    rawIcon && VALID_ICONS.has(rawIcon) ? rawIcon : undefined;

  const rawCategory = props.Category?.select?.name as LinkCategory | undefined;
  const category =
    rawCategory && VALID_CATEGORIES.has(rawCategory) ? rawCategory : undefined;

  const order = typeof props.Order?.number === "number" ? props.Order.number : 999;
  const featured = Boolean(props.Featured?.checkbox);

  return {
    id: page.id,
    title,
    url,
    subtitle,
    category,
    icon,
    order,
    featured,
  };
}

export async function fetchLinks(env: Env): Promise<LinksResult> {
  const fetchedAt = new Date().toISOString();

  if (!env.NOTION_TOKEN || !env.NOTION_DATABASE_ID) {
    console.log(
      JSON.stringify({
        level: "warn",
        event: "notion_credentials_missing",
        hasToken: Boolean(env.NOTION_TOKEN),
        hasDatabaseId: Boolean(env.NOTION_DATABASE_ID),
      }),
    );
    return {
      links: FALLBACK_LINKS,
      source: "fallback",
      fetchedAt,
    };
  }

  const endpoint = `${NOTION_API_BASE}/databases/${encodeURIComponent(env.NOTION_DATABASE_ID)}/query`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.NOTION_TOKEN}`,
        "Notion-Version": NOTION_API_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: {
          property: "Active",
          checkbox: {
            equals: true,
          },
        },
        sorts: [
          {
            property: "Order",
            direction: "ascending",
          },
        ],
        page_size: 100,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        JSON.stringify({
          level: "error",
          event: "notion_query_failed",
          status: response.status,
          body: errorText.slice(0, 500),
        }),
      );
      return {
        links: FALLBACK_LINKS,
        source: "fallback",
        fetchedAt,
      };
    }

    const data = (await response.json()) as NotionQueryResponse;
    const links = data.results
      .map(mapNotionPageToLink)
      .filter((item): item is LinkItem => item !== null)
      .sort((a, b) => a.order - b.order);

    console.log(
      JSON.stringify({
        level: "info",
        event: "notion_query_success",
        count: links.length,
      }),
    );

    return {
      links,
      source: "notion",
      fetchedAt,
    };
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "error",
        event: "notion_query_exception",
        message: error instanceof Error ? error.message : String(error),
      }),
    );
    return {
      links: FALLBACK_LINKS,
      source: "fallback",
      fetchedAt,
    };
  }
}
