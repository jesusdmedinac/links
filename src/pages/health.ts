import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { parseCacheTtl, securityHeaders } from "../lib/cache.ts";

export const GET: APIRoute = async () => {
  return Response.json(
    {
      status: "ok",
      notionConfigured: Boolean(env.NOTION_TOKEN && env.NOTION_DATABASE_ID),
      cacheTtlSeconds: parseCacheTtl(env.CACHE_TTL_SECONDS),
    },
    { headers: securityHeaders() },
  );
};
