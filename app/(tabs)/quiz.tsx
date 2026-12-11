import React from "react";
import { FlatList, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getDailyQuiz, getKnapps, getQuizzes } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Empty, ErrorView, Header, Screen, Skeleton, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";

export default function Quiz() {
  const router = useRouter();
  const { data: quizzes = [], isLoading, isError, refetch } = useQuery({ queryKey: ["quizzes"], queryFn: () => getQuizzes() });
  const { data: knapps = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const attempts = useStore((s) => s.quizAttempts);
  const daily = useQuery({ queryKey: ["daily-quiz"], queryFn: getDailyQuiz, staleTime: 60_000 });
  const openQuiz = (id: string) => router.push({ pathname: "/quiz/[id]", params: { id } });
  const header = <Header title="Quiz" onBack={() => router.back()} />;

  if (isLoading) return <Screen>{header}<View style={{ padding: 20 }}><Skeleton /></View></Screen>;
  return (
    <Screen>
      {header}
      <FlatList
        data={quizzes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        ListHeaderComponent={daily.data ? (
          <Card style={{ backgroundColor: colors.navy, borderColor: colors.navy }}>
            <Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 21 }}>Daily Quiz</Text>
            <Text style={{ color: "#E3EAF2", marginVertical: 7 }}>{daily.data.questions.length} mixed questions from across your library</Text>
            <Button title="Start daily quiz" onPress={() => openQuiz("daily")} />
          </Card>
        ) : daily.isError ? <ErrorView retry={() => void daily.refetch()} /> : undefined}
        ListEmptyComponent={isError ? <ErrorView retry={() => void refetch()} /> : <Empty title="No quizzes yet" body="Quizzes will appear here as Knapps are added." />}
        renderItem={({ item }) => {
          const knapp = knapps.find((value) => value.id === item.knappId);
          const attempt = attempts.find((value) => value.quizId === item.id);
          return (
            <Pressable onPress={() => openQuiz(item.id)}>
              <Card>
                <Text style={{ color: colors.orange, fontSize: 11, fontWeight: "700" }}>{knapp?.category.toUpperCase() ?? "KNOWLEDGE CHECK"}</Text>
                <Text style={{ color: colors.navy, fontSize: 20, fontWeight: "700", marginTop: 5 }}>{item.title}</Text>
                <Text style={{ color: colors.inkSoft, marginTop: 5 }}>{knapp?.title ?? "Mixed topics"} · {item.questions.length} questions</Text>
                <Text style={{ color: colors.success, marginTop: 8 }}>{attempt ? `Best score ${attempt.score}/${attempt.total}` : "Not attempted"}</Text>
              </Card>
            </Pressable>
          );
        }}
        ListFooterComponent={attempts.length ? (
          <View style={{ marginTop: 16 }}>
            <Text style={{ fontWeight: "700", marginBottom: 8 }}>Quiz history</Text>
            {attempts.map((attempt) => {
              const title = quizzes.find((quiz) => quiz.id === attempt.quizId)?.title
                ?? (attempt.quizId.startsWith("daily") ? "Daily quiz" : "Quiz");
              return (
                <Card key={attempt.quizId}>
                  <Text>{title} · {attempt.score}/{attempt.total}</Text>
                  <Text style={{ color: colors.inkSoft }}>{new Date(attempt.completedAt).toLocaleDateString()}</Text>
                </Card>
              );
            })}
          </View>
        ) : undefined}
      />
    </Screen>
  );
}
