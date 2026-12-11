import React, { useEffect } from "react";
import { ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getCurrentAffair } from "@/data/repositories";
import { openSource } from "@/core/navigation/open-source";
import { useStore } from "@/core/storage/store";
import { Button, Card, ErrorView, Header, Screen, Skeleton, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";

export default function CurrentAffairDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useQuery({ queryKey: ["current-affair", id], queryFn: () => getCurrentAffair(id) });
  const article = query.data;
  const markRead = useStore((state) => state.markAffairRead);
  const articleId = article?.id;
  useEffect(() => { if (articleId) markRead(articleId); }, [articleId, markRead]);
  const sections = [
    ["Background", article?.background], ["Government decisions", article?.governmentDecisions],
    ["Impact", article?.impact], ["Challenges", article?.challenges], ["Way forward", article?.wayForward],
    ["Prelims relevance", article?.prelimsRelevance], ["Mains relevance", article?.mainsRelevance],
  ];
  return <Screen>
    <Header title="Current Affairs" onBack={() => router.back()} />
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      {query.isPending ? <Skeleton /> : query.isError ? <ErrorView retry={() => void query.refetch()} /> : article ? <>
        <Text style={{ color: colors.orange, fontWeight: "700" }}>{[article.examCategory?.toUpperCase(), article.subject].filter(Boolean).join(" · ")}</Text>
        <Text style={{ fontSize: 27, color: colors.navy, fontWeight: "700", marginVertical: 8 }}>{article.title}</Text>
        <Text style={{ color: colors.inkSoft, marginBottom: 12 }}>{[article.sourceName, article.publishedAt && new Date(article.publishedAt).toLocaleDateString()].filter(Boolean).join(" · ")}</Text>
        <Text style={{ lineHeight: 24 }}>{article.introduction || article.summary}</Text>
        {article.fullText?.trim() ? <Text style={{ lineHeight: 25, marginTop: 14 }}>{article.fullText}</Text> : null}
        {article.sourceUrl ? <Button title="Read original" secondary onPress={() => void openSource(article.sourceUrl!)} /> : null}
        {sections.map(([label, content]) => content?.trim() ? <Card key={label}><Text style={{ fontWeight: "700", marginBottom: 6 }}>{label}</Text><Text style={{ lineHeight: 23 }}>{content}</Text></Card> : null)}
        {article.importantFacts?.length ? <Card><Text style={{ fontWeight: "700" }}>Important facts</Text>{article.importantFacts.map((fact) => <Text key={fact} style={{ marginTop: 6 }}>• {fact}</Text>)}</Card> : null}
        {article.keywords?.length ? <Text style={{ color: colors.inkSoft, marginVertical: 12 }}>{article.keywords.join(" · ")}</Text> : null}
        <View>{article.references?.map((ref) => <Button key={ref.url} title={ref.title} secondary onPress={() => void openSource(ref.url)} />)}</View>
      </> : null}
    </ScrollView>
  </Screen>;
}
