import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getCategories, repositories } from "@/data/repositories";
import { Card, Empty, Screen, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
export default function Search() {
  const router = useRouter(); const [query, setQuery] = useState(""); const [term, setTerm] = useState(""); const [category, setCategory] = useState("");
  useEffect(() => { const timer = setTimeout(() => setTerm(query.trim()), 250); return () => clearTimeout(timer); }, [query]);
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getCategories }); const { data = [] } = useQuery({ queryKey: ["search", term, category], queryFn: () => repositories.search.search(term, { categoryId: category || undefined }) });
  return <Screen><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 55, paddingBottom: 30 }}><Text style={{ fontSize: 29, fontWeight: "700", color: colors.navy, marginHorizontal: 21 }}>Search knowledge</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search a topic or ask a question" accessibilityLabel="Search by keyword or question" style={{ minHeight: 52, margin: 18, padding: 15, backgroundColor: colors.white, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.line, fontSize: 16, color: colors.ink }} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14 }}>{[{ id: "", name: "All topics" }, ...categories].map((item) => <Pressable key={item.id} onPress={() => setCategory(item.id)}><Card style={{ margin: 4, padding: 10, backgroundColor: category === item.id ? colors.orange : colors.white }}><Text style={{ color: category === item.id ? "#FFFFFF" : colors.ink }}>{item.name}</Text></Card></Pressable>)}</ScrollView>
    {term ? data.map((item) => <Pressable key={item.id} onPress={() => router.push(`/knapp/${item.id}`)}><Card style={{ marginHorizontal: 18 }}><Text style={{ color: colors.orange, fontWeight: "700" }}>{item.category} · {item.readTimeMin} min</Text><Text style={{ fontSize: 20, fontWeight: "700", color: colors.navy, marginTop: 5 }}>{item.title}</Text><Text style={{ color: colors.inkSoft, marginTop: 4 }}>{item.summary}</Text></Card></Pressable>) : <><Text style={{ fontWeight: "700", fontSize: 18, margin: 22 }}>Suggested questions</Text>{["Why do prices go up?", "How does UPI work?", "What are fundamental rights?"].map((item) => <Pressable key={item} onPress={() => setQuery(item)}><Card style={{ marginHorizontal: 18 }}><Text>↗  {item}</Text></Card></Pressable>)}</>}
    {term && data.length === 0 && <Empty title="No matches yet" body="Try a broader phrase." />}</ScrollView></Screen>;
}
