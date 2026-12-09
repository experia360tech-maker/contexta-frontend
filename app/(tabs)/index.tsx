import React from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { repositories } from "@/data/repositories";
import {
  Button,
  Card,
  KnappCard,
  Row,
  Screen,
  Skeleton,
  Text,
} from "@/core/ui";
import { colors } from "@/core/theme/tokens";
export default function Home() {
  const r = useRouter();
  const { data = [], isLoading } = useQuery({
    queryKey: ["knapps"],
    queryFn: () => repositories.knapps.list(),
  });
  const open = (id: string) => r.push(`/knapp/${id}`);
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingTop: 56, paddingBottom: 30 }}>
        <Text
          style={{
            marginHorizontal: 22,
            color: colors.moss,
            fontWeight: "700",
            letterSpacing: 2,
          }}
        >
          KNOW MORE. UNDERSTAND BETTER.
        </Text>
        <Text style={{ fontSize: 30, fontWeight: "700", margin: 22 }}>
          Good morning, reader.
        </Text>
        <View style={{ paddingHorizontal: 18 }}>
          <Card style={{ backgroundColor: "#E9EFE8" }}>
            <Text style={{ color: colors.moss, fontWeight: "700" }}>
              TODAY’S KNOWLEDGE
            </Text>
            <Text style={{ fontSize: 25, fontWeight: "700", marginTop: 10 }}>
              How does the repo rate shape your day?
            </Text>
            <Text style={{ color: colors.inkSoft, marginVertical: 8 }}>
              One policy choice can influence loans, savings and the wider
              economy.
            </Text>
            <Button
              title="Explore today’s Knapp"
              onPress={() => open("knapp-1")}
            />
          </Card>
        </View>
        {[
          "Continue reading",
          "Trending subjects",
          "Recommended for you",
          "Recently published",
        ].map((heading, i) => (
          <View key={heading}>
            <Text
              style={{
                fontSize: 21,
                fontWeight: "700",
                marginHorizontal: 22,
                marginVertical: 12,
              }}
            >
              {heading}
            </Text>
            <Row>
              {isLoading ? (
                <Skeleton />
              ) : (
                data
                  .slice(i === 0 ? 0 : i + 1, i === 0 ? 3 : i + 6)
                  .map((k) => (
                    <KnappCard key={k.id} k={k} onPress={() => open(k.id)} />
                  ))
              )}
            </Row>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}
