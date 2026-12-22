import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { searchContent, type SearchType } from "@/data/repositories";
import { openSource } from "@/core/navigation/open-source";
import { Card, Empty, ErrorView, Header, Pill, Screen, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import { useTabBarScroll } from "./_layout";

const filters: { label: string; value?: SearchType }[] = [
  { label: "All" }, { label: "Knapps", value: "knapp" },
  { label: "News", value: "news" }, { label: "Current Affairs", value: "current-affairs" },
];

export default function Search() {
  const router = useRouter();
  const onScroll = useTabBarScroll();
  const [input, setInput] = useState("");
  const [term, setTerm] = useState("");
  const [type, setType] = useState<SearchType>();
  useEffect(() => {
    const timer = setTimeout(() => setTerm(input.trim()), 500);
    return () => clearTimeout(timer);
  }, [input]);
  const enabled = term.length >= 2 && term === input.trim();
  const result = useQuery({ queryKey: ["content-search", term, type], queryFn: () => searchContent(term, type), enabled });
  const items = result.data ? [
    ...result.data.knapps.map((item) => ({ id: item.id, title: item.title, summary: item.summary, label: "Knapp", open: () => router.push(`/knapp/${item.id}`) })),
    ...result.data.news.map((item) => ({ id: item.id, title: item.headline, summary: item.snippet, label: item.source, open: () => void openSource(item.url) })),
    ...result.data.currentAffairs.map((item) => ({ id: item.id, title: item.title, summary: item.summary, label: "Current Affairs", open: () => router.push(`/current-affairs/${item.id}`) })),
  ] : [];

  return <Screen>
    <Header title="Search" large />
    <TextInput value={input} onChangeText={setInput} placeholder="Search by keyword" placeholderTextColor={colors.inkSoft}
      accessibilityLabel="Search by keyword" style={{ margin: 18, marginTop: 8, paddingHorizontal: 16, minHeight: 50, color: colors.ink, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, backgroundColor: colors.white }} />
    <ScrollView onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 110 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
        {filters.map((filter) => <Pill key={filter.label} label={filter.label} active={type === filter.value} onPress={() => setType(filter.value)} />)}
      </ScrollView>
      {input.trim().length < 2 ? <Empty title="Search the library" body="Enter at least two characters." />
        : !enabled || result.isPending ? <Skeleton />
        : result.isError ? <ErrorView retry={() => void result.refetch()} />
        : items.length === 0 ? <Empty title="No matches" body="Try a different keyword or filter." />
        : items.map((item) => <Pressable key={`${item.label}-${item.id}`} onPress={item.open} accessibilityRole="button">
          <Card><Text style={{ color: colors.orange, fontSize: 12 }}>{item.label}</Text><Text style={{ fontSize: 18, fontWeight: "700" }}>{item.title}</Text>
            {item.summary ? <Text numberOfLines={2} style={{ color: colors.inkSoft, marginTop: 5 }}>{item.summary}</Text> : null}</Card>
        </Pressable>)}
    </ScrollView>
  </Screen>;
}
