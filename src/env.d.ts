/// <reference types="astro/client" />

declare namespace Cloudflare {
  interface Env {
    NOTION_DATABASE_ID: string;
    CACHE_TTL_SECONDS?: string;
    NOTION_TOKEN?: string;
    REVALIDATE_SECRET?: string;
  }
}

interface CacheStorage {
  default: Cache;
}
