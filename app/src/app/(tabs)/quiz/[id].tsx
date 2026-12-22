import React, { useRef, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getDailyQuiz, getQuizzes } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { HOME_ROUTE } from "@/core/navigation/routes";
import { Button, Card, Empty, Header, Progress, Screen, Skeleton, Text } from "@/core/ui";
import type { Quiz } from "@/types";
import { colors, radius } from "@/core/theme/tokens";

export default function QuizPlay() {
  const { id = "", source } = useLocalSearchParams<{ id: string; source?: string }>();
  const router = useRouter();
  const dailyMode = id === "daily";
  const daily = useQuery({ queryKey: ["daily-quiz"], queryFn: getDailyQuiz, enabled: dailyMode, staleTime: 60_000 });
  const scopedId = source === "knapp" ? id : undefined;
  const list = useQuery({ queryKey: scopedId ? ["quizzes", scopedId] : ["quizzes"], queryFn: () => getQuizzes(scopedId), enabled: !dailyMode });
  const quiz = dailyMode ? daily.data : scopedId ? list.data?.find((item) => item.questions.length > 0) : list.data?.find((item) => item.id === id || item.knappId === id);
  const query = dailyMode ? daily : list;
  const title = dailyMode ? "Daily Quiz" : "Quiz";
  if (!quiz?.questions.length) {
    return <Screen><Header title={title} onBack={() => router.back()} />
      <View style={{ padding: 20 }}>
        {query.isPending ? <><Skeleton /><Text style={{ marginTop: 8 }}>Loading questions…</Text></>
          : query.isError ? <><Text>{query.error.message}</Text><Button title="Retry" onPress={() => void query.refetch()} /></>
          : <Empty title="No questions available" body="Try another quiz from the library." />}
      </View>
    </Screen>;
  }
  return <QuizSession key={quiz.id} quiz={quiz} title={title} />;
}

function QuizSession({ quiz, title }: { quiz: Quiz; title: string }) {
  const router = useRouter();
  const { knappId } = quiz;
  const [index, setIndex] = useState(0);
  const advancing = useRef(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const user = useStore((s) => s.user);
  const save = useStore((s) => s.saveQuizAttempt);
  const [saveError, setSaveError] = useState("");
  const saving = useRef(false);
  const score = answers.reduce((sum, value, i) => sum + (value === quiz.questions[i]?.correctIndex ? 1 : 0), 0);
  const persistResult = () => {
    if (saving.current || answers.length !== quiz.questions.length) return;
    saving.current = true;
    setSaveError("");
    void Promise.resolve(save({ quizId: quiz.id, score, total: quiz.questions.length, answers, completedAt: new Date().toISOString() }))
      .catch((error: Error) => setSaveError(error.message))
      .finally(() => { saving.current = false; });
  };

  const total = quiz.questions.length;
  const q = quiz.questions[index];
  const retry = () => { advancing.current = false; setIndex(0); setAnswer(null); setAnswers([]); setDone(false); setSaveError(""); };

  if (done) {
    const pct = Math.round((score / total) * 100);
    return (
      <Screen>
        <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 70, paddingBottom: 35, alignItems: "stretch" }}>
          <View style={{ alignItems: "center" }}>
            <MaterialCommunityIcons name="trophy" size={96} color="#E0A82E" />
            <Text style={{ fontSize: 26, fontWeight: "700", color: colors.navy, marginTop: 8 }}>Quiz Complete!</Text>
            <Text style={{ fontSize: 44, fontWeight: "700", color: colors.navy, marginTop: 10 }}>{score} / {total}</Text>
            <Text style={{ fontSize: 34, fontWeight: "700", color: pct >= 50 ? colors.success : colors.error }}>{pct}%</Text>
            <Text style={{ color: colors.inkSoft, marginTop: 6, textAlign: "center" }}>{pct === 100 ? "Perfect score. You have this clear!" : pct >= 60 ? "Great work!" : "A useful first pass. Read the Knapp and try again."}</Text>
          </View>
          {saveError && <><Text style={{ color: colors.error }}>{saveError}</Text><Button title="Retry saving score" onPress={persistResult} /></>}
          {!user && <Button title="Sign in to sync your score" secondary onPress={() => router.push("/auth")} />}
          <Button title="Try Again" onPress={retry} />
          {knappId ? <Button title="Read the Knapp" secondary onPress={() => router.push(`/knapp/${knappId}`)} /> : null}
          <Button title="Back to Home" secondary onPress={() => router.replace(HOME_ROUTE)} />
          <Card style={{ marginTop: 18 }}>
            <Text style={{ fontWeight: "700", color: colors.navy }}>Answer review</Text>
            {quiz.questions.map((question, i) => (
              <View key={question.id} style={{ paddingVertical: 10, borderBottomWidth: i === total - 1 ? 0 : 1, borderColor: colors.line }}>
                <Text style={{ fontWeight: "700" }}>{i + 1}. {question.text}</Text>
                <Text style={{ color: answers[i] === question.correctIndex ? colors.success : colors.error, marginTop: 4 }}>{answers[i] === question.correctIndex ? "Correct" : `Your answer: ${question.options[answers[i] ?? -1] ?? "Not answered"}`}</Text>
                <Text style={{ color: colors.inkSoft, marginTop: 3 }}>Answer: {question.options[question.correctIndex]}. {question.explanation}</Text>
              </View>
            ))}
          </Card>
        </ScrollView>
      </Screen>
    );
  }

  const correct = answer === q.correctIndex;
  const advance = () => {
    if (advancing.current || answers.length !== index + 1) return;
    advancing.current = true;
    if (index === total - 1) {
      persistResult();
      setDone(true);
    } else {
      setIndex(index + 1);
      setAnswer(null);
    }
  };
  return (
    <Screen>
      <Header title={title} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 35 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ flex: 1 }}><Progress value={((index + (answer !== null ? 1 : 0)) / total) * 100} /></View>
          <Text style={{ fontSize: 12, color: colors.inkSoft, marginLeft: 10 }}>{index + 1} of {total}</Text>
        </View>
        <Text style={{ fontSize: 24, lineHeight: 32, fontWeight: "700", color: colors.navy, marginVertical: 20 }}>{q.text}</Text>
        {q.options.map((option, choice) => {
          const picked = answer === choice;
          const border = picked ? (correct ? colors.orange : colors.error) : answer !== null && choice === q.correctIndex ? colors.success : colors.line;
          return (
            <Pressable
              key={choice}
              accessibilityRole="radio"
              accessibilityState={{ checked: picked }}
              onPress={() => { if (answer !== null) return; advancing.current = false; setAnswer(choice); setAnswers((previous) => previous.length === index ? [...previous, choice] : previous); }}
              style={{ flexDirection: "row", alignItems: "center", minHeight: 52, marginBottom: 10, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: picked || (answer !== null && choice === q.correctIndex) ? 2 : 1, borderColor: border }}
            >
              <MaterialCommunityIcons name={picked ? "check-circle" : "circle-outline"} size={22} color={picked ? border : colors.inkSoft} />
              <Text style={{ flex: 1, marginLeft: 12 }}>{option}</Text>
            </Pressable>
          );
        })}
        {answer !== null ? (
          <>
            <View style={{ flexDirection: "row", padding: 14, borderRadius: radius.md, backgroundColor: correct ? "#E8F5EE" : "#FCEBEB" }}>
              <MaterialCommunityIcons name={correct ? "check-circle" : "close-circle"} size={22} color={correct ? colors.success : colors.error} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ fontWeight: "700", color: correct ? colors.success : colors.error }}>{correct ? "Correct!" : "Not quite"}</Text>
                <Text style={{ marginTop: 4, lineHeight: 22 }}>{q.explanation}</Text>
              </View>
            </View>
            <Button title={index === total - 1 ? "See results" : "Next"} onPress={advance} />
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
