import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "jesusdmedinac-links",
    entrypoint: "@astrojs/cloudflare/entrypoints/server",
    compatibilityDate: "2026-12-12",
    compatibilityFlags: ["nodejs_compat"],
    observability: {
      enabled: true,
      logs: {
        enabled: true,
        headSamplingRate: 1,
      },
      traces: {
        enabled: true,
        headSamplingRate: 1,
      },
    },
    env: {
      NOTION_DATABASE_ID: bindings.text("43511756-a8d4-8171-ae59-fa7c5eb23047"),
      CACHE_TTL_SECONDS: bindings.text("300"),
      NOTION_TOKEN: bindings.secret(),
      REVALIDATE_SECRET: bindings.secret(),
    },
  },
});
