import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { repositories } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Chip, KnappCard, Row, Screen, Text } from "@/core/ui";
import { colors, dims, radius } from "@/core/theme/tokens";
export default function Intro() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const { data: k } = useQuery({
    queryKey: ["knapp", id],
    queryFn: () => repositories.knapps.getById(id ?? ""),
  });
  const { data: all = [] } = useQuery({
    queryKey: ["knapps"],
    queryFn: () => repositories.knapps.list(),
  });
  const bookmarked = useStore((s) => s.bookmarks.includes(id ?? "")),
    toggle = useStore((s) => s.toggle),
    open = useStore((s) => s.open);
  const loadedId = k?.id;
  const [depth, setDepth] = useState<"quick" | "complete" | "deep">("complete");
  useEffect(() => {
    if (loadedId) open(loadedId);
  }, [loadedId, open]);
  if (!k) return <Screen />;
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{
          padding: 22,
          paddingTop: 55,
          paddingBottom: 35,
        }}
      >
        <Pressable onPress={() => r.back()} style={{ minHeight: 48 }}>
          <Text>‹ Back</Text>
        </Pressable>
        <Text style={{ color: colors.moss, fontWeight: "700", marginTop: 20 }}>
          {k.category.toUpperCase()} · KNOWLEDGE GUIDE
        </Text>
        <Text style={{ fontSize: 34, fontWeight: "700", marginTop: 10 }}>
          {k.title}
        </Text>
        <Text
          style={{
            fontSize: 18,
            lineHeight: 27,
            color: colors.inkSoft,
            marginTop: 12,
          }}
        >
          {k.intro}
        </Text>
        <Card style={{ marginTop: 20 }}>
          <Text style={{ fontWeight: "700" }}>Choose your reading depth</Text>
          <View style={{ flexDirection: "row", marginTop: 12 }}>
            {(["quick", "complete", "deep"] as const).map((x) => (
              <Chip
                key={x}
                label={x}
                active={depth === x}
                onPress={() => setDepth(x)}
                color={colors.moss}
              />
            ))}
          </View>
        </Card>
        <Text style={{ fontSize: 20, fontWeight: "700", marginVertical: 12 }}>
          Key concepts
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {k.keyConcepts.map((x) => (
            <Text
              key={x}
              style={{
                padding: 10,
                backgroundColor: "#E9EFE8",
                borderRadius: radius.pill,
                margin: 4,
                color: colors.moss,
              }}
            >
              {x}
            </Text>
          ))}
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 18,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: "700" }}>In this Knapp</Text>
          <Pressable
            onPress={() => toggle(k.id)}
            accessibilityLabel="Toggle bookmark"
            style={{ padding: 12 }}
          >
            <MaterialCommunityIcons
              name={bookmarked ? "bookmark" : "bookmark-outline"}
              size={24}
              color={colors.moss}
            />
          </Pressable>
        </View>
        {k.sections.map((s, i) => (
          <Chip
            key={s.key}
            label={`${s.key.toUpperCase()} · ${s.title}`}
            color={dims[s.key]}
            onPress={() =>
              r.push(`/reader/${k.id}?section=${s.key}&depth=${depth}`)
            }
          />
        ))}
        <Text style={{ fontSize: 20, fontWeight: "700", marginVertical: 12 }}>
          Related Knapps
        </Text>
        <Row>
          {all
            .filter((x) => k.relatedIds.includes(x.id))
            .map((x) => (
              <KnappCard
                key={x.id}
                k={x}
                onPress={() => r.push(`/knapp/${x.id}`)}
              />
            ))}
        </Row>
        <Button
          title={k.isPremium ? "Explore Premium" : "Start reading →"}
          onPress={() =>
            r.push(k.isPremium ? "/paywall" : `/reader/${k.id}?depth=${depth}`)
          }
        />
        <Button
          title="Ask Knowledge Assistant"
          secondary
          onPress={() => r.push(`/assistant/${k.id}`)}
        />
        <Button
          title="Test my understanding"
          secondary
          onPress={() => r.push(`/quiz/${k.id}`)}
        />
      </ScrollView>
    </Screen>
  );
}
