import React from "react";
import { FlatList, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Empty, KnappCard, Screen, Skeleton, Text } from "@/core/ui";

export default function Unread() {
  const router = useRouter();
  const { data = [], isLoading } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const read = useStore((state) => state.readKnapps);
  const items = data.filter((item) => !read.includes(item.id));
  if (isLoading) return <Screen><View style={{ padding: 20, paddingTop: 55 }}><Skeleton /></View></Screen>;
  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingTop: 55 }}
        ListHeaderComponent={<View style={{ marginBottom: 16 }}><Text style={{ fontSize: 29, fontWeight: "700" }}>Unread</Text><Text style={{ color: "#78818D", marginTop: 5 }}>{items.length} Knapps waiting for you</Text></View>}
        ListEmptyComponent={<Empty title="You’re all caught up" body="New Knapps will appear here when they’re added to your library." />}
        renderItem={({ item }) => <KnappCard k={item} onPress={() => router.push(`/knapp/${item.id}`)} />}
      />
    </Screen>
  );
}
