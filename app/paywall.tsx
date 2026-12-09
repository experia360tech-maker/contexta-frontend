import React from "react";
import { Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Button, Card, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
export default function Paywall() {
  const r = useRouter();
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 55 }}>
        <Pressable onPress={() => r.back()}>
          <Text>‹ Not now</Text>
        </Pressable>
        <Text style={{ color: colors.moss, fontWeight: "700", marginTop: 24 }}>
          KNIPPY PREMIUM
        </Text>
        <Text style={{ fontSize: 32, fontWeight: "700", marginVertical: 8 }}>
          Go a little further.
        </Text>
        {[
          ["Free", "₹0"],
          ["Premium", "₹149 / month"],
          ["Premium", "₹999 / year"],
          ["Premium Plus", "₹1,999 / year"],
        ].map((x) => (
          <Card key={x[1]}>
            <Text style={{ fontSize: 20, fontWeight: "700" }}>
              {x[0]} · {x[1]}
            </Text>
            <Text style={{ color: colors.inkSoft }}>
              Placeholder plan for deeper guides and AI conversations.
            </Text>
          </Card>
        ))}
        <Button title="Continue with Free" onPress={() => r.back()} />
        <Text style={{ textAlign: "center", color: colors.muted }}>
          No purchase is made in this frontend demo.
        </Text>
      </ScrollView>
    </Screen>
  );
}
