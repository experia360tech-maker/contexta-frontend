import React, { useState } from "react";
import { Alert, Linking, ScrollView, Share, View } from "react-native";
import { useRouter } from "expo-router";
import { setDailyReminder } from "@/core/storage/reminders";
import { useStore } from "@/core/storage/store";
import { APP_NAME, STORE_URL, SUPPORT_EMAIL } from "@/core/brand";
import { Header, ListRow, Screen, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

const sizes = [{ label: "Small", value: 16 }, { label: "Medium", value: 18 }, { label: "Large", value: 21 }];
const depths = ["quick", "complete", "deep"] as const;

export default function Settings() {
  const router = useRouter();
  const p = useStore((s) => s.preferences);
  const update = useStore((s) => s.updatePreferences);
  const user = useStore((s) => s.user);
  const [savingReminder, setSavingReminder] = useState(false);
  const toggleReminder = async (notifications: boolean) => {
    if (savingReminder) return;
    setSavingReminder(true);
    try {
      await setDailyReminder(notifications);
      update({ notifications });
    } catch (error) {
      Alert.alert("Daily reminder", error instanceof Error ? error.message : "Could not update reminders.");
    } finally {
      setSavingReminder(false);
    }
  };
  const open = (url: string | undefined, name: string) => {
    if (!url) { Alert.alert(name, "This destination has not been configured."); return; }
    void Linking.openURL(url).catch(() => Alert.alert(name, "This link could not be opened."));
  };
  const sizeIndex = Math.max(0, sizes.findIndex((s) => s.value >= p.fontSize));
  const cycleSize = () => update({ fontSize: sizes[(sizeIndex + 1) % sizes.length].value });
  const cycleDepth = () => update({ depth: depths[(depths.indexOf(p.depth) + 1) % depths.length] });

  return (
    <Screen>
      <Header title="Settings" onBack={() => router.back()} large />
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 30 }}>
        <View style={{ borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, overflow: "hidden" }}>
          <ListRow icon="bell-outline" label="Daily quiz reminder" value="9:00 AM" toggle={{ on: p.notifications, set: (on) => void toggleReminder(on) }} />
          <ListRow icon="white-balance-sunny" label="Light Mode" toggle={{ on: p.theme !== "dark", set: (on) => update({ theme: on ? "light" : "dark" }) }} />
          <ListRow icon="format-size" label="Text Size" value={sizes[sizeIndex].label} onPress={cycleSize} />
          <ListRow icon="book-open-variant" label="Reading Depth" value={p.depth[0].toUpperCase() + p.depth.slice(1)} onPress={cycleDepth} />
          <ListRow icon="message-text-outline" label="Feedback" onPress={() => open(SUPPORT_EMAIL && `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`${APP_NAME} feedback`)}`, "Feedback")} />
          <ListRow icon="star-outline" label="Rate Us" onPress={() => open(STORE_URL, "Rate Us")} />
          <ListRow icon="share-variant-outline" label="Share App" onPress={() => void Share.share({ message: `Try ${APP_NAME} — know more, understand better.` })} />
          <ListRow icon="login" label={user ? "Account" : "Login"} value={user?.email} onPress={() => (router.push(user ? "/profile" : "/auth"))} />
        </View>
        <Text style={{ textAlign: "center", color: colors.inkSoft, marginTop: 22, fontSize: 12 }}>{APP_NAME}</Text>
      </ScrollView>
    </Screen>
  );
}
