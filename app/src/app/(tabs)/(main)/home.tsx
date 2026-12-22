import React, { useCallback, useMemo } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { Image } from "expo-image";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { useQuery } from "@tanstack/react-query";
import { getCategories, getKnapps } from "@/data/repositories";
import { mobile } from "@/data/mobile-api";
import { useStore } from "@/core/storage/store";
import { categoryIcons, styleFor } from "@/core/brand";
import { Empty, ErrorView, IconButton, KnappCard, Logo, Screen, SectionTitle, Skeleton, Text } from "@/core/ui";
import { colors, radius } from "@/core/theme/tokens";
import { useTabBarScroll } from "./_layout";

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function activeStreak(dates: Set<string>) {
  const cursor = new Date();
  if (!dates.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let days = 0;
  while (dates.has(dateKey(cursor))) {
    days += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return days;
}

function MissionRing({ complete }: { complete: number }) {
  const radiusPx = 23;
  const circumference = 2 * Math.PI * radiusPx;
  const progress = Math.min(1, complete / 2);
  return (
    <View style={{ width: 62, height: 62, alignItems: "center", justifyContent: "center" }}>
      <Svg width={62} height={62} viewBox="0 0 62 62" style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={31} cy={31} r={radiusPx} stroke="#F5D8CB" strokeWidth={6} fill="none" />
        <Circle cx={31} cy={31} r={radiusPx} stroke={colors.orange} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={circumference * (1 - progress)} />
      </Svg>
      <Text style={{ color: colors.navy, fontWeight: "700", fontSize: 12 }}>{complete}/2</Text>
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const onScroll = useTabBarScroll();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getCategories });
  const { data: knapps = [], isLoading, isError, refetch } = useQuery({ queryKey: ["knapps"], queryFn: () => getKnapps() });
  const token = useStore((s) => s.token);
  const user = useStore((s) => s.user);
  const guestProgress = useStore((s) => s.guestProgress);
  const { data: serverProgress, refetch: refreshProgress } = useQuery({
    queryKey: ["reading-progress", token], enabled: Boolean(token), queryFn: () => mobile.readingProgress(token!),
  });
  const { data: unread, refetch: refreshUnread } = useQuery({
    queryKey: ["unread-count", token], enabled: Boolean(token), queryFn: () => mobile.unreadCount(token!),
  });
  const refreshBookmarks = useStore((s) => s.refreshBookmarks);
  useFocusEffect(useCallback(() => {
    if (token) {
      void refreshProgress();
      void refreshUnread();
      void refreshBookmarks("knapp").catch(() => {});
    }
  }, [token, refreshProgress, refreshUnread, refreshBookmarks]));

  const progress = token ? serverProgress : guestProgress;
  const interests = useStore((s) => s.preferences.interests);
  const dailyLog = useStore((s) => s.dailyLog);
  const xp = useStore((s) => s.xp);

  const featured = knapps[0];
  const picks = knapps.filter((item) => (interests.length ? interests.includes(item.categoryId) : true));
  const recommended = (picks.length ? picks : knapps).filter((item) => item.id !== featured?.id).slice(0, 5);
  const subjects = [...categories].sort((a, b) => Number(interests.includes(b.id)) - Number(interests.includes(a.id)));
  const todayKey = dateKey(new Date());
  const today = dailyLog.find((item) => item.date === todayKey);
  const streak = useMemo(() => activeStreak(new Set(dailyLog.map((item) => item.date))), [dailyLog]);
  const missionDone = Number(Boolean(today?.read)) + Number(Boolean(today?.quiz));
  const level = Math.floor(xp / 100) + 1;
  const levelProgress = xp % 100;
  const firstName = user?.name?.split(" ")[0];
  const resume = progress?.item ? progress : null;
  const resumeItem = resume?.item;
  const heroTitle = featured?.title ?? "Explore a new topic";
  const todayLabel = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());

  const openMission = () => {
    if (!today?.read && featured) router.push(`/knapp/${featured.id}`);
    else router.push({ pathname: "/quiz/[id]", params: { id: "daily" } });
  };

  return (
    <Screen>
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 48, paddingBottom: 124 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Logo size={28} />
              <Text style={{ color: colors.navy, fontSize: 18, fontWeight: "700", marginLeft: 8 }}>Contexta</Text>
            </View>
            <Text style={{ color: colors.inkSoft, fontSize: 11, fontWeight: "600", marginTop: 6 }}>{todayLabel} · {firstName ? `Hi, ${firstName}` : "Welcome back"}</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.peach, borderRadius: radius.pill, paddingHorizontal: 10, height: 38, marginRight: 6 }}>
            <MaterialCommunityIcons name="fire" size={17} color={colors.orange} />
            <Text style={{ color: colors.navy, fontSize: 12, fontWeight: "700", marginLeft: 4 }}>{streak}</Text>
          </View>
          <IconButton name="bell-outline" label={unread?.count ? `${unread.count} unread briefs` : "News briefs"} onPress={() => router.push("/news")} />
        </View>

        {resume ? <Pressable accessibilityRole="button" accessibilityLabel={`Continue reading ${resumeItem?.title ?? "your last item"}`} onPress={() => resume.itemType === "knapp"
          ? router.push({ pathname: "/reader/[id]", params: { id: resume.itemId, section: resume.tab, scroll: String(resume.scrollPercent) } })
          : router.push(`/current-affairs/${resume.itemId}`)} style={{ flexDirection: "row", alignItems: "center", padding: 12, marginBottom: 12, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line }}>
          <View style={{ width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.peach }}><MaterialCommunityIcons name="book-open-page-variant" size={21} color={colors.orange} /></View>
          <View style={{ flex: 1, marginLeft: 11 }}><Text style={{ color: colors.orange, fontSize: 9, fontWeight: "700", letterSpacing: 0.6 }}>CONTINUE READING</Text><Text numberOfLines={1} style={{ color: colors.navy, fontSize: 13, fontWeight: "700", marginTop: 3 }}>{resumeItem?.title ?? "Pick up where you left off"}</Text></View>
          <MaterialCommunityIcons name="arrow-right" size={19} color={colors.orange} />
        </Pressable> : null}

        {isLoading ? <Skeleton /> : isError && !featured ? <ErrorView retry={() => void refetch()} /> : !featured ? <Empty title="No topics yet" body="Published topics will appear here." /> : (
          <Pressable accessibilityRole="button" accessibilityLabel={`Open today's pick: ${heroTitle}`} onPress={() => router.push(`/knapp/${featured.id}`)} style={{ height: 285, borderRadius: radius.lg, overflow: "hidden", backgroundColor: colors.navy }}>
            <Image source={featured.imageUrl ? { uri: featured.imageUrl } : undefined} contentFit="cover" style={{ position: "absolute", width: "100%", height: "100%" }} />
            <View style={{ flex: 1, justifyContent: "space-between", padding: 16, backgroundColor: "rgba(14,33,54,0.30)" }}>
              <View style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingHorizontal: 11, height: 29, borderRadius: radius.pill, backgroundColor: "rgba(255,255,255,0.92)" }}>
                <MaterialCommunityIcons name="star-four-points" size={14} color={colors.orange} />
                <Text style={{ color: colors.navy, fontWeight: "700", fontSize: 10, marginLeft: 5 }}>TODAY’S PICK</Text>
              </View>
              <View>
                <Text numberOfLines={2} style={{ color: "#FFFFFF", fontSize: 27, fontWeight: "700", lineHeight: 32 }}>{heroTitle}</Text>
                <View style={{ flexDirection: "row", alignItems: "center", marginTop: 9 }}><Text style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 12 }}>{featured.readTimeMin} min · Start learning</Text><MaterialCommunityIcons name="arrow-right-circle" size={21} color="#FFFFFF" style={{ marginLeft: 7 }} /></View>
              </View>
            </View>
          </Pressable>
        )}

        <Pressable accessibilityRole="button" accessibilityLabel="Start today's learning mission" onPress={openMission} style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 13, paddingVertical: 10, marginTop: 12, borderRadius: radius.md, backgroundColor: colors.peach }}>
          <MissionRing complete={missionDone} />
          <View style={{ flex: 1, marginLeft: 9 }}><Text style={{ color: colors.navy, fontSize: 14, fontWeight: "700" }}>Daily mission</Text><Text style={{ color: colors.inkSoft, fontSize: 11, marginTop: 3 }}>{missionDone === 2 ? "Complete for today" : `${2 - missionDone} steps left`}</Text></View>
          <View style={{ width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 17, backgroundColor: colors.orange }}><MaterialCommunityIcons name="arrow-right" size={19} color="#FFFFFF" /></View>
        </Pressable>

        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 14, padding: 12, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line }}>
          <MaterialCommunityIcons name="star-four-points" size={18} color={colors.orange} />
          <Text style={{ color: colors.navy, fontSize: 12, fontWeight: "700", marginLeft: 7 }}>Level {level}</Text>
          <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderRadius: 3, backgroundColor: colors.line }}><View style={{ width: `${levelProgress}%`, height: 5, borderRadius: 3, backgroundColor: colors.orange }} /></View>
          <Text style={{ color: colors.inkSoft, fontSize: 10 }}>{xp} XP</Text>
        </View>

        <View style={{ flexDirection: "row", marginTop: 14, marginHorizontal: -4 }}>
          {[
            { label: "Daily quiz", icon: "trophy-outline", color: colors.orange, bg: colors.peach, onPress: () => router.push({ pathname: "/quiz/[id]", params: { id: "daily" } }) },
            { label: "Briefing", icon: "newspaper-variant-outline", color: colors.navy, bg: "#E9EEF5", onPress: () => router.push("/briefing") },
            { label: "World news", icon: "earth", color: colors.moss, bg: "#E4F0E9", onPress: () => router.push("/globe") },
          ].map((action) => <Pressable key={action.label} accessibilityRole="button" onPress={action.onPress} style={{ flex: 1, marginHorizontal: 4, paddingVertical: 13, alignItems: "center", borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line }}>
            <View style={{ width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: action.bg }}><MaterialCommunityIcons name={action.icon as never} size={21} color={action.color} /></View>
            <Text style={{ color: colors.navy, fontSize: 10, fontWeight: "700", marginTop: 7 }}>{action.label}</Text>
          </Pressable>)}
        </View>

        <View style={{ marginTop: 20 }} />
        <SectionTitle title="Picked for you" onSeeAll={() => router.push("/explore")} />
        {isLoading ? <Skeleton /> : isError && !recommended.length ? <ErrorView retry={() => void refetch()} /> : !recommended.length ? <Empty title="No recommendations yet" body="New topics will appear here." /> : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingTop: 5, paddingRight: 4 }}>
            {recommended.map((item) => <KnappCard key={item.id} k={item} onPress={() => router.push(`/knapp/${item.id}`)} />)}
          </ScrollView>
        )}

        <View style={{ marginTop: 18, flexDirection: "row", alignItems: "center" }}>
          <Text style={{ color: colors.navy, fontSize: 16, fontWeight: "700", flex: 1 }}>Browse subjects</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/explore")}><Text style={{ color: colors.inkSoft, fontSize: 11 }}>Explore all ›</Text></Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingTop: 10 }}>
          {subjects.map((category) => {
            const style = styleFor(category.id);
            return (
              <Pressable key={category.id} accessibilityRole="button" accessibilityLabel={category.name} onPress={() => router.push(`/feed/${category.id}`)} style={{ alignItems: "center", width: 63, marginRight: 7 }}>
                <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: style.bg, alignItems: "center", justifyContent: "center" }}>
                  <MaterialCommunityIcons name={(categoryIcons[category.id] ?? category.icon) as never} size={21} color={style.fg} />
                </View>
                <Text numberOfLines={1} style={{ color: colors.inkSoft, fontSize: 9, marginTop: 5 }}>{category.name.split(" ")[0]}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </ScrollView>
    </Screen>
  );
}
