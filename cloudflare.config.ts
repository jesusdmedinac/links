import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "links",
    entrypoint: "@astrojs/cloudflare/entrypoints/server",
    compatibilityDate: "2026-12-12",
    compatibilityFlags: ["nodejs_compat"],
    domains: ["links.jesusdmedinac.com"],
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
      SESSION: bindings.kv({ id: "fef6ff5467634a7e942d395725c9bda9" }),
      NOTION_DATABASE_ID: bindings.text("43511756-a8d4-8171-ae59-fa7c5eb23047"),
      CACHE_TTL_SECONDS: bindings.text("300"),
      NOTION_TOKEN: bindings.secret(),
      REVALIDATE_SECRET: bindings.secret(),
    },
  },
});
