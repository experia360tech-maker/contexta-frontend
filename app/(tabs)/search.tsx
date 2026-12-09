import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { repositories } from "@/data/repositories";
import { categories } from "@/data/mock";
import { Card, Empty, Screen, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import type { ReadingDepth } from "@/types";
export default function Search() {
  const p = useLocalSearchParams<{ category?: string }>();
  const r = useRouter();
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [cat, setCat] = useState(p.category ?? "");
  const [depth, setDepth] = useState<ReadingDepth | undefined>();
  useEffect(() => {
    const t = setTimeout(() => setTerm(q), 250);
    return () => clearTimeout(t);
  }, [q]);
  const { data = [] } = useQuery({
    queryKey: ["search", term, cat, depth],
    queryFn: () =>
      repositories.search.search(term, { categoryId: cat || undefined, depth }),
  });
  return (
    <Screen>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: 55, paddingBottom: 30 }}
      >
        <Text style={{ fontSize: 29, fontWeight: "700", margin: 22 }}>
          Search knowledge
        </Text>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Try ‘How does UPI work?’"
          accessibilityLabel="Search by keyword or question"
          style={{
            margin: 18,
            padding: 16,
            backgroundColor: "#fff",
            borderRadius: radius.pill,
            fontSize: 16,
          }}
        />
        <ScrollView horizontal>
          {[{ id: "", name: "All topics" }, ...categories].map((c) => (
            <Pressable key={c.id} onPress={() => setCat(c.id)}>
              <Card
                style={{
                  margin: 4,
                  padding: 10,
                  backgroundColor: cat === c.id ? colors.ink : "#fff",
                }}
              >
                <Text style={{ color: cat === c.id ? "#fff" : colors.ink }}>
                  {c.name}
                </Text>
              </Card>
            </Pressable>
          ))}
        </ScrollView>
        <ScrollView horizontal>
          {([undefined, "quick", "complete", "deep"] as const).map((d) => (
            <Pressable key={d ?? "all"} onPress={() => setDepth(d)}>
              <Card
                style={{
                  margin: 4,
                  padding: 10,
                  backgroundColor: depth === d ? colors.moss : "#fff",
                }}
              >
                <Text style={{ color: depth === d ? "#fff" : colors.ink }}>
                  {d ?? "All depths"}
                </Text>
              </Card>
            </Pressable>
          ))}
        </ScrollView>
        {term ? (
          data.map((k) => (
            <Pressable key={k.id} onPress={() => r.push(`/knapp/${k.id}`)}>
              <Card style={{ marginHorizontal: 18 }}>
                <Text style={{ color: colors.moss, fontWeight: "700" }}>
                  {k.category} · {k.minutes}
                </Text>
                <Text style={{ fontSize: 20, fontWeight: "700", marginTop: 5 }}>
                  {k.title}
                </Text>
                <Text style={{ color: colors.inkSoft }}>{k.intro}</Text>
              </Card>
            </Pressable>
          ))
        ) : (
          <>
            <Text style={{ fontWeight: "700", fontSize: 18, margin: 22 }}>
              Suggested questions
            </Text>
            {[
              "Why do prices go up?",
              "How does UPI work?",
              "What are fundamental rights?",
            ].map((x) => (
              <Pressable key={x} onPress={() => setQ(x)}>
                <Card style={{ marginHorizontal: 18 }}>
                  <Text>↗ {x}</Text>
                </Card>
              </Pressable>
            ))}
          </>
        )}
        {term && data.length === 0 && (
          <Empty title="No matches yet" body="Try a broader phrase." />
        )}
      </ScrollView>
    </Screen>
  );
}
