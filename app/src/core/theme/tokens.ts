import type { ThemeMode } from "@/types";

const light = {
  ink: "#202936",
  inkSoft: "#78818D",
  paper: "#F7F8FA",
  white: "#FFFFFF",
  orange: "#F36B32",
  navy: "#173B63",
  moss: "#269B68",
  clay: "#DC4C4C",
  line: "#E6E9EE",
  muted: "#78818D",
  surface: "#FFFFFF",
  peach: "#FFF0E9",
  sand: "#F0E8DC",
  taupe: "#D9C8B2",
  teal: "#376A89",
  success: "#269B68",
  error: "#DC4C4C",
  what: "#F36B32",
  why: "#173B63",
  when: "#269B68",
  where: "#667CC4",
  who: "#9B6BB2",
  how: "#D19A35",
};
const dark = {
  ...light,
  ink: "#F3F5F8",
  inkSoft: "#A9B3C0",
  paper: "#111A25",
  white: "#1A2735",
  orange: "#FF8958",
  navy: "#94B9E2",
  line: "#2C3B4D",
  muted: "#A9B3C0",
  surface: "#1A2735",
  peach: "#4A3028",
  sand: "#3C352C",
  taupe: "#4A4035",
  teal: "#83B9D7",
  success: "#4BC28D",
  error: "#FF7777",
};
let active: typeof light = light;
export function setColorScheme(mode: ThemeMode, systemIsDark = false) {
  active = mode === "dark" || (mode === "system" && systemIsDark) ? dark : light;
}
export const colors = new Proxy(light, { get: (_target, key: keyof typeof light) => active[key] });
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const dims: Record<string, string> = { what: colors.what, why: colors.why, when: colors.when, where: colors.where, who: colors.who, how: colors.how };
