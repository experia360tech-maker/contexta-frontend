import React from "react";
import {
  ActivityIndicator,
  Pressable,
  Switch,
  ScrollView,
  Text as RNText,
  View,
  type ViewProps,
  StyleSheet,
} from "react-native";
import { Image } from "expo-image";
import Svg, { Path } from "react-native-svg";
import { MaterialCommunityIcons } from "@expo/vector-icons";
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
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={{
        minHeight: 50,
        opacity: disabled ? 0.6 : 1,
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
        alignItems: "center",
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        margin: 10,
      }}
    >
      <ActivityIndicator color={colors.orange} />
      <Text style={{ color: colors.inkSoft, fontSize: 13, marginTop: 10 }}>Loading content…</Text>
    </View>
  );
}

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

export function Header({ title, onBack, right, large }: { title?: string; onBack?: () => void; right?: React.ReactNode; large?: boolean }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", minHeight: 48, paddingHorizontal: 16, paddingTop: 48 }}>
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={onBack} style={{ width: 44, height: 48, justifyContent: "center" }}>
          <MaterialCommunityIcons name="chevron-left" size={28} color={colors.ink} />
        </Pressable>
      ) : null}
      <Text style={{ flex: 1, fontSize: large ? 26 : 18, fontWeight: "700", color: colors.navy, marginLeft: onBack ? 0 : 6 }} numberOfLines={1}>{title}</Text>
      {right}
    </View>
  );
}

export function IconButton({ name, label, onPress, color }: { name: IconName; label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width: 44, height: 48, alignItems: "center", justifyContent: "center" }}>
      <MaterialCommunityIcons name={name} size={24} color={color ?? colors.ink} />
    </Pressable>
  );
}

export function BookmarkButton({ active, onPress, size = 22 }: { active: boolean; onPress: () => void; size?: number }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={active ? "Remove bookmark" : "Add bookmark"} onPress={onPress} hitSlop={8} style={{ minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" }}>
      <MaterialCommunityIcons name={active ? "bookmark" : "bookmark-outline"} size={size} color={colors.orange} />
    </Pressable>
  );
}

export function Pill({ label, active, onPress }: { label: string; active?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={{ minHeight: 36, paddingHorizontal: 16, borderRadius: radius.pill, justifyContent: "center", marginRight: 8, backgroundColor: active ? colors.orange : colors.peach }}
    >
      <Text style={{ fontSize: 13, fontWeight: "700", color: active ? "#FFFFFF" : colors.inkSoft }}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) {
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 22, marginBottom: 10 }}>
      <Text style={{ fontSize: 18, fontWeight: "700", color: colors.navy }}>{title}</Text>
      {onSeeAll ? (
        <Pressable accessibilityRole="button" onPress={onSeeAll} hitSlop={8}>
          <Text style={{ fontSize: 12, fontWeight: "700", color: colors.inkSoft }}>See all ›</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function KnappRow({ k, onPress, saved, onToggle }: { k: Knapp; onPress: () => void; saved?: boolean; onToggle?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${k.title}`}
      onPress={onPress}
      style={{ flexDirection: "row", alignItems: "center", padding: 10, marginBottom: 10, backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line }}
    >
      <Image source={{ uri: k.imageUrl }} contentFit="cover" style={{ width: 64, height: 52, borderRadius: 10, backgroundColor: colors.line }} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text numberOfLines={2} style={{ fontSize: 15, fontWeight: "700", color: colors.navy }}>{k.title}</Text>
        <Text style={{ fontSize: 12, color: colors.inkSoft, marginTop: 3 }}>{k.readTimeMin} min read{k.isPremium ? "  ·  Premium" : ""}</Text>
      </View>
      {onToggle ? <BookmarkButton active={!!saved} onPress={onToggle} /> : null}
    </Pressable>
  );
}

export function Logo({ size = 96 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel="Contexta logo">
      <Path d="M8 20 Q30 12 50 24 L50 86 Q30 74 8 80 Z" fill="#F36B32" stroke="#173B63" strokeWidth={5} strokeLinejoin="round" />
      <Path d="M92 20 Q70 12 50 24 L50 86 Q70 74 92 80 Z" fill="#FF9B5E" stroke="#173B63" strokeWidth={5} strokeLinejoin="round" />
      <Path d="M18 36 Q32 32 42 38 M18 48 Q32 44 42 50 M18 60 Q32 56 42 62 M58 38 Q68 32 82 36 M58 50 Q68 44 82 48 M58 62 Q68 56 82 60" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function ListRow({ icon, label, value, onPress, toggle }: { icon: IconName; label: string; value?: string; onPress?: () => void; toggle?: { on: boolean; set: (v: boolean) => void } }) {
  return (
    <Pressable accessibilityRole={toggle ? "switch" : "button"} disabled={!onPress} onPress={onPress} style={{ flexDirection: "row", alignItems: "center", minHeight: 54, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.line }}>
      <MaterialCommunityIcons name={icon} size={22} color={colors.inkSoft} />
      <Text style={{ flex: 1, marginLeft: 14, fontSize: 15 }}>{label}</Text>
      {toggle ? (
        <Switch value={toggle.on} onValueChange={toggle.set} trackColor={{ true: colors.success }} />
      ) : (
        <>
          {value ? <Text style={{ color: colors.inkSoft, fontSize: 14 }}>{value}</Text> : null}
          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.inkSoft} />
        </>
      )}
    </Pressable>
  );
}
