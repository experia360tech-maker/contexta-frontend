import React from "react";
import { Pressable, ScrollView, Switch, View, useColorScheme } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "@/core/storage/store";
import { Button, Card, Chip, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
export default function Settings() {
  const router = useRouter(); const p = useStore((s) => s.preferences); const update = useStore((s) => s.updatePreferences); const system = useColorScheme();
  return <Screen><ScrollView contentContainerStyle={{ padding: 21, paddingTop: 55, paddingBottom: 35 }}><Pressable onPress={() => router.back()} style={{ minHeight: 48, justifyContent: "center" }}><Text style={{ color: colors.orange }}>‹ Back</Text></Pressable><Text style={{ fontSize: 30, fontWeight: "700", color: colors.navy }}>Settings</Text><Text style={{ color: colors.inkSoft, marginTop: 5 }}>Make your reading experience yours.</Text>
    <Card style={{ marginTop: 18 }}><Text style={{ fontWeight: "700", color: colors.navy }}>Appearance</Text><Text style={{ color: colors.inkSoft, marginTop: 10 }}>Theme</Text><View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 7 }}>{(["system", "light", "dark"] as const).map((mode) => <Chip key={mode} label={mode === "system" ? `System (${system ?? "light"})` : mode} active={p.theme === mode} onPress={() => update({ theme: mode })} color={colors.orange} />)}</View><Text style={{ color: colors.inkSoft, marginTop: 13 }}>Reading text size · {p.fontSize}</Text><View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}><Button title="A−" secondary onPress={() => update({ fontSize: Math.max(14, p.fontSize - 1) })} /><View style={{ width: 12 }} /><Button title="A+" secondary onPress={() => update({ fontSize: Math.min(26, p.fontSize + 1) })} /></View></Card>
    <Card><View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48 }}><View style={{ flex: 1, paddingRight: 8 }}><Text style={{ fontWeight: "700" }}>Notifications</Text><Text style={{ color: colors.inkSoft, fontSize: 13, marginTop: 3 }}>Preference only; no notifications are sent in Phase 1.</Text></View><Switch value={p.notifications} onValueChange={(notifications) => update({ notifications })} trackColor={{ true: colors.orange }} /></View></Card>
    <Card><Text style={{ color: colors.navy, fontWeight: "700" }}>Reading depth</Text><View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 7 }}>{(["quick", "complete", "deep"] as const).map((depth) => <Chip key={depth} label={depth} active={p.depth === depth} onPress={() => update({ depth })} color={colors.orange} />)}</View></Card>
    <Button title="Login / Registration demo" secondary onPress={() => router.push("/auth")} /><Button title="Share app" secondary onPress={() => {}} /><Text style={{ textAlign: "center", color: colors.inkSoft, marginTop: 20 }}>Contexta · Phase 1 demo · Privacy Policy</Text>
  </ScrollView></Screen>;
}
