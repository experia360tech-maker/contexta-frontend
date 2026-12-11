import "../global.css";
import "@/core/i18n";
import React, { useEffect } from "react";
import { Alert } from "react-native";
import { useStore } from "@/core/storage/store";
import { clearRememberedSession, restoreSession } from "@/core/storage/session";
import { ApiError, handleUnauthorized, mockMode } from "@/data/mobile-api";
import { Stack, useRouter } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useFonts } from "expo-font";
import { Inter_400Regular, Inter_700Bold } from "@expo-google-fonts/inter";
import { SourceSerif4_400Regular } from "@expo-google-fonts/source-serif-4";
const client = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (attempt, error) => attempt === 0 && error instanceof ApiError && (error.status === 0 || error.status >= 500),
    },
  },
});
export default function Layout() {
  const router = useRouter();
  useEffect(() => {
    handleUnauthorized((token) => {
      if (useStore.getState().token !== token) return;
      useStore.getState().signOut();
      void clearRememberedSession().catch((error: Error) => Alert.alert("Could not clear saved session", error.message));
      router.push("/auth");
    });
    return () => handleUnauthorized();
  }, [router]);
  const hydrated = useStore((state) => state.hydrated);
  useEffect(() => {
    if (!hydrated || mockMode) return;
    let active = true;
    void restoreSession(() => active).catch((error: Error) => {
      if (active) Alert.alert("Could not restore your session", error.message);
    });
    return () => { active = false; };
  }, [hydrated]);
  useFonts({
    Inter_400Regular,
    Inter_700Bold,
    SourceSerif4_400Regular,
  });
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={client}>
        <Stack screenOptions={{ headerShown: false }} />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
