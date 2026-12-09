import React, { useState } from "react";
import { Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { repositories } from "@/data/repositories";
import { useStore } from "@/core/storage/store";
import { Empty, KnappCard, Row, Screen, Text } from "@/core/ui";
export default function Knowledge() {
  const [t, setT] = useState("Bookmarks");
  const r = useRouter();
  const { data = [] } = useQuery({
    queryKey: ["knapps"],
    queryFn: () => repositories.knapps.list(),
  });
  const ids = useStore((s) => (t === "History" ? s.history : s.bookmarks));
  const items = data.filter((k) => ids.includes(k.id));
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingTop: 55 }}>
        <Text style={{ fontSize: 29, fontWeight: "700", margin: 22 }}>
          My Knowledge
        </Text>
        <ScrollView horizontal>
          {[
            "Bookmarks",
            "History",
            "Saved Subjects",
            "Journeys",
            "Revision",
            "Collections",
          ].map((x) => (
            <Pressable key={x} onPress={() => setT(x)}>
              <Text
                style={{ padding: 12, fontWeight: t === x ? "700" : "400" }}
              >
                {x}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        {items.length ? (
          <Row>
            {items.map((k) => (
              <KnappCard
                key={k.id}
                k={k}
                onPress={() => r.push(`/knapp/${k.id}`)}
              />
            ))}
          </Row>
        ) : (
          <Empty
            title="Your library starts here"
            body="Save a Knapp or start reading to find it again."
          />
        )}
      </ScrollView>
    </Screen>
  );
}
