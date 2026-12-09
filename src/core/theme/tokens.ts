import type { ThemeMode } from "@/types";

const light = {
  ink: "#0A0F13",
  inkSoft: "#4E575E",
  paper: "#FBF9F9",
  white: "#FFFFFF",
  orange: "#FD2609",
  navy: "#0A0F13",
  moss: "#679D9E",
  clay: "#DC4C4C",
  line: "#E9E5E2",
  muted: "#7B8388",
  surface: "#FFFFFF",
  peach: "#F9C9A4",
  sand: "#C6A177",
  taupe: "#C5AF94",
  teal: "#679D9E",
  success: "#388A6D",
  error: "#DC4C4C",
  what: "#FD2609",
  why: "#679D9E",
  when: "#C6A177",
  where: "#4E7778",
  who: "#C5AF94",
  how: "#F09A72",
};
const dark = {
  ...light,
  ink: "#FBF9F9",
  inkSoft: "#C3C8CA",
  paper: "#101619",
  white: "#1B2427",
  navy: "#FBF9F9",
  orange: "#FF553D",
  line: "#303A3D",
  muted: "#A5AFB1",
  surface: "#1B2427",
  peach: "#654738",
  sand: "#67563F",
  taupe: "#5E564B",
  teal: "#83B8B8",
  success: "#65B995",
  error: "#FF8176",
};
let active: typeof light = light;
export function setColorScheme(mode: ThemeMode, systemIsDark = false) {
  active = mode === "dark" || (mode === "system" && systemIsDark) ? dark : light;
}
export const colors = new Proxy(light, { get: (_target, key: keyof typeof light) => active[key] });
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const dims: Record<string, string> = { what: colors.what, why: colors.why, when: colors.when, where: colors.where, who: colors.who, how: colors.how };
