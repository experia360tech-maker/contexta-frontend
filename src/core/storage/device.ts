import * as SecureStore from "expo-secure-store";
import { createMMKV } from "react-native-mmkv";
export const deviceCache = createMMKV({ id: "contexta-cache" });
export const secureTokens = {
  get: () => SecureStore.getItemAsync("token"),
  set: (value: string) => SecureStore.setItemAsync("token", value),
  clear: () => SecureStore.deleteItemAsync("token"),
};
