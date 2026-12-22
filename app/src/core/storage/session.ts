import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { ApiError, mobile } from "@/data/mobile-api";
import { useStore, type Profile } from "./store";

const tokenKey = "token";

export async function startSession(token: string, user: Profile, remember: boolean) {
  if (Platform.OS !== "web") {
    if (remember) await SecureStore.setItemAsync(tokenKey, token);
    else await SecureStore.deleteItemAsync(tokenKey);
  }
  useStore.getState().beginSession(token, user);
}

export async function clearRememberedSession() {
  if (Platform.OS !== "web") await SecureStore.deleteItemAsync(tokenKey);
}

export async function restoreSession(isActive: () => boolean) {
  if (Platform.OS === "web") return;
  const token = await SecureStore.getItemAsync(tokenKey);
  if (!token || !isActive() || useStore.getState().token) return;
  try {
    const { user } = await mobile.profile(token);
    if (!isActive() || useStore.getState().token || await SecureStore.getItemAsync(tokenKey) !== token) return;
    if (!isActive() || useStore.getState().token) return;
    useStore.getState().beginSession(token, user);
    await useStore.getState().refreshAccount();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && await SecureStore.getItemAsync(tokenKey) === token) {
      if (useStore.getState().token === token) useStore.getState().signOut();
      await clearRememberedSession();
      return;
    }
    throw error;
  }
}
