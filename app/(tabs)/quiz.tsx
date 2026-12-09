import React from "react";
import { FlatList, Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getDailyQuiz, getQuizzes, getKnapps } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Button, Card, Empty, Screen, Skeleton, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
import { HOME_ROUTE } from "@/core/navigation/routes";
export default function QuizList() {
  const router = useRouter(); const { data: quizzes = [], isLoading } = useQuery({ queryKey: ["quizzes"], queryFn: () => getQuizzes() }); const { data: knapps = [] } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() }); const attempts = useStore((s) => s.quizAttempts); const daily = useQuery({ queryKey: ["daily-quiz"], queryFn: getDailyQuiz });
  if (isLoading) return <Screen><View style={{ padding: 20, paddingTop: 55 }}><Skeleton /></View></Screen>;
  const openQuiz = (id: string) => router.push(`/quiz/${id}`);
  return <Screen><FlatList data={quizzes} keyExtractor={(item) => item.id} contentContainerStyle={{ padding: 20, paddingTop: 55 }} ListHeaderComponent={<><Pressable accessibilityRole="button" accessibilityLabel="Go to Home dashboard" onPress={() => router.replace(HOME_ROUTE)} style={{ minHeight: 45, flexDirection: "row", alignItems: "center" }}><Text style={{ color: colors.orange, fontWeight: "700" }}>KNOWLEDGE PLATFORM</Text></Pressable><Text style={{ fontSize: 29, fontWeight: "700", color: colors.navy }}>Knowledge checks</Text><Text style={{ color: colors.inkSoft, marginTop: 5, marginBottom: 16 }}>Build understanding one question at a time.</Text>{daily.data && <Card style={{ backgroundColor: colors.navy, borderColor: colors.navy }}><Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 21 }}>Daily Quiz</Text><Text style={{ color: "#E3EAF2", marginVertical: 7 }}>{daily.data.questions.length} mixed questions from across your library</Text><Button title="Start daily quiz" onPress={() => openQuiz("daily")} /></Card>}</>} ListEmptyComponent={<Empty title="No quizzes yet" body="Quizzes will appear here as Knapps are added." />} renderItem={({ item }) => { const knapp = knapps.find((k) => k.id === item.knappId); const attempt = attempts.find((a) => a.quizId === item.id); return <Pressable onPress={() => openQuiz(item.id)}><Card><Text style={{ color: colors.orange, fontSize: 11, fontWeight: "700" }}>{knapp?.category.toUpperCase() ?? "KNOWLEDGE CHECK"}</Text><Text style={{ color: colors.navy, fontSize: 20, fontWeight: "700", marginTop: 5 }}>{item.title}</Text><Text style={{ color: colors.inkSoft, marginTop: 5 }}>{knapp?.title ?? "Mixed topics"} · {item.questions.length} questions</Text><Text style={{ color: colors.success, marginTop: 8 }}>{attempt ? `Best score ${attempt.score}/${attempt.total}` : "Not attempted"}</Text></Card></Pressable>; }} /></Screen>;
}
