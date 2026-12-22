import React, { useState } from "react";
import { FlatList, Pressable, ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getCurrentAffairs } from "@/data/repositories";
import { Button, Card, Empty, ErrorView, Header, Pill, Screen, Skeleton, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";

const exams = [{ id: "", label: "All" }, { id: "upsc", label: "UPSC" }, { id: "mpsc", label: "MPSC" }, { id: "both", label: "Both" }];
const subjects = [
  { id: "", label: "All subjects" }, { id: "history", label: "History" }, { id: "geography", label: "Geography" },
  { id: "polity", label: "Polity" }, { id: "economy", label: "Economy" }, { id: "science-tech", label: "Science & tech" },
  { id: "environment", label: "Environment" }, { id: "international-relations", label: "International relations" },
  { id: "social-issues", label: "Social issues" }, { id: "governance", label: "Governance" }, { id: "other", label: "Other" },
];

export default function CurrentAffairs() {
  const router = useRouter();
  const [exam, setExam] = useState("");
  const [subject, setSubject] = useState("");
  const query = useInfiniteQuery({
    queryKey: ["current-affairs", exam, subject], initialPageParam: 1,
    queryFn: ({ pageParam }) => getCurrentAffairs(pageParam, exam, subject),
    getNextPageParam: (last, _, page) => last.hasNextPage ? page + 1 : undefined,
  });
  return <Screen>
    <Header title="Current Affairs" onBack={() => router.back()} />
    <View style={{ flexDirection: "row", paddingHorizontal: 18, paddingTop: 8 }}>
      {exams.map((item) => <Pill key={item.label} label={item.label} active={exam === item.id} onPress={() => setExam(item.id)} />)}
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 9, paddingBottom: 3 }}>
      {subjects.map((item) => <Pill key={item.id || "all-subjects"} label={item.label} active={subject === item.id} onPress={() => setSubject(item.id)} />)}
    </ScrollView>
    <FlatList data={query.data?.pages.flatMap((page) => page.docs) ?? []} keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 18 }} refreshing={query.isRefetching} onRefresh={() => void query.refetch()}
      ListEmptyComponent={query.isPending ? <Skeleton /> : query.isError ? <ErrorView retry={() => void query.refetch()} /> : <Empty title="No articles found" body="Try another subject or exam filter." />}
      ListFooterComponent={query.hasNextPage ? <Button title={query.isFetchNextPageError ? "Retry loading more" : "Load more"} disabled={query.isFetchingNextPage} onPress={() => void query.fetchNextPage()} /> : undefined}
      renderItem={({ item }) => <Pressable onPress={() => router.push(`/current-affairs/${item.id}`)} accessibilityRole="button"><Card>
        <Text style={{ color: colors.orange, fontSize: 12, fontWeight: "700" }}>{[item.examCategory?.toUpperCase(), item.subject].filter(Boolean).join(" · ")}</Text>
        <Text style={{ color: colors.navy, fontSize: 18, fontWeight: "700", marginVertical: 5 }}>{item.title}</Text>
        {item.summary ? <Text numberOfLines={3} style={{ color: colors.inkSoft }}>{item.summary}</Text> : null}
      </Card></Pressable>} />
  </Screen>;
}
