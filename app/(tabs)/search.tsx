import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getCategories, repositories } from "@/data/repositories";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Card, Empty, Header, Pill, Screen, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
export default function Search() {
  const router = useRouter(); const [query, setQuery] = useState(""); const [term, setTerm] = useState(""); const [category, setCategory] = useState("");
  useEffect(() => { const timer = setTimeout(() => setTerm(query.trim()), 250); return () => clearTimeout(timer); }, [query]);
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getCategories }); const { data = [] } = useQuery({ queryKey: ["search", term, category], queryFn: () => repositories.search.search(term, { categoryId: category || undefined }) });
  return (
    <Screen>
      <Header title="Search" large />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={{ flexDirection: "row", alignItems: "center", margin: 18, marginTop: 8, paddingHorizontal: 14, backgroundColor: colors.white, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line }}>
          <MaterialCommunityIcons name="magnify" size={22} color={colors.inkSoft} />
          <TextInput value={query} onChangeText={setQuery} placeholder="Search a topic or ask a question" placeholderTextColor={colors.inkSoft} accessibilityLabel="Search by keyword or question" style={{ flex: 1, minHeight: 50, paddingHorizontal: 10, fontSize: 16, color: colors.ink }} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 6 }}>
          {[{ id: "", name: "All topics" }, ...categories].map((item) => <Pill key={item.id} label={item.name} active={category === item.id} onPress={() => setCategory(item.id)} />)}
        </ScrollView>
        {term ? data.map((item) => (
          <Pressable key={item.id} onPress={() => router.push(`/knapp/${item.id}`)}>
            <Card style={{ marginHorizontal: 18, marginTop: 10 }}>
              <Text style={{ color: colors.orange, fontWeight: "700", fontSize: 12 }}>{item.category} · {item.readTimeMin} min</Text>
              <Text style={{ fontSize: 18, fontWeight: "700", color: colors.navy, marginTop: 5 }}>{item.title}</Text>
              <Text numberOfLines={2} style={{ color: colors.inkSoft, marginTop: 4 }}>{item.summary}</Text>
            </Card>
          </Pressable>
        )) : (
          <>
            <Text style={{ fontWeight: "700", fontSize: 17, color: colors.navy, margin: 20, marginBottom: 6 }}>Suggested questions</Text>
            {["Why do prices go up?", "How does UPI work?", "What are fundamental rights?"].map((item) => (
              <Pressable key={item} onPress={() => setQuery(item)}><Card style={{ marginHorizontal: 18, marginTop: 8 }}><Text>↗  {item}</Text></Card></Pressable>
            ))}
          </>
        )}
        {term && data.length === 0 ? <Empty title="No matches yet" body="Try a broader phrase." /> : null}
      </ScrollView>
    </Screen>
  );
}
