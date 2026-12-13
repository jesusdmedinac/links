import type { LinkItem, ProfileConfig } from "./types.ts";

export const PROFILE: ProfileConfig = {
  name: "Jesús Daniel Medina",
  handle: "@jesusdmedinac",
  bio: "Senior Android & Kotlin Multiplatform Engineer · Content Creator",
  location: "Android · KMP · Compose",
  avatarUrl: "/avatar.jpg",
  avatarWebpUrl: "/avatar.webp",
  initials: "JM",
  siteTitle: "Jesús Daniel Medina (@jesusdmedinac) — Links",
  siteDescription:
    "Links oficiales de Jesús Daniel Medina: portfolio, YouTube, blog técnico, proyectos open source y redes sociales.",
  socials: [
    {
      label: "GitHub",
      url: "https://github.com/jesusdmedinac",
      icon: "github",
    },
    {
      label: "Instagram",
      url: "https://www.instagram.com/jesusdmedinac",
      icon: "instagram",
    },
    {
      label: "Facebook",
      url: "https://www.facebook.com/jesusdmedinac",
      icon: "facebook",
    },
    {
      label: "YouTube",
      url: "https://www.youtube.com/@jesusdmedinac/",
      icon: "youtube",
    },
    {
      label: "LinkedIn",
      url: "https://www.linkedin.com/in/jesusdmedinac/",
      icon: "linkedin",
    },
    {
      label: "X",
      url: "https://x.com/JesusDMedinaC",
      icon: "x",
    },
    {
      label: "TikTok",
      url: "https://www.tiktok.com/@jesusdmedinac",
      icon: "tiktok",
    },
  ],
};

/**
 * Default links displayed when NOTION_TOKEN is not yet configured or if Notion
 * is temporarily unreachable. Also used by `scripts/seed-notion.ts` to populate
 * the Notion database.
 */
export const FALLBACK_LINKS: LinkItem[] = [
  {
    id: "fallback-portfolio",
    title: "Portfolio & Proyectos",
    url: "https://jesusdmedinac.com",
    subtitle: "Android Platform, Kotlin Multiplatform y arquitectura móvil",
    category: "Featured",
    icon: "globe",
    order: 1,
    featured: true,
  },
  {
    id: "fallback-youtube",
    title: "YouTube — Kotlin & Android",
    url: "https://www.youtube.com/@jesusdmedinac/",
    subtitle: "Tutoriales prácticos de Compose, KMP y desarrollo móvil",
    category: "Content",
    icon: "youtube",
    order: 2,
    featured: false,
  },
  {
    id: "fallback-blog",
    title: "Blog Técnico",
    url: "https://blog.jesusdmedinac.com",
    subtitle: "Artículos y guías profundas sobre software e ingeniería",
    category: "Content",
    icon: "book",
    order: 3,
    featured: false,
  },
  {
    id: "fallback-github",
    title: "GitHub — Open Source",
    url: "https://github.com/jesusdmedinac",
    subtitle: "Librerías, demos y código de mis proyectos",
    category: "Projects",
    icon: "github",
    order: 4,
    featured: false,
  },
  {
    id: "fallback-linkedin",
    title: "LinkedIn",
    url: "https://www.linkedin.com/in/jesusdmedinac/",
    subtitle: "Trayectoria profesional y contacto",
    category: "Social",
    icon: "linkedin",
    order: 5,
    featured: false,
  },
  {
    id: "fallback-discord",
    title: "Comunidad en Discord",
    url: "https://discord.gg/v5jv8k5b",
    subtitle: "Charla sobre Kotlin, Android y carrera tech",
    category: "Social",
    icon: "discord",
    order: 6,
    featured: false,
  },
  {
    id: "fallback-x",
    title: "X (Twitter)",
    url: "https://x.com/JesusDMedinaC",
    subtitle: "Notas diarias sobre desarrollo móvil e IA",
    category: "Social",
    icon: "x",
    order: 7,
    featured: false,
  },
  {
    id: "fallback-tiktok",
    title: "TikTok",
    url: "https://www.tiktok.com/@jesusdmedinac",
    subtitle: "Tips rápidos de programación y tecnología",
    category: "Content",
    icon: "tiktok",
    order: 8,
    featured: false,
  },
];
