export type IconName =
  | "globe"
  | "youtube"
  | "instagram"
  | "facebook"
  | "linkedin"
  | "github"
  | "x"
  | "tiktok"
  | "book"
  | "code"
  | "mail"
  | "sparkles"
  | "discord"
  | "twitch";

export type LinkCategory =
  | "Featured"
  | "Content"
  | "Projects"
  | "Social"
  | "Contact";

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  subtitle?: string;
  category?: LinkCategory;
  icon?: IconName;
  order: number;
  featured: boolean;
}

export interface LinksResult {
  links: LinkItem[];
  source: "notion" | "fallback";
  fetchedAt: string;
}

export interface SocialShortcut {
  label: string;
  url: string;
  icon: IconName;
}

export interface ProfileConfig {
  name: string;
  handle: string;
  bio: string;
  location: string;
  avatarUrl: string;
  avatarWebpUrl?: string;
  initials: string;
  siteTitle: string;
  siteDescription: string;
  socials: SocialShortcut[];
}

export interface Env {
  NOTION_DATABASE_ID: string;
  CACHE_TTL_SECONDS?: string;
  NOTION_TOKEN?: string;
  REVALIDATE_SECRET?: string;
}
