import React from "react";
import { Redirect } from "expo-router";
import { useStore } from "@/core/storage/store";
export default function Index() {
  return (
    <Redirect href={useStore((s) => s.onboarded) ? "/(tabs)" : "/onboarding"} />
  );
}
