import type { Href } from "expo-router";

// Home lives at /home (inside the tab group). The splash screen owns "/", so the
// two never share a path and the router can always resolve this href.
export const HOME_ROUTE = "/home" as Href;
