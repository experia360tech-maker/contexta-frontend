import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text as RNText,
  View,
  type ViewProps,
  StyleSheet,
} from "react-native";
import { colors, radius } from "@/core/theme/tokens";
import type { Knapp } from "@/types";
export function Text({ style, ...p }: React.ComponentProps<typeof RNText>) {
  const s = StyleSheet.flatten(style);
  return (
    <RNText
      {...p}
      style={[
        {
          color: colors.ink,
          fontSize: 16,
          fontFamily:
            s?.fontWeight === "700" ? "Inter_700Bold" : "Inter_400Regular",
        },
        style,
      ]}
    />
  );
}
export function Screen(p: ViewProps) {
  return (
    <View
      {...p}
      style={[{ flex: 1, backgroundColor: colors.paper }, p.style]}
    />
  );
}
export function Button({
  title,
  onPress,
  secondary = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 50,
        borderRadius: radius.pill,
        backgroundColor: secondary ? colors.surface : colors.orange,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 18,
        marginVertical: 5,
      }}
    >
      <Text
        style={{
          fontWeight: "700",
          color: secondary ? colors.ink : colors.white,
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Card({ children, style }: ViewProps) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.white,
          borderRadius: radius.lg,
          padding: 17,
          borderWidth: 1,
          borderColor: colors.line,
          marginBottom: 10,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Chip({
  label,
  active,
  onPress,
  color = colors.ink,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={{
        minHeight: 48,
        justifyContent: "center",
        paddingHorizontal: 15,
        borderRadius: radius.pill,
        backgroundColor: active ? color : colors.white,
        marginRight: 7,
      }}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: "700",
          color: active ? colors.white : colors.inkSoft,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function KnappCard({ k, onPress }: { k: Knapp; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width: 250,
        padding: 17,
        backgroundColor: colors.white,
        borderRadius: radius.lg,
        marginRight: 12,
        borderWidth: 1,
        borderColor: colors.line,
      }}
    >
      <Text style={{ fontSize: 11, fontWeight: "700", color: colors.orange }}>
        {k.category.toUpperCase()}
      </Text>
      <Text style={{ fontSize: 20, fontWeight: "700", marginTop: 8 }}>
        {k.title}
      </Text>
      <Text
        numberOfLines={2}
        style={{ color: colors.inkSoft, lineHeight: 22, marginTop: 5 }}
      >
        {k.summary}
      </Text>
      <Text style={{ fontSize: 12, color: colors.muted, marginTop: 12 }}>
        {k.readTimeMin} min read
      </Text>
    </Pressable>
  );
}
export function Row({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 18 }}
    >
      {children}
    </ScrollView>
  );
}
export function Progress({ value }: { value: number }) {
  return (
    <View style={{ height: 5, backgroundColor: colors.line, borderRadius: 9 }}>
      <View
        style={{
          height: 5,
          width: `${value}%`,
          backgroundColor: colors.orange,
          borderRadius: 9,
        }}
      />
    </View>
  );
}
export function ErrorView({ retry }: { retry: () => void }) {
  return (
    <Card>
      <Text>Could not load this right now.</Text>
      <Button title="Retry" onPress={retry} />
    </Card>
  );
}
export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <View style={{ padding: 26, alignItems: "center" }}>
      <Text style={{ fontWeight: "700", fontSize: 20 }}>{title}</Text>
      <Text
        style={{ color: colors.inkSoft, textAlign: "center", marginTop: 8 }}
      >
        {body}
      </Text>
    </View>
  );
}
export function Skeleton() {
  return (
    <View
      style={{
        height: 145,
        justifyContent: "center",
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        margin: 10,
      }}
    >
      <ActivityIndicator color={colors.orange} />
    </View>
  );
}
