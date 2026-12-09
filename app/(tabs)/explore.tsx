import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { repositories } from "@/data/repositories";
import { Card, KnappCard, Row, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
export default function Explore() {
  const r = useRouter();
  const { data: cats = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: () => repositories.categories.list(),
  });
  const { data = [] } = useQuery({
    queryKey: ["knapps"],
    queryFn: () => repositories.knapps.list(),
  });
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingTop: 55 }}>
        <Text style={{ fontSize: 30, fontWeight: "700", marginHorizontal: 22 }}>
          Explore
        </Text>
        <Text style={{ color: colors.inkSoft, margin: 22 }}>
          Follow your curiosity somewhere new.
        </Text>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            paddingHorizontal: 12,
          }}
        >
          {cats.map((c) => (
            <Pressable
              key={c.id}
              onPress={() =>
                r.push({
                  pathname: "/(tabs)/search",
                  params: { category: c.id },
                })
              }
              style={{ width: "50%", padding: 6 }}
            >
              <Card>
                <MaterialCommunityIcons
                  name={c.icon as never}
                  size={25}
                  color={c.color}
                />
                <Text style={{ fontWeight: "700", marginTop: 8 }}>
                  {c.name}
                </Text>
              </Card>
            </Pressable>
          ))}
        </View>
        <Text style={{ fontSize: 21, fontWeight: "700", margin: 22 }}>
          Featured subjects
        </Text>
        <Row>
          {data.slice(0, 6).map((k) => (
            <KnappCard
              key={k.id}
              k={k}
              onPress={() => r.push(`/knapp/${k.id}`)}
            />
          ))}
        </Row>
        <Text style={{ fontSize: 21, fontWeight: "700", margin: 22 }}>
          Learning pathways
        </Text>
        {[
          "Understand money",
          "Rights and responsibilities",
          "The building blocks of AI",
        ].map((x, i) => (
          <Pressable key={x} onPress={() => r.push(`/knapp/knapp-${i + 1}`)}>
            <Card style={{ marginHorizontal: 20 }}>
              <Text style={{ fontWeight: "700" }}>{x}</Text>
              <Text style={{ color: colors.muted }}>
                A guided set of Knapps →
              </Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}
