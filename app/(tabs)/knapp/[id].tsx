import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Share, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQueries, useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getKnapp, getQuizzes } from "@/data/repositories";
import { openSource } from "@/core/navigation/open-source";
import { useStore } from "@/core/storage/store";
import { readingSections } from "@/core/navigation/knapp-sections";
import { Button, Empty, ErrorView, Screen, Skeleton, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
import type { SectionKey } from "@/types";

const navy = "#102E51";
const accent = "#AD4505";
const lenses = {
  what: { label: "The idea", icon: "lightbulb-outline", color: "#D4520E" },
  why: { label: "Impact", icon: "head-lightbulb-outline", color: navy },
  when: { label: "Timing", icon: "clock-outline", color: "#15783E" },
  where: { label: "Scope", icon: "earth", color: "#3857DA" },
  who: { label: "People", icon: "account-group-outline", color: "#783BE0" },
  how: { label: "Process", icon: "cog-outline", color: "#A64F08" },
} as const;

function HeroAction({ icon, label, onPress }: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  label: string;
  onPress: () => void;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={styles.heroAction}>
    <MaterialCommunityIcons name={icon} size={21} color={navy} />
  </Pressable>;
}

export default function KnappDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Topic key={id} id={id} />;
}

function Topic({ id }: { id: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<SectionKey>("what");
  const { data: knapp, isLoading, isError, refetch } = useQuery({
    queryKey: ["knapp", id], queryFn: () => getKnapp(id),
  });
  const related = useQueries({ queries: [...new Set(knapp?.relatedIds ?? [])].filter((item) => item !== id).slice(0, 3).map((item) => ({
    queryKey: ["knapp", item], queryFn: () => getKnapp(item),
  })) });
  const quizQuery = useQuery({ queryKey: ["quizzes", id], queryFn: () => getQuizzes(id), enabled: Boolean(knapp) });
  const bookmarked = useStore((state) => state.bookmarks.includes(id));
  const toggle = useStore((state) => state.toggleBookmark);
  const markRead = useStore((state) => state.markRead);
  const premium = useStore((state) => state.premium);
  const locked = Boolean(knapp?.isPremium && !premium);
  const knappId = knapp?.id;
  useEffect(() => {
    if (knappId && !locked) markRead(knappId);
  }, [knappId, locked, markRead]);

  if (isLoading || !knapp) return <Screen><View style={{ padding: 20, paddingTop: insets.top + 12 }}>
    <Button title="Back" secondary onPress={() => router.back()} />
    {isLoading ? <Skeleton /> : isError ? <ErrorView retry={() => void refetch()} /> : <Empty title="Knapp unavailable" body="This topic could not be found." />}
  </View></Screen>;

  const sections = readingSections(knapp);
  const lensRows = [sections.slice(0, 3), sections.slice(3)].filter((row) => row.length > 0);
  const active = sections.find((section) => section.key === selected) ?? sections[0];
  const preview = active?.blocks.flatMap((block) => block.type === "paragraph" || block.type === "heading" ? [block.text] : []).join("\n\n");
  const fact = sections.flatMap((section) => section.blocks).find((block) => block.type === "callout" && block.label === "fact");
  const quiz = quizQuery.data?.find((item) => item.questions.length > 0);
  const recommendations = related.flatMap(({ data }) => data ? [data] : []);
  const panel = { backgroundColor: colors.surface, borderColor: colors.line };
  const showReader = () => router.push({ pathname: "/reader/[id]", params: { id, section: active?.key ?? "what" } });

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View style={[styles.hero, { paddingTop: insets.top + 10 }]}>
          <View style={styles.actions}>
            <HeroAction icon="arrow-left" label="Go back" onPress={() => router.back()} />
            <View style={styles.actionGroup}>
              <HeroAction icon={bookmarked ? "bookmark" : "bookmark-outline"} label={bookmarked ? "Remove bookmark" : "Add bookmark"} onPress={() => toggle(id)} />
              <HeroAction icon="share-variant-outline" label="Share Knapp" onPress={() => {
                void Share.share({ message: [knapp.title, knapp.summary].filter(Boolean).join("\n\n") }).catch(() => {});
              }} />
            </View>
          </View>
          <View style={styles.intro}>
            <View style={styles.thumbnail}>
              <MaterialCommunityIcons name="book-open-page-variant-outline" size={29} color="#CCD9EB" />
              {knapp.imageUrl ? <Image source={{ uri: knapp.imageUrl }} contentFit="cover" style={StyleSheet.absoluteFill} /> : null}
            </View>
            <View style={styles.introText}>
              <View style={styles.metadata}>
                <Text style={styles.category}>{knapp.category.toUpperCase()}</Text>
                <Text style={styles.readTime}>{knapp.readTimeMin} min</Text>
              </View>
              <Text accessibilityRole="header" style={styles.title}>{knapp.title}</Text>
            </View>
          </View>
          {knapp.summary ? <Text style={styles.summary}>{knapp.summary}</Text> : null}
          {fact?.type === "callout" && !locked ? <View style={styles.fact}>
            <MaterialCommunityIcons name="trending-up" color="#FF864A" size={19} />
            <Text style={styles.factText}>{fact.text}</Text>
          </View> : null}
        </View>

        <View style={styles.content}>
          {locked ? <Button title="Unlock with Premium" onPress={() => router.push("/profile")} /> : active ? <>
            <View style={styles.sectionHeader}>
              <Text accessibilityRole="header" style={[styles.heading, { color: colors.navy }]}>Tap a lens to explore</Text>
              <Text style={{ color: colors.inkSoft, fontSize: 12 }}>5W1H</Text>
            </View>
            <View accessibilityRole="tablist" style={styles.lensGrid}>
              {lensRows.map((row) => <View key={row[0].key} style={styles.lensRow}>
                {row.map(({ key }) => {
                  const lens = lenses[key];
                  const isSelected = active.key === key;
                  return (
                    <Pressable key={key} accessibilityRole="tab" accessibilityLabel={`${key.toUpperCase()} · ${lens.label}`}
                      accessibilityState={{ selected: isSelected }} onPress={() => setSelected(key)}
                      style={[styles.tile, panel, isSelected && { backgroundColor: colors.peach, borderColor: colors.orange, borderWidth: 2 }]}>
                      <View style={[styles.lensIcon, { backgroundColor: lens.color }]}>
                        <MaterialCommunityIcons name={lens.icon} size={18} color="#FFF" />
                      </View>
                      <Text style={[styles.tileTitle, { color: colors.navy }]}>{key.toUpperCase()}</Text>
                      <Text numberOfLines={1} style={{ color: colors.ink, fontSize: 12 }}>{lens.label}</Text>
                    </Pressable>
                  );
                })}
                {Array.from({ length: 3 - row.length }, (_, index) => <View key={index} style={styles.emptyTile} />)}
              </View>)}
            </View>

            <View style={[styles.preview, panel]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.kicker, { color: colors.orange }]}>{active.key.toUpperCase()} · {lenses[active.key].label.toUpperCase()}</Text>
                <Text style={{ color: colors.inkSoft, fontSize: 12 }}>{sections.indexOf(active) + 1} / {sections.length}</Text>
              </View>
              <Text accessibilityRole="header" style={[styles.heading, { color: colors.navy }]}>{active.title}</Text>
              {preview ? <Text numberOfLines={5} style={[styles.previewText, { color: colors.ink }]}>{preview}</Text> : null}
              <Pressable accessibilityRole="button" onPress={showReader} style={styles.readerAction}>
                <Text style={[styles.link, { color: colors.navy }]}>Start Reading</Text>
                <MaterialCommunityIcons name="arrow-right" size={17} color={colors.navy} />
              </Pressable>
            </View>
          </> : null}

          {!locked && quiz ? <View style={styles.quiz}>
            <View style={styles.flex}>
              <Text style={styles.quizTitle}>Test your understanding</Text>
              <Text style={styles.quizMeta}>{quiz.questions.length} {quiz.questions.length === 1 ? "question" : "questions"}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/quiz/[id]", params: { id, source: "knapp" } })}
              style={styles.quizAction}>
              <Text style={styles.quizTitle}>Start Quiz</Text><MaterialCommunityIcons name="arrow-right" size={17} color="#FFF" />
            </Pressable>
          </View> : !locked && quizQuery.isError ? <ErrorView retry={() => void quizQuery.refetch()} /> : null}

          {!locked && knapp.references.length > 0 ? <View style={styles.group}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.navy }]}>Sources</Text>
            {knapp.references.map((ref) => <Pressable key={ref.url} accessibilityRole="link" accessibilityLabel={ref.title} onPress={() => void openSource(ref.url)}
              style={[styles.source, panel]}>
              <MaterialCommunityIcons name="file-document-outline" color={colors.success} size={22} />
              <View style={styles.flex}>
                <Text style={[styles.tileTitle, { color: colors.navy }]}>{ref.title}</Text>
                {ref.type ? <Text style={{ color: colors.inkSoft, fontSize: 12 }}>{ref.type}</Text> : null}
              </View>
              <MaterialCommunityIcons name="open-in-new" color={colors.inkSoft} size={17} />
            </Pressable>)}
          </View> : null}

          {recommendations.length > 0 ? <View style={styles.group}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.navy }]}>Related Knapps</Text>
            <View style={styles.grid}>
              {recommendations.map((item) => <Pressable key={item.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/knapp/[id]", params: { id: item.id } })}
                style={[styles.related, panel]}>
                <Text style={[styles.kicker, { color: colors.orange }]}>{item.category.toUpperCase()}</Text>
                <Text style={[styles.tileTitle, { color: colors.navy }]}>{item.title}</Text>
                <Text numberOfLines={3} style={{ color: colors.ink, fontSize: 13, lineHeight: 19 }}>{item.summary}</Text>
                <Text style={{ color: colors.inkSoft, fontSize: 12 }}>{item.readTimeMin} min read</Text>
              </Pressable>)}
            </View>
          </View> : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: navy, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, paddingHorizontal: 17, paddingBottom: 21, gap: 15 },
  actions: { flexDirection: "row", justifyContent: "space-between" },
  actionGroup: { flexDirection: "row", gap: 8 },
  heroAction: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#FFF", alignItems: "center", justifyContent: "center" },
  intro: { flexDirection: "row", gap: 13, alignItems: "center" },
  thumbnail: { width: 78, height: 81, borderRadius: 12, borderWidth: 1, borderColor: "#8EA4BD", backgroundColor: "#09203A", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  introText: { flex: 1, gap: 5 },
  metadata: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  category: { color: "#FF985A", fontSize: 11, fontWeight: "700", letterSpacing: 0.6 },
  readTime: { color: "#DDE8F6", fontSize: 12 },
  title: { color: "#FFF", fontSize: 23, lineHeight: 28, fontWeight: "700", letterSpacing: -0.5 },
  summary: { color: "#DDE8F6", lineHeight: 21, fontSize: 14 },
  fact: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#071F3B", borderRadius: 12, padding: 10 },
  factText: { color: "#FFF", fontWeight: "700", fontSize: 13, flex: 1 },
  content: { padding: 16, gap: 13 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  heading: { fontSize: 17, fontWeight: "700", letterSpacing: -0.25 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  lensGrid: { gap: 8 },
  lensRow: { flexDirection: "row", gap: 8 },
  tile: { flex: 1, minWidth: 0, padding: 10, minHeight: 102, borderRadius: 13, borderWidth: 1, gap: 3 },
  emptyTile: { flex: 1 },
  lensIcon: { width: 34, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  tileTitle: { fontSize: 14, fontWeight: "700" },
  preview: { padding: 15, borderRadius: 16, borderWidth: 1, gap: 8 },
  kicker: { fontSize: 11, letterSpacing: 0.7, fontWeight: "700" },
  previewText: { fontSize: 14, lineHeight: 22 },
  readerAction: { minHeight: 44, flexDirection: "row", alignItems: "center", alignSelf: "flex-start", gap: 5 },
  link: { fontSize: 13, fontWeight: "700" },
  quiz: { marginTop: 7, backgroundColor: navy, borderRadius: 17, padding: 13, flexDirection: "row", alignItems: "center", gap: 9 },
  flex: { flex: 1 },
  quizTitle: { fontSize: 14, color: "#FFF", fontWeight: "700" },
  quizMeta: { marginTop: 4, fontSize: 12, color: "#DDE8F6" },
  quizAction: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 11, backgroundColor: accent, borderRadius: 11 },
  group: { gap: 8, marginTop: 7 },
  source: { padding: 12, flexDirection: "row", alignItems: "center", gap: 9, borderWidth: 1, borderRadius: 13 },
  related: { flexGrow: 1, flexBasis: "44%", padding: 12, borderWidth: 1, borderRadius: 15, gap: 6 },
});
