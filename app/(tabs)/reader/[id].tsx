import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getKnapp } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button, Card, Chip, Header, Progress, Screen, Text } from "@/core/ui";
import { colors, dims, radius } from "@/core/theme/tokens";
import type { ContentBlock, Section, SectionKey } from "@/types";

const keys: SectionKey[] = ["what", "why", "when", "where", "who", "how"];
const labels: Record<SectionKey, string> = { what: "What is it?", why: "Why does it matter?", when: "When does it happen?", where: "Where does it apply?", who: "Who is involved?", how: "How does it work?" };
function fallbackSections(k: NonNullable<Awaited<ReturnType<typeof getKnapp>>>): Section[] { return keys.map((key) => ({ key, title: labels[key], blocks: [{ type: "paragraph", text: k[key] }] })); }
function Block({ block, fontSize }: { block: ContentBlock; fontSize: number }) {
  if (block.type === "paragraph") return <Text style={{ fontFamily: "SourceSerif4_400Regular", fontSize, lineHeight: fontSize * 1.65, color: colors.ink, marginBottom: 16 }}>{block.text}</Text>;
  if (block.type === "heading") return <Text style={{ fontSize: 20, fontWeight: "700", color: colors.navy, marginVertical: 10 }}>{block.text}</Text>;
  if (block.type === "callout") return <View style={{ flexDirection: "row", padding: 14, marginBottom: 16, borderRadius: 14, backgroundColor: "#E8EEFB" }}><MaterialCommunityIcons name={block.label === "fact" ? "lightbulb-on-outline" : "information-outline"} size={22} color="#4B5FC9" /><View style={{ flex: 1, marginLeft: 10 }}><Text style={{ fontWeight: "700", color: colors.navy }}>{block.label[0].toUpperCase() + block.label.slice(1)}</Text><Text style={{ marginTop: 4, lineHeight: 22 }}>{block.text}</Text></View></View>;
  if (block.type === "bulletList") return <View style={{ marginBottom: 14 }}>{block.items.map((item) => <Text key={item} style={{ fontSize: fontSize - 1, lineHeight: fontSize * 1.6, marginVertical: 5 }}>•  {item}</Text>)}</View>;
  if (block.type === "timeline") return <Card>{block.events.map((event) => <Text key={event.date} style={{ marginVertical: 7, lineHeight: 22 }}><Text style={{ fontWeight: "700", color: colors.orange }}>{event.date}  </Text>{event.text}</Text>)}</Card>;
  if (block.type === "stakeholders") return <View>{block.people.map((person) => <Card key={person.name}><Text style={{ fontWeight: "700", color: colors.navy }}>{person.name} · {person.role}</Text><Text style={{ color: colors.inkSoft, marginTop: 4 }}>{person.description}</Text></Card>)}</View>;
  if (block.type === "process") return <Card>{block.steps.map((step, index) => <Text key={step} style={{ marginVertical: 8, lineHeight: 22 }}><Text style={{ fontWeight: "700", color: colors.orange }}>{index + 1}.  </Text>{step}</Text>)}</Card>;
  if (block.type === "map") return <Card style={{ height: 145, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface }}><Text style={{ fontSize: 30, color: colors.orange }}>⌖</Text><Text style={{ marginTop: 8, color: colors.inkSoft }}>{block.label}</Text></Card>;
  if (block.type === "causeEffect") return <Card><Text style={{ fontWeight: "700", color: colors.navy }}>Causes</Text><Text style={{ marginTop: 5 }}>{block.causes.join("  →  ")}</Text><Text style={{ fontWeight: "700", color: colors.navy, marginTop: 13 }}>Effects</Text><Text style={{ marginTop: 5 }}>{block.effects.join("  →  ")}</Text></Card>;
  return null;
}
export default function Reader() {
  const { id, section: initial } = useLocalSearchParams<{ id: string; section?: string }>();
  const router = useRouter();
  const { data: k } = useQuery({ queryKey: ["knapp", id], queryFn: () => getKnapp(id ?? "") });
  const prefFont = useStore((s) => s.preferences.fontSize);
  const update = useStore((s) => s.updatePreferences);
  const [section, setSection] = useState<SectionKey>(keys.includes(initial as SectionKey) ? (initial as SectionKey) : "what");
  const activeIndex = keys.indexOf(section);
  const sections = useMemo(() => (k ? k.sections ?? fallbackSections(k) : []), [k]);
  const active = sections.find((item) => item.key === section);
  if (!k) return <Screen />;
  const last = activeIndex === keys.length - 1;
  return (
    <Screen>
      <Header
        title={k.title}
        onBack={() => router.back()}
        right={
          <View style={{ flexDirection: "row" }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Decrease reading text size" onPress={() => update({ fontSize: Math.max(14, prefFont - 1) })} style={{ minWidth: 40, minHeight: 48, alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 14 }}>A−</Text></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Increase reading text size" onPress={() => update({ fontSize: Math.min(26, prefFont + 1) })} style={{ minWidth: 40, minHeight: 48, alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 18 }}>A+</Text></Pressable>
          </View>
        }
      />
      <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 8 }}>
        {keys.map((key) => (
          <Pressable key={key} accessibilityRole="tab" accessibilityState={{ selected: section === key }} onPress={() => setSection(key)} style={{ paddingHorizontal: 11, minHeight: 32, borderRadius: 16, justifyContent: "center", backgroundColor: section === key ? dims[key] : "transparent" }}>
            <Text style={{ fontSize: 11, fontWeight: "700", color: section === key ? "#FFFFFF" : colors.inkSoft }}>{key.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView key={section} contentContainerStyle={{ padding: 20, paddingBottom: 30 }}>
        <Text style={{ color: colors.navy, fontSize: 26, fontWeight: "700", marginBottom: 14 }}>{active?.title ?? labels[section]}</Text>
        {active?.blocks.map((block, index) => <Block key={`${section}-${index}`} block={block} fontSize={prefFont} />)}
        {last ? (
          <>
            <Text style={{ color: colors.navy, fontSize: 18, fontWeight: "700", marginTop: 10 }}>Key concepts</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>{k.keyConcepts.map((concept) => <Chip key={concept} label={concept} onPress={() => {}} />)}</View>
            <Button title="View references" secondary onPress={() => router.push(`/references/${k.id}`)} />
          </>
        ) : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 28, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
          <Text style={{ fontSize: 12, color: colors.inkSoft, width: 54 }}>{activeIndex + 1} of {keys.length}</Text>
          <View style={{ flex: 1 }}><Progress value={((activeIndex + 1) / keys.length) * 100} /></View>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Pressable accessibilityRole="button" disabled={activeIndex === 0} onPress={() => setSection(keys[activeIndex - 1])} style={{ minHeight: 44, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", opacity: activeIndex === 0 ? 0.35 : 1 }}>
            <MaterialCommunityIcons name="chevron-left" size={20} color={colors.ink} /><Text style={{ fontWeight: "700" }}>Back</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => (last ? router.push(`/quiz/${k.id}`) : setSection(keys[activeIndex + 1]))} style={{ minHeight: 44, paddingHorizontal: 22, borderRadius: radius.pill, flexDirection: "row", alignItems: "center", backgroundColor: colors.orange }}>
            <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>{last ? "Take Quiz" : "Next"}</Text>
            <MaterialCommunityIcons name={last ? "trophy-outline" : "chevron-right"} size={18} color="#FFFFFF" style={{ marginLeft: 4 }} />
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}
