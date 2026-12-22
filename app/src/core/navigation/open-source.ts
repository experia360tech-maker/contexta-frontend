import { Alert, Linking, Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";

export async function openSource(url: string) {
  if (!/^https?:\/\//i.test(url)) return;
  try {
    if (Platform.OS === "web") await Linking.openURL(url);
    else await WebBrowser.openBrowserAsync(url);
  } catch {
    Alert.alert("Could not open source", "Try opening the article again.");
  }
}
