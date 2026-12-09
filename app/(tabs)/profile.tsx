import React from "react";
import { Pressable, ScrollView, Switch, View } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "@/core/storage/store";
import { Button, Card, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
export default function Profile() {
  const r = useRouter();
  const d = useStore((s) => s.depth),
    set = useStore((s) => s.setDepth),
    p = useStore((s) => s.preferences),
    update = useStore((s) => s.update);
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{ padding: 55, paddingHorizontal: 20 }}
      >
        <Text style={{ fontSize: 30, fontWeight: "700" }}>Profile</Text>
        <Text style={{ color: colors.inkSoft, marginVertical: 12 }}>
          A curious mind · reader@example.com
        </Text>
        <Card>
          <Text style={{ fontWeight: "700" }}>Reading depth</Text>
          <View style={{ flexDirection: "row", marginTop: 12 }}>
            {(["quick", "complete", "deep"] as const).map((x) => (
              <Pressable
                key={x}
                onPress={() => set(x)}
                style={{
                  flex: 1,
                  padding: 12,
                  backgroundColor: d === x ? colors.ink : colors.surface,
                  borderRadius: 18,
                  marginRight: 5,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: d === x ? "#fff" : colors.ink }}>
                  {x}
                </Text>
              </Pressable>
            ))}
          </View>
        </Card>
        {["Interests", "Language · English", "Text size", "Theme · System"].map(
          (x) => (
            <Card key={x}>
              <Text>{x} ›</Text>
            </Card>
          ),
        )}
        <Card>
          {[
            ["AI personalisation", p.aiConsent, "aiConsent"],
            ["Analytics consent", p.analyticsConsent, "analyticsConsent"],
          ].map(([label, value, key]) => (
            <View
              key={String(key)}
              style={{
                height: 52,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text>{String(label)}</Text>
              <Switch
                value={Boolean(value)}
                onValueChange={(v) =>
                  update({ [key as "aiConsent" | "analyticsConsent"]: v })
                }
              />
            </View>
          ))}
        </Card>
        <Card>
          <Text style={{ fontSize: 20, fontWeight: "700" }}>
            Knippy Premium
          </Text>
          <Text>Quick 2–3 min · Complete 5–8 min · Deep 12–20 min</Text>
          <Button title="View plans" onPress={() => r.push("/paywall")} />
        </Card>
        <Button
          title="Sign in / Create account"
          secondary
          onPress={() => r.push("/auth")}
        />
      </ScrollView>
    </Screen>
  );
}
