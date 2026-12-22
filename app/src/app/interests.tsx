import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getCategories } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { HOME_ROUTE } from "@/core/navigation/routes";
import { categoryIcons, styleFor } from "@/core/brand";
import { Button, Empty, ErrorView, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";

export default function Interests() {
  const router = useRouter();
  const complete = useStore((s) => s.completeOnboarding);
  const initial = useStore((s) => s.preferences.interests);
  const [selected, setSelected] = useState<string[]>(initial);
  const { data: categories = [], isPending, isError, refetch } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const toggle = (id: string) => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const proceed = () => {
    complete(selected);
    router.replace(HOME_ROUTE);
  };
  return (
    <Screen style={{ backgroundColor: "#FFFFFF" }}>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 64, paddingBottom: 20 }}>
        <Text style={{ fontSize: 28, fontWeight: "700", color: colors.navy }}>Choose Your{"\n"}Interests</Text>
        <Text style={{ color: colors.inkSoft, marginTop: 8 }}>Select categories you&apos;re interested in</Text>
        {isPending ? <Skeleton /> : isError ? <ErrorView retry={() => void refetch()} /> : categories.length === 0 ? <Empty title="No subjects available" body="You can update your interests from Profile." /> : null}
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 20 }}>
          {categories.map((c) => {
            const on = selected.includes(c.id);
            const st = styleFor(c.id);
            return (
              <Pressable
                key={c.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => toggle(c.id)}
                style={{ width: "48.3%", minHeight: 118, marginBottom: 12, padding: 14, alignItems: "center", justifyContent: "center", borderRadius: radius.md, backgroundColor: st.bg, borderWidth: 2, borderColor: on ? colors.orange : "transparent" }}
              >
                {on ? <MaterialCommunityIcons name="check-circle" size={20} color={colors.orange} style={{ position: "absolute", top: 8, right: 8 }} /> : null}
                <MaterialCommunityIcons name={(categoryIcons[c.id] ?? c.icon) as never} size={36} color={st.fg} />
                <Text style={{ fontSize: 13, fontWeight: "700", color: colors.navy, textAlign: "center", marginTop: 10 }}>{c.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingBottom: 36 }}>
        <Button title={selected.length ? `Continue (${selected.length})` : "Continue"} onPress={proceed} />
      </View>
    </Screen>
  );
}
