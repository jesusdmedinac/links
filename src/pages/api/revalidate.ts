import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { buildCacheKey, securityHeaders, timingSafeEqual } from "../../lib/cache.ts";

export const POST: APIRoute = async ({ request, url }) => {
  if (!env.REVALIDATE_SECRET) {
    return Response.json(
      { error: "Revalidation is not configured" },
      { status: 503, headers: securityHeaders() },
    );
  }

  const authHeader = request.headers.get("Authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : "";

  const valid = token ? await timingSafeEqual(token, env.REVALIDATE_SECRET) : false;
  if (!valid) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401, headers: securityHeaders() },
    );
  }

  const cache = typeof caches !== "undefined" ? caches.default : null;
  if (!cache) {
    return Response.json(
      { revalidated: false, reason: "Cache API unavailable" },
      { headers: securityHeaders() },
    );
  }

  const [purgedHome, purgedApi] = await Promise.all([
    cache.delete(buildCacheKey(url.origin, "/")),
    cache.delete(buildCacheKey(url.origin, "/api/links")),
  ]);

  return Response.json(
    { revalidated: true, purged: { home: purgedHome, api: purgedApi } },
    { headers: securityHeaders() },
  );
};
