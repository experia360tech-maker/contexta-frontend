import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { repositories } from "@/data/repositories";
import { Button, Card, Chip, Progress, Screen, Text } from "@/core/ui";
import { colors, dims } from "@/core/theme/tokens";
import type { ContentBlock, SectionKey } from "@/types";
const keys: SectionKey[] = ["what", "why", "when", "where", "who", "how"];
const more: SectionKey[] = [
  "which",
  "whom",
  "howMuch",
  "whatIf",
  "whatNext",
  "soWhat",
];
function Block({ b, font }: { b: ContentBlock; font: number }) {
  if (b.type === "paragraph")
    return (
      <Text
        style={{
          fontFamily: "SourceSerif4_400Regular",
          fontSize: font,
          lineHeight: font * 1.6,
          color: colors.inkSoft,
          marginBottom: 16,
        }}
      >
        {b.text}
      </Text>
    );
  if (b.type === "callout")
    return (
      <Card style={{ backgroundColor: "#EFEDE5" }}>
        <Text style={{ color: colors.moss, fontWeight: "700" }}>
          {b.label.toUpperCase()}
        </Text>
        <Text style={{ marginTop: 5 }}>{b.text}</Text>
      </Card>
    );
  if (b.type === "bulletList")
    return (
      <View>
        {b.items.map((x) => (
          <Text key={x} style={{ marginVertical: 6, color: colors.inkSoft }}>
            • {x}
          </Text>
        ))}
      </View>
    );
  if (b.type === "timeline")
    return (
      <Card>
        {b.events.map((x) => (
          <Text key={x.date} style={{ marginVertical: 6 }}>
            <Text style={{ fontWeight: "700" }}>{x.date} </Text>
            {x.text}
          </Text>
        ))}
      </Card>
    );
  if (b.type === "stakeholders")
    return (
      <View>
        {b.people.map((x) => (
          <Card key={x.name}>
            <Text style={{ fontWeight: "700" }}>
              {x.name} · {x.role}
            </Text>
            <Text>{x.description}</Text>
          </Card>
        ))}
      </View>
    );
  if (b.type === "process")
    return (
      <Card>
        {b.steps.map((x, i) => (
          <Text key={x} style={{ marginVertical: 8 }}>
            {i + 1}. {x}
          </Text>
        ))}
      </Card>
    );
  if (b.type === "map")
    return (
      <Card>
        <Text>⌖ {b.label}</Text>
      </Card>
    );
  if (b.type === "causeEffect")
    return (
      <Card>
        <Text>Causes: {b.causes.join(" · ")}</Text>
        <Text style={{ marginTop: 8 }}>Effects: {b.effects.join(" · ")}</Text>
      </Card>
    );
  return <Text style={{ fontWeight: "700", fontSize: 20 }}>{b.text}</Text>;
}
export default function Reader() {
  const { id, section: initial } = useLocalSearchParams<{
    id: string;
    section?: string;
  }>();
  const r = useRouter();
  const { data: k } = useQuery({
    queryKey: ["knapp", id],
    queryFn: () => repositories.knapps.getById(id ?? ""),
  });
  const [section, setSection] = useState<SectionKey>(
    ([...keys, ...more] as string[]).includes(initial ?? "")
      ? (initial as SectionKey)
      : "what",
  );
  const [depth, setDepth] = useState<"quick" | "complete" | "deep">("complete");
  const [font, setFont] = useState(18);
  const [showMore, setMore] = useState(false);
  if (!k) return <Screen />;
  const active =
    (k.variants?.[depth] ?? k.sections).find((x) => x.key === section) ??
    k.sections.find((x) => x.key === section);
  return (
    <Screen>
      <View style={{ paddingTop: 48, paddingHorizontal: 16 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            minHeight: 48,
          }}
        >
          <Pressable onPress={() => r.back()}>
            <Text>‹ {k.title}</Text>
          </Pressable>
          <View style={{ flexDirection: "row" }}>
            <Pressable onPress={() => setFont(Math.max(14, font - 1))}>
              <Text style={{ padding: 10 }}>A−</Text>
            </Pressable>
            <Pressable onPress={() => setFont(Math.min(25, font + 1))}>
              <Text style={{ padding: 10 }}>A+</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                setDepth(
                  depth === "quick"
                    ? "complete"
                    : depth === "complete"
                      ? "deep"
                      : "quick",
                )
              }
            >
              <Text style={{ padding: 10, color: colors.moss }}>
                {depth.toUpperCase()}
              </Text>
            </Pressable>
          </View>
        </View>
        <Progress value={((keys.indexOf(section) + 1) / 6) * 100} />
        <Text style={{ color: colors.muted, fontSize: 12, marginTop: 6 }}>
          {section.toUpperCase()} · {depth.toUpperCase()}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {keys.map((s) => (
          <Chip
            key={s}
            label={s.toUpperCase()}
            active={section === s}
            color={dims[s]}
            onPress={() => setSection(s)}
          />
        ))}
        <Chip
          label="More +"
          active={showMore}
          onPress={() => setMore(!showMore)}
        />
        {showMore &&
          more.map((s) => (
            <Chip
              key={s}
              label={s.toUpperCase()}
              active={section === s}
              color={dims[s]}
              onPress={() => setSection(s)}
            />
          ))}
      </ScrollView>
      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 115 }}>
        <Text style={{ fontSize: 30, fontWeight: "700", marginBottom: 15 }}>
          {active?.title ?? section}
        </Text>
        {active?.blocks.map((b, i) => <Block key={i} b={b} font={font} />) || (
          <Text
            style={{ fontSize: font, lineHeight: 28, color: colors.inkSoft }}
          >
            Explore {section} in relation to {k.title}.
          </Text>
        )}
        <Text style={{ fontSize: 20, fontWeight: "700", marginVertical: 12 }}>
          Related ideas
        </Text>
        {k.keyConcepts.map((x) => (
          <Chip key={x} label={x} onPress={() => {}} />
        ))}
        <Button
          title="Test my understanding"
          onPress={() => r.push(`/quiz/${k.id}`)}
        />
      </ScrollView>
      <View style={{ position: "absolute", bottom: 18, right: 18 }}>
        <Button title="✦ Ask AI" onPress={() => r.push(`/assistant/${k.id}`)} />
      </View>
      <Pressable
        onPress={() => r.push(`/references/${k.id}`)}
        style={{
          position: "absolute",
          bottom: 18,
          left: 18,
          backgroundColor: "#fff",
          padding: 14,
          borderRadius: 30,
        }}
      >
        <Text style={{ color: colors.moss }}>
          Sources ({k.references.length})
        </Text>
      </Pressable>
    </Screen>
  );
}
