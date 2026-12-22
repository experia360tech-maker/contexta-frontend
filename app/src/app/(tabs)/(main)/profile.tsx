import React, { useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { setDailyReminder } from "@/core/storage/reminders";
import { clearRememberedSession } from "@/core/storage/session";
import { useStore } from "@/core/storage/store";
import { Button, Header, ListRow, Screen, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import { useTabBarScroll } from "./_layout";

export default function Profile() {
  const router = useRouter();
  const onScroll = useTabBarScroll();
  const notifications = useStore((s) => s.preferences.notifications);
  const user = useStore((s) => s.user);
  const token = useStore((s) => s.token);
  const refreshAccount = useStore((s) => s.refreshAccount);
  const deleteAccount = useStore((s) => s.deleteAccount);
  const [busy, setBusy] = useState(false);
  const accountAction = async (action: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    try {
      await action();
    } catch (error) {
      Alert.alert("Account action failed", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  };
  const premium = useStore((s) => s.premium);
  const setPremium = useStore((s) => s.setPremium);
  const signOut = useStore((s) => s.signOut);
  const resetAll = useStore((s) => s.resetAll);
  const read = useStore((s) => s.readKnapps.length);
  const quizzes = useStore((s) => s.quizAttempts.length);
  const saved = useStore((s) => s.bookmarks.length + s.bookmarkedNews.length);

  const upgrade = () =>
    Alert.alert("Upgrade to Premium", "Demo build: no payment is taken. Premium Knapps will be unlocked on this device.", [
      { text: "Cancel", style: "cancel" },
      { text: "Unlock", onPress: () => setPremium(true) },
    ]);
  const clearData = () =>
    Alert.alert("Clear local data?", "This removes bookmarks, reading history, quiz scores and preferences from this device.", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: () => void accountAction(async () => { if (notifications) await setDailyReminder(false); await clearRememberedSession(); resetAll(); router.replace("/" as Href); }) },
    ]);

  const confirmDeletion = () =>
    Alert.alert("Delete your account?", "Your account, bookmarks, and quiz history will be permanently deleted.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete account", style: "destructive", onPress: () => void accountAction(async () => {
        await deleteAccount();
        await clearRememberedSession();
      }) },
    ]);

  return (
    <Screen>
      <Header title="Profile" large />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 18, paddingBottom: 110 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: colors.peach, alignItems: "center", justifyContent: "center" }}>
            <MaterialCommunityIcons name="account" size={36} color={colors.orange} />
          </View>
          <View style={{ marginLeft: 14, flex: 1 }}>
            <Text style={{ fontWeight: "700", fontSize: 17, color: colors.navy }}>{user?.name ?? "Your Learning Profile"}</Text>
            <Text style={{ color: colors.inkSoft, marginTop: 3, fontSize: 13 }}>{user?.email ?? "Explore · Learn · Grow"}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", marginTop: 18 }}>
          {[{ v: read, l: "Read" }, { v: quizzes, l: "Quizzes" }, { v: saved, l: "Saved" }].map((s) => (
            <View key={s.l} style={{ flex: 1, alignItems: "center", paddingVertical: 12, marginHorizontal: 4, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line }}>
              <Text style={{ fontSize: 20, fontWeight: "700", color: colors.navy }}>{s.v}</Text>
              <Text style={{ fontSize: 12, color: colors.inkSoft }}>{s.l}</Text>
            </View>
          ))}
        </View>

        <View style={{ marginTop: 18, padding: 16, borderRadius: radius.lg, backgroundColor: colors.peach }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontWeight: "700", fontSize: 16, color: colors.navy }}>{premium ? "Premium Active" : "Premium Plan"}</Text>
            <MaterialCommunityIcons name="crown" size={24} color="#E0A82E" />
          </View>
          <Text style={{ color: colors.inkSoft, fontSize: 13, marginTop: 4 }}>{premium ? "All premium Knapps are unlocked." : "Upgrade for unlimited access to premium content."}</Text>
          {premium ? <Button title="Switch back to Free (demo)" secondary onPress={() => setPremium(false)} /> : <Button title="Preview Premium" onPress={upgrade} />}
        </View>

        <View style={{ marginTop: 10 }}>
          <ListRow icon="heart-outline" label="Interests" onPress={() => router.push("/interests")} />
          <ListRow icon="bookmark-outline" label="Bookmarks" onPress={() => router.push("/bookmarks")} />
          <ListRow icon="tune-variant" label="Preferences" onPress={() => router.push("/settings")} />
          <ListRow icon="trophy-outline" label="Quizzes & scores" onPress={() => router.push("/quiz")} />
          <ListRow icon="newspaper-variant-outline" label="News briefs" onPress={() => router.push("/news")} />
          <ListRow icon="shield-lock-outline" label="Clear device data" onPress={clearData} />
          {token && <ListRow icon="sync" label={busy ? "Please wait…" : "Sync bookmarks and quiz results"} onPress={() => void accountAction(() => refreshAccount(true))} />}
          {token && <ListRow icon="delete-outline" label="Delete account" onPress={confirmDeletion} />}
          {user ? <ListRow icon="logout" label="Sign out" onPress={() => void accountAction(async () => { await clearRememberedSession(); signOut(); })} /> : <ListRow icon="login" label="Sign in" onPress={() => router.push("/auth")} />}
        </View>
      </ScrollView>
    </Screen>
  );
}
