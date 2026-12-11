import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useRouter, type Href } from "expo-router";
import Svg, { Path } from "react-native-svg";
import { useStore } from "@/core/storage/store";
import { HOME_ROUTE } from "@/core/navigation/routes";
import { APP_NAME, TAGLINE } from "@/core/brand";
import { Logo, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";

export default function Splash() {
  const router = useRouter();
  const hydrated = useStore((s) => s.hydrated);
  const onboarded = useStore((s) => s.onboarded);
  const [minElapsed, setMinElapsed] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setMinElapsed(true), 1600);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (hydrated && minElapsed) router.replace(onboarded ? HOME_ROUTE : ("/onboarding" as Href));
  }, [hydrated, minElapsed, onboarded, router]);
  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
        <Logo size={110} />
        <Text style={{ fontSize: 32, fontWeight: "700", color: colors.navy, marginTop: 14 }}>{APP_NAME}</Text>
        <Text style={{ fontSize: 11, letterSpacing: 1, color: colors.navy, marginTop: 8 }}>{TAGLINE}</Text>
      </View>
      <Svg width="100%" height={230} viewBox="0 0 400 230" preserveAspectRatio="none" style={{ position: "absolute", bottom: 0 }}>
        <Path d="M0 90 C70 30 130 40 200 80 C270 120 330 110 400 50 L400 230 L0 230 Z" fill="#F36B32" />
        <Path d="M0 140 C80 90 150 100 220 130 C290 160 350 150 400 110 L400 230 L0 230 Z" fill="#173B63" />
      </Svg>
    </View>
  );
}
