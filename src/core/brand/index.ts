import type { SectionKey } from "@/types";

export const APP_NAME = "Knowledge Hub";
export const TAGLINE = "KNOW MORE. UNDERSTAND BETTER.";
// TODO: replace with real support address and store listing URLs before release.
export const SUPPORT_EMAIL = "support@example.com";
export const STORE_URL = "https://example.com/rate";

export const categoryIcons: Record<string, string> = {
  politics: "bank-outline",
  economy: "chart-line",
  business: "briefcase-outline",
  science: "atom",
  international: "earth",
  law: "scale-balance",
  history: "book-open-page-variant-outline",
};
export const categoryStyle: Record<string, { fg: string; bg: string }> = {
  politics: { fg: "#173B63", bg: "#E6EEF9" },
  economy: { fg: "#269B68", bg: "#EAF5EC" },
  business: { fg: "#F36B32", bg: "#FFF0E6" },
  science: { fg: "#4B5FC9", bg: "#E8ECFA" },
  international: { fg: "#2E8BA6", bg: "#E3F2F6" },
  law: { fg: "#9B6BB2", bg: "#F3E9F7" },
  history: { fg: "#B5802F", bg: "#F7EEDD" },
};
export const styleFor = (categoryId: string) => categoryStyle[categoryId] ?? { fg: "#173B63", bg: "#E6EEF9" };

export const sectionKeys: SectionKey[] = ["what", "why", "when", "where", "who", "how"];
export const popularIds = ["k001", "k002", "k004", "k005", "k003", "k006"];

export const pathways = [
  { id: "money", title: "Understand Money", subtitle: "Rates, prices and taxes", ids: ["k001", "k002", "k003", "k008", "k013"] },
  { id: "rights", title: "India's Constitution", subtitle: "Rights, courts and Parliament", ids: ["k005", "k007", "k015", "k016"] },
  { id: "ai", title: "Building Blocks of AI", subtitle: "Data, models and rules", ids: ["k006", "k018", "k019"] },
];

export function timeAgo(iso: string, now = Date.now()) {
  const mins = Math.max(1, Math.round((now - Date.parse(iso)) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
