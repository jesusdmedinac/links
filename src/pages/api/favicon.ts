import type { APIRoute } from "astro";
import { buildCacheKey, securityHeaders } from "../../lib/cache.ts";
import { getFaviconCandidates, sanitizeDomain } from "../../lib/favicon.ts";

const FAVICON_CACHE_TTL = 60 * 60 * 24; // 24 hours
const FETCH_TIMEOUT_MS = 3500;

async function fetchImageCandidate(candidateUrl: string): Promise<Response | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(candidateUrl, {
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "image/svg+xml,image/png,image/webp,image/x-icon,image/*;q=0.8",
        "User-Agent": "jesusdmedinac-links-favicon/1.0",
      },
    });

    if (!res.ok) return null;

    const contentType = res.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.startsWith("image/")) {
      return null;
    }

    const body = await res.arrayBuffer();
    if (body.byteLength === 0 || body.byteLength > 256 * 1024) {
      return null;
    }

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": `public, max-age=${FAVICON_CACHE_TTL}, s-maxage=${FAVICON_CACHE_TTL}, stale-while-revalidate=86400`,
        ...securityHeaders(),
      },
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export const GET: APIRoute = async ({ url, locals }) => {
  const domain = sanitizeDomain(url.searchParams.get("domain"));
  if (!domain) {
    return new Response("Invalid domain", {
      status: 400,
      headers: securityHeaders(),
    });
  }

  const cache = typeof caches !== "undefined" ? caches.default : null;
  const cacheKey = buildCacheKey(url.origin, `/api/favicon?domain=${encodeURIComponent(domain)}`);

  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      return cached;
    }
  }

  for (const candidate of getFaviconCandidates(domain)) {
    const imageResponse = await fetchImageCandidate(candidate);
    if (imageResponse) {
      if (cache) {
        const putPromise = cache.put(cacheKey, imageResponse.clone());
        if (locals.cfContext) {
          locals.cfContext.waitUntil(putPromise);
        } else {
          await putPromise;
        }
      }
      return imageResponse;
    }
  }

  return new Response("Favicon not found", {
    status: 404,
    headers: {
      "Cache-Control": "public, max-age=3600",
      ...securityHeaders(),
    },
  });
};
