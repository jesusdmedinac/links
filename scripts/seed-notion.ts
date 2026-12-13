import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FALLBACK_LINKS } from "../src/config.ts";

const NOTION_API_BASE = "https://api.notion.com/v1";
const NOTION_API_VERSION = "2022-06-28";
const DEFAULT_DATABASE_ID = "43511756-a8d4-8171-ae59-fa7c5eb23047";

function loadDevVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  try {
    const raw = readFileSync(resolve(process.cwd(), ".dev.vars"), "utf8");
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const value = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
      vars[key] = value;
    }
  } catch {
    // .dev.vars is optional if env vars are already exported
  }
  return vars;
}

async function main() {
  const devVars = loadDevVars();
  const token = process.env.NOTION_TOKEN ?? devVars.NOTION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID ?? devVars.NOTION_DATABASE_ID ?? DEFAULT_DATABASE_ID;

  if (!token) {
    console.error("Missing NOTION_TOKEN. Set it in .dev.vars or as an environment variable.");
    process.exit(1);
  }

  console.log(`Seeding ${FALLBACK_LINKS.length} links into Notion database ${databaseId}...`);

  for (const link of FALLBACK_LINKS) {
    const response = await fetch(`${NOTION_API_BASE}/pages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_API_VERSION,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        parent: { database_id: databaseId },
        properties: {
          Title: { title: [{ text: { content: link.title } }] },
          URL: { url: link.url },
          Subtitle: {
            rich_text: link.subtitle ? [{ text: { content: link.subtitle } }] : [],
          },
          Category: link.category ? { select: { name: link.category } } : undefined,
          Icon: link.icon ? { select: { name: link.icon } } : undefined,
          Order: { number: link.order },
          Featured: { checkbox: link.featured },
          Active: { checkbox: true },
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Failed to create "${link.title}": ${response.status} ${errorText}`);
      process.exitCode = 1;
      continue;
    }

    console.log(`  + ${link.order}. ${link.title}`);
  }

  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
