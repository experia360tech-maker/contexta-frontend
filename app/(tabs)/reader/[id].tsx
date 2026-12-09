import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getKnapp } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Chip, Progress, Screen, Text } from "@/core/ui";
import { colors, dims } from "@/core/theme/tokens";
import type { ContentBlock, Section, SectionKey } from "@/types";

const keys: SectionKey[] = ["what", "why", "when", "where", "who", "how"];
const labels: Record<SectionKey, string> = { what: "What is it?", why: "Why does it matter?", when: "When does it happen?", where: "Where does it apply?", who: "Who is involved?", how: "How does it work?" };
function fallbackSections(k: NonNullable<Awaited<ReturnType<typeof getKnapp>>>): Section[] { return keys.map((key) => ({ key, title: labels[key], blocks: [{ type: "paragraph", text: k[key] }] })); }
function Block({ block, fontSize }: { block: ContentBlock; fontSize: number }) {
  if (block.type === "paragraph") return <Text style={{ fontFamily: "SourceSerif4_400Regular", fontSize, lineHeight: fontSize * 1.65, color: colors.ink, marginBottom: 16 }}>{block.text}</Text>;
  if (block.type === "heading") return <Text style={{ fontSize: 20, fontWeight: "700", color: colors.navy, marginVertical: 10 }}>{block.text}</Text>;
  if (block.type === "callout") return <Card style={{ backgroundColor: colors.surface }}><Text style={{ color: colors.orange, fontWeight: "700" }}>{block.label.toUpperCase()}</Text><Text style={{ marginTop: 6, lineHeight: 23 }}>{block.text}</Text></Card>;
  if (block.type === "bulletList") return <View style={{ marginBottom: 14 }}>{block.items.map((item) => <Text key={item} style={{ fontSize: fontSize - 1, lineHeight: fontSize * 1.6, marginVertical: 5 }}>•  {item}</Text>)}</View>;
  if (block.type === "timeline") return <Card>{block.events.map((event) => <Text key={event.date} style={{ marginVertical: 7, lineHeight: 22 }}><Text style={{ fontWeight: "700", color: colors.orange }}>{event.date}  </Text>{event.text}</Text>)}</Card>;
  if (block.type === "stakeholders") return <View>{block.people.map((person) => <Card key={person.name}><Text style={{ fontWeight: "700", color: colors.navy }}>{person.name} · {person.role}</Text><Text style={{ color: colors.inkSoft, marginTop: 4 }}>{person.description}</Text></Card>)}</View>;
  if (block.type === "process") return <Card>{block.steps.map((step, index) => <Text key={step} style={{ marginVertical: 8, lineHeight: 22 }}><Text style={{ fontWeight: "700", color: colors.orange }}>{index + 1}.  </Text>{step}</Text>)}</Card>;
  if (block.type === "map") return <Card style={{ height: 145, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface }}><Text style={{ fontSize: 30, color: colors.orange }}>⌖</Text><Text style={{ marginTop: 8, color: colors.inkSoft }}>{block.label}</Text></Card>;
  if (block.type === "causeEffect") return <Card><Text style={{ fontWeight: "700", color: colors.navy }}>Causes</Text><Text style={{ marginTop: 5 }}>{block.causes.join("  →  ")}</Text><Text style={{ fontWeight: "700", color: colors.navy, marginTop: 13 }}>Effects</Text><Text style={{ marginTop: 5 }}>{block.effects.join("  →  ")}</Text></Card>;
  return null;
}
export default function Reader() {
  const { id, section: initial, depth: initialDepth } = useLocalSearchParams<{ id: string; section?: string; depth?: string }>();
  const router = useRouter(); const { data: k } = useQuery({ queryKey: ["knapp", id], queryFn: () => getKnapp(id ?? "") });
  const prefFont = useStore((s) => s.preferences.fontSize); const update = useStore((s) => s.updatePreferences);
  const [section, setSection] = useState<SectionKey>(keys.includes(initial as SectionKey) ? initial as SectionKey : "what");
  const [depth, setDepth] = useState<"quick" | "complete" | "deep">(initialDepth === "quick" || initialDepth === "deep" ? initialDepth : "complete");
  const activeIndex = keys.indexOf(section);
  const sections = useMemo(() => k ? k.sections ?? fallbackSections(k) : [], [k]);
  const active = sections.find((item) => item.key === section);
  if (!k) return <Screen />;
  return <Screen><View style={{ paddingTop: 45, paddingHorizontal: 16 }}>
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: 48 }}><Pressable onPress={() => router.back()} style={{ minHeight: 48, justifyContent: "center" }}><Text style={{ color: colors.navy }}>‹ {k.title}</Text></Pressable><View style={{ flexDirection: "row" }}><Pressable accessibilityRole="button" accessibilityLabel="Decrease reading text size" onPress={() => update({ fontSize: Math.max(14, prefFont - 1) })} style={{ minWidth: 44, minHeight: 48, alignItems: "center", justifyContent: "center" }}><Text>A−</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Increase reading text size" onPress={() => update({ fontSize: Math.min(26, prefFont + 1) })} style={{ minWidth: 44, minHeight: 48, alignItems: "center", justifyContent: "center" }}><Text>A+</Text></Pressable></View></View>
    <Progress value={((activeIndex + 1) / keys.length) * 100} /><Text style={{ color: colors.inkSoft, fontSize: 12, marginTop: 7 }}>{activeIndex + 1} OF 6 · {depth.toUpperCase()}</Text>
  </View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 10, paddingHorizontal: 12 }}>{keys.map((key) => <Chip key={key} label={key.toUpperCase()} active={section === key} color={dims[key]} onPress={() => setSection(key)} />)}</ScrollView>
  <View style={{ flexDirection: "row", paddingHorizontal: 16, marginBottom: 4 }}>{(["quick", "complete", "deep"] as const).map((item) => <Chip key={item} label={item} active={depth === item} color={colors.orange} onPress={() => setDepth(item)} />)}</View>
  <ScrollView key={section} contentContainerStyle={{ padding: 22, paddingBottom: 35 }}><Text style={{ color: colors.navy, fontSize: 29, fontWeight: "700", marginBottom: 17 }}>{active?.title ?? labels[section]}</Text>{active?.blocks.map((block, index) => <Block key={`${section}-${index}`} block={block} fontSize={prefFont} />)}
    <Text style={{ color: colors.navy, fontSize: 20, fontWeight: "700", marginTop: 12 }}>Key concepts</Text><View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>{k.keyConcepts.map((concept) => <Chip key={concept} label={concept} onPress={() => {}} />)}</View>
    <Button title="View references" secondary onPress={() => router.push(`/references/${k.id}`)} /><Button title="Test my understanding" onPress={() => router.push(`/quiz/${k.id}`)} />
  </ScrollView></Screen>;
}
