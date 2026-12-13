import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { buildCacheKey, parseCacheTtl, securityHeaders } from "../../lib/cache.ts";
import { fetchLinks } from "../../notion.ts";

export const GET: APIRoute = async ({ url, locals }) => {
  const cacheTtl = parseCacheTtl(env.CACHE_TTL_SECONDS);
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const cacheKey = buildCacheKey(url.origin, "/api/links");

  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      return cached;
    }
  }

  const result = await fetchLinks(env);
  const response = Response.json(result, {
    headers: {
      "Cache-Control": `public, max-age=60, s-maxage=${cacheTtl}, stale-while-revalidate=60`,
      "X-Links-Source": result.source,
      ...securityHeaders(),
    },
  });

  if (cache && cacheTtl > 0) {
    const putPromise = cache.put(cacheKey, response.clone());
    if (locals.cfContext) {
      locals.cfContext.waitUntil(putPromise);
    } else {
      await putPromise;
    }
  }

  return response;
};
