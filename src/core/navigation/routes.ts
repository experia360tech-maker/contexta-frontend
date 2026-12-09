import type { Href } from "expo-router";

// Home is intentionally hidden from the three-item bottom bar, but remains a
// concrete Expo Router route for launch and brand/header shortcuts.
export const HOME_ROUTE = "/(tabs)/index" as Href;
