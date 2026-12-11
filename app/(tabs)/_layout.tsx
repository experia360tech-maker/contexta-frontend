import React from "react";
import { Stack } from "expo-router";

export const unstable_settings = { anchor: "(main)" };

export default function LearningLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
