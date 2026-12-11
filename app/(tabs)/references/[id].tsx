import { openSource } from "@/core/navigation/open-source";
import React from "react";
import { Pressable, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getKnapp } from "@/data/repositories";
import { Button, Card, Empty, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
export default function References() {
  const { id } = useLocalSearchParams<{ id: string }>(); const router = useRouter(); const { data: knapp } = useQuery({ queryKey: ["knapp", id], queryFn: () => getKnapp(id ?? "") });
  return <Screen><ScrollView contentContainerStyle={{ padding: 22, paddingTop: 55 }}><Pressable onPress={() => router.back()} style={{ minHeight: 48, justifyContent: "center" }}><Text style={{ color: colors.orange }}>‹ Back</Text></Pressable><Text style={{ fontSize: 28, fontWeight: "700", color: colors.navy, marginVertical: 18 }}>References · {knapp?.title ?? ""}</Text>{knapp?.references.length ? knapp.references.map((ref, index) => <Card key={ref.url}><Text style={{ color: colors.orange, fontWeight: "700" }}>{index + 1}. {ref.title}</Text><Text style={{ color: colors.inkSoft, marginTop: 5 }}>{ref.type ?? "Source"}</Text><Button title="Open source" secondary onPress={() => void openSource(ref.url)} /></Card>) : <Empty title="No references listed" body="References will appear here when available." />}</ScrollView></Screen>;
}
