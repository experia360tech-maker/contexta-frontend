import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { categories } from "@/data/mock";
import { useStore } from "@/core/storage/store";
import { Button, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
const slides = [
  [
    "Knowledge, made clearer.",
    "A Knapp brings essential context together so you can understand a subject from every angle.",
  ],
  [
    "See the full picture.",
    "Explore what, why, when, where, who and how with sources you can follow.",
  ],
  ["Learn at your pace.", "Choose interests, reading depth and language."],
];
export default function Onboarding() {
  const r = useRouter();
  const [page, setPage] = useState(0),
    [picked, setPicked] = useState(["economy", "science"]),
    [depth, setDepth] = useState<"quick" | "complete" | "deep">("complete");
  const update = useStore((s) => s.update),
    finish = useStore((s) => s.finishOnboarding);
  const done = () => {
    update({ interests: picked, depth, language: "en" });
    finish();
    r.replace("/(tabs)");
  };
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: 25,
          paddingTop: 70,
          paddingBottom: 35,
        }}
      >
        <Text
          style={{ color: colors.moss, fontWeight: "700", letterSpacing: 2 }}
        >
          KNOW MORE. UNDERSTAND BETTER.
        </Text>
        <View style={{ flex: 1, justifyContent: "center", minHeight: 300 }}>
          <Text style={{ fontSize: 38, fontWeight: "700" }}>
            {page < 3 ? slides[page][0] : "Make it yours."}
          </Text>
          <Text style={{ fontSize: 18, color: colors.inkSoft, marginTop: 12 }}>
            {page < 3 ? slides[page][1] : "Pick topics that interest you."}
          </Text>
        </View>
        {page === 3 && (
          <>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {categories.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() =>
                    setPicked(
                      picked.includes(c.id)
                        ? picked.filter((x) => x !== c.id)
                        : [...picked, c.id],
                    )
                  }
                  style={{
                    padding: 9,
                    margin: 4,
                    borderRadius: 20,
                    backgroundColor: picked.includes(c.id)
                      ? colors.ink
                      : "#fff",
                  }}
                >
                  <Text
                    style={{
                      color: picked.includes(c.id) ? "#fff" : colors.ink,
                    }}
                  >
                    {c.name}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={{ flexDirection: "row", marginVertical: 12 }}>
              {(["quick", "complete", "deep"] as const).map((x) => (
                <Pressable
                  key={x}
                  onPress={() => setDepth(x)}
                  style={{
                    padding: 13,
                    margin: 4,
                    borderRadius: 20,
                    backgroundColor: depth === x ? colors.moss : "#fff",
                  }}
                >
                  <Text style={{ color: depth === x ? "#fff" : colors.ink }}>
                    {x}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text>Language · English ▾</Text>
          </>
        )}
        {page < 3 ? (
          <Button title="Continue" onPress={() => setPage(page + 1)} />
        ) : (
          <Button title="Get started" onPress={done} />
        )}
        <Pressable onPress={done}>
          <Text
            style={{ textAlign: "center", padding: 12, color: colors.inkSoft }}
          >
            Skip for now
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
