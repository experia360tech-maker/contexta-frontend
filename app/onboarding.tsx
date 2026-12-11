import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";

const slides = [
  { title: "Discover Knowledge\nin a Structured Way", body: "Explore Knapps, learn deeply\nand grow every day.", icon: "lightbulb-on-outline" },
  { title: "Understand with\nWhat, Why, When, Where, Who, How", body: "Every topic is broken into six clear questions so nothing is missed.", icon: "help-circle-outline" },
  { title: "Test and\nRemember More", body: "Take short quizzes, save what matters and track your progress.", icon: "trophy-outline" },
] as const;

export default function Onboarding() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const last = index === slides.length - 1;
  const next = () => (last ? router.replace("/interests" as Href) : setIndex(index + 1));
  return (
    <Screen style={{ backgroundColor: "#FFFFFF" }}>
      <View style={{ alignItems: "flex-end", paddingTop: 54, paddingHorizontal: 20 }}>
        <Pressable accessibilityRole="button" onPress={() => router.replace("/interests" as Href)} style={{ minHeight: 44, justifyContent: "center" }}>
          <Text style={{ color: colors.inkSoft, fontWeight: "700" }}>Skip</Text>
        </Pressable>
      </View>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 28 }}>
        {index === 0 ? <Image source={require("../assets/onboarding-reader.png")} contentFit="contain" accessibilityLabel="A reader sitting on books" style={{ width: "100%", height: 236 }} /> : <View style={{ width: 230, height: 230, borderRadius: 115, backgroundColor: colors.peach, alignItems: "center", justifyContent: "center" }}>
          <MaterialCommunityIcons name={slide.icon} size={84} color={colors.orange} />
          <MaterialCommunityIcons name="book-open-page-variant" size={64} color={colors.navy} style={{ marginTop: 6 }} />
        </View>}
        <Text style={{ fontSize: 24, fontWeight: "700", textAlign: "center", color: colors.navy, marginTop: 34, lineHeight: 32 }}>{slide.title}</Text>
        <Text style={{ textAlign: "center", color: colors.inkSoft, marginTop: 12, lineHeight: 23 }}>{slide.body}</Text>
        <View style={{ flexDirection: "row", marginTop: 22 }}>
          {slides.map((_, i) => <View key={i} style={{ width: i === index ? 18 : 7, height: 7, borderRadius: 4, marginHorizontal: 3, backgroundColor: i === index ? colors.orange : colors.line }} />)}
        </View>
      </View>
      <View style={{ paddingHorizontal: 24, paddingBottom: 40 }}>
        <Button title={last ? "Get Started" : "Next"} onPress={next} />
      </View>
    </Screen>
  );
}
