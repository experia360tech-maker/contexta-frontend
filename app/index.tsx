import React, { useEffect, useState } from "react";
import { Animated, View } from "react-native";
import { Redirect } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useStore } from "@/core/storage/store";
import { colors } from "@/core/theme/tokens";
import { Text } from "@/core/ui";

export default function Splash() {
  const hydrated = useStore((s) => s.hydrated);
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => { Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }).start(); }, [opacity]);
  if (hydrated) return <Redirect href="/(tabs)" />;
  return <View style={{ flex: 1, backgroundColor: colors.paper, alignItems: "center", justifyContent: "center" }}>
    <Animated.View style={{ opacity, alignItems: "center" }}>
      <View style={{ width: 78, height: 78, borderRadius: 24, backgroundColor: colors.orange, alignItems: "center", justifyContent: "center" }}><MaterialCommunityIcons name="lightbulb-on-outline" size={42} color="white" /></View>
      <Text style={{ fontSize: 32, fontWeight: "700", color: colors.navy, marginTop: 18 }}>Contexta</Text>
      <Text style={{ fontSize: 12, letterSpacing: 2, color: colors.orange, marginTop: 10, fontWeight: "700" }}>KNOW MORE. UNDERSTAND BETTER.</Text>
    </Animated.View>
  </View>;
}
