import React, { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, Screen, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import { repositories } from "@/data/repositories";

export default function Assistant() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: knapp } = useQuery({
    queryKey: ["knapp", id],
    queryFn: () => repositories.knapps.getById(id ?? ""),
  });
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { question: string; answer: string; citations: string[] }[]
  >([]);
  const [busy, setBusy] = useState(false);
  const send = async (question: string) => {
    if (!question.trim() || busy) return;
    setBusy(true);
    try {
      const result = await repositories.assistant.ask(id ?? "", question);
      setMessages((old) => [
        ...old,
        { question, answer: result.answer, citations: result.citations },
      ]);
      setInput("");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Screen>
      <View style={{ padding: 18, paddingTop: 50 }}>
        <Pressable onPress={() => router.back()}>
          <Text>‹ Back</Text>
        </Pressable>
        <Text style={{ fontSize: 24, fontWeight: "700", marginTop: 12 }}>
          Knowledge Assistant
        </Text>
        <Text style={{ color: colors.muted }}>
          Scoped to {knapp?.title ?? "this Knapp"}
        </Text>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        {messages.length === 0 && (
          <>
            <Text style={{ fontSize: 24, fontWeight: "700" }}>
              A thoughtful question opens a door.
            </Text>
            {[
              "Ask this Knapp",
              "Explain differently",
              "Go deeper",
              "Compare",
              "Show connections",
              "Test my understanding",
            ].map((x) => (
              <Pressable key={x} onPress={() => void send(x)}>
                <Card>
                  <Text style={{ color: colors.moss }}>{x}</Text>
                </Card>
              </Pressable>
            ))}
          </>
        )}
        {messages.map((message, index) => (
          <View key={`${message.question}-${index}`}>
            <Card
              style={{ backgroundColor: colors.ink, alignSelf: "flex-end" }}
            >
              <Text style={{ color: "#fff" }}>{message.question}</Text>
            </Card>
            <Card>
              <Text style={{ lineHeight: 24, color: colors.inkSoft }}>
                {message.answer}
              </Text>
              {message.citations.map((citation, i) => (
                <Pressable
                  key={citation}
                  onPress={() => router.push(`/references/${id}`)}
                >
                  <Text style={{ marginTop: 8, color: colors.moss }}>
                    Source {i + 1}
                  </Text>
                </Pressable>
              ))}
            </Card>
          </View>
        ))}
        {busy && <Text>Thinking through approved sources…</Text>}
      </ScrollView>
      <View style={{ padding: 12, backgroundColor: "#fff" }}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask about this Knapp"
          style={{
            backgroundColor: colors.paper,
            borderRadius: radius.pill,
            padding: 13,
          }}
        />
        <Button title="Send question" onPress={() => void send(input)} />
        <Text
          style={{ fontSize: 11, textAlign: "center", color: colors.muted }}
        >
          Check cited sources for important decisions.
        </Text>
      </View>
    </Screen>
  );
}
