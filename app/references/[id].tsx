import React from "react";
import { ScrollView, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { repositories } from "@/data/repositories";
import { Card, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
export default function References() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const { data: k } = useQuery({
    queryKey: ["knapp", id],
    queryFn: () => repositories.knapps.getById(id ?? ""),
  });
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 55 }}>
        <Pressable onPress={() => r.back()}>
          <Text>‹ Back</Text>
        </Pressable>
        <Text style={{ fontSize: 28, fontWeight: "700", marginVertical: 18 }}>
          References
        </Text>
        {k?.references.map((x, i) => (
          <Card key={x.id}>
            <Text style={{ color: colors.moss, fontWeight: "700" }}>
              {i + 1}. {x.title}
            </Text>
            <Text>
              {x.organization} · {x.type}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}
