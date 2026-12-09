import React, { useState } from "react";
import { Pressable, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { repositories } from "@/data/repositories";
import { Button, Card, Progress, Screen, Text } from "@/core/ui";
import { colors } from "@/core/theme/tokens";
export default function Quiz() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRouter();
  const { data: q = [] } = useQuery({
    queryKey: ["quiz", id],
    queryFn: () => repositories.quiz.getQuestions(id ?? ""),
  });
  const [i, setI] = useState(0),
    [answer, setA] = useState<number | null>(null),
    [score, setScore] = useState(0),
    [done, setDone] = useState(false);
  if (!q.length) return <Screen />;
  if (done)
    return (
      <Screen>
        <Text
          style={{ fontSize: 30, fontWeight: "700", margin: 25, marginTop: 90 }}
        >
          You got {score} of {q.length}
        </Text>
        <Button
          title="Back to Knapp"
          onPress={() => r.replace(`/knapp/${id}`)}
        />
      </Screen>
    );
  const item = q[i];
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 22, paddingTop: 55 }}>
        <Pressable onPress={() => r.back()}>
          <Text>‹ Exit quiz</Text>
        </Pressable>
        <Text style={{ color: colors.moss, fontWeight: "700", marginTop: 25 }}>
          QUESTION {i + 1} OF {q.length}
        </Text>
        <Progress value={(i / q.length) * 100} />
        <Text style={{ fontSize: 25, fontWeight: "700", marginVertical: 20 }}>
          {item.question}
        </Text>
        {item.options.map((x, n) => (
          <Pressable
            key={x}
            onPress={() => {
              if (answer === null) {
                setA(n);
                if (n === item.correctIndex) setScore(score + 1);
              }
            }}
          >
            <Card
              style={{
                borderColor:
                  answer === n
                    ? n === item.correctIndex
                      ? colors.moss
                      : colors.clay
                    : colors.line,
              }}
            >
              <Text>
                {String.fromCharCode(65 + n)}. {x}
              </Text>
            </Card>
          </Pressable>
        ))}
        {answer !== null && (
          <>
            <Card>
              <Text
                style={{
                  fontWeight: "700",
                  color:
                    answer === item.correctIndex ? colors.moss : colors.clay,
                }}
              >
                {answer === item.correctIndex ? "That’s right" : "Not quite"}
              </Text>
              <Text>{item.explanation}</Text>
            </Card>
            <Button
              title={i === q.length - 1 ? "See results" : "Next question"}
              onPress={() => {
                if (i === q.length - 1) setDone(true);
                else {
                  setI(i + 1);
                  setA(null);
                }
              }}
            />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
