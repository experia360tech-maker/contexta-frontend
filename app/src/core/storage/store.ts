import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { mobile, type BookmarkType, type RemoteBookmark, type RemoteQuizResult, type RemoteReadingProgress } from "@/data/mobile-api";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Preferences, QuizAttempt } from "@/types";

export type Profile = { name: string; email: string };

type Activity = { readKnapps: string[]; readAffairs: string[]; bookmarks: string[]; bookmarkedNews: string[]; quizAttempts: QuizAttempt[] };
export type DailyActivity = { date: string; read: boolean; quiz: boolean };

type Store = Activity & {
  guestProgress: RemoteReadingProgress | null;
  setGuestProgress: (progress: RemoteReadingProgress | null) => void;
  dailyLog: DailyActivity[];
  xp: number;
  recordDailyActivity: (kind: "read" | "quiz") => void;
  markAffairRead: (id: string) => void;
  preferences: Preferences;
  onboarded: boolean;
  user: Profile | null;
  token: string | null;
  guestActivity: Activity | null;
  remoteBookmarks: RemoteBookmark[];
  beginSession: (token: string, user: Profile) => void;
  refreshBookmarks: (type: BookmarkType) => Promise<void>;
  refreshAccount: (sync?: boolean) => Promise<void>;
  deleteAccount: () => Promise<void>;
  premium: boolean;
  hydrated: boolean;
  completeOnboarding: (interests: string[]) => void;
  signIn: (user: Profile) => void;
  signOut: () => void;
  setPremium: (premium: boolean) => void;
  resetAll: () => void;
  toggleBookmark: (id: string) => void;
  toggleNewsBookmark: (id: string) => void;
  markRead: (id: string) => void;
  saveQuizAttempt: (attempt: QuizAttempt) => void | Promise<void>;
  updatePreferences: (preferences: Partial<Preferences>) => void;
  setHydrated: (hydrated: boolean) => void;
};

export const defaultPreferences: Preferences = {
  interests: [], depth: "complete", language: "en", fontSize: 18, theme: "light", notifications: false,
};

function toAttempt(result: RemoteQuizResult): QuizAttempt {
  return { quizId: result.quizId, score: result.bestScore, total: result.total, completedAt: result.lastAttemptAt, answers: [] };
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const useStore = create<Store>()(persist((set, get) => {
  let queue = Promise.resolve();
  const enqueue = (action: () => Promise<void>) => {
    const operation = queue.then(action);
    queue = operation.catch(() => {});
    return operation;
  };

  const toggle = (type: BookmarkType, id: string) => {
    const field = type === "knapp" ? "bookmarks" : "bookmarkedNews";
    const { token } = get();
    const update = (ids: string[]) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    if (!token) {
      set((state) => ({ [field]: update(state[field]) }));
      return;
    }
    void enqueue(async () => {
      if (get().token !== token) return;
      const saved = !get()[field].includes(id);
      await mobile.setBookmark(token, type, id, saved);
      if (get().token !== token) return;
      set((state) => ({ [field]: update(state[field]) }));
      if (!saved) {
        set((state) => ({ remoteBookmarks: state.remoteBookmarks.filter((item) => item.itemType !== type || item.itemId !== id) }));
        return;
      }
      const bookmarks = await mobile.bookmarks(token, type);
      if (get().token === token) set((state) => ({
        remoteBookmarks: [...state.remoteBookmarks.filter((item) => item.itemType !== type), ...bookmarks],
      }));
    }).catch((error: Error) => Alert.alert("Bookmark update", error.message));
  };

  const markRead = (itemType: "knapp" | "current-affair", itemId: string) => {
    const field = itemType === "knapp" ? "readKnapps" : "readAffairs";
    const { token } = get();
    get().recordDailyActivity("read");
    if (!get()[field].includes(itemId)) set((state) => ({ [field]: [...state[field], itemId] }));
    if (token) void enqueue(async () => {
      if (get().token === token) await mobile.markRead(token, { itemType, itemId });
    }).catch(() => { /* Reading still works locally if the backend is unavailable. */ });
  };

  return {
    bookmarks: [], bookmarkedNews: [], readKnapps: [], readAffairs: [], quizAttempts: [], dailyLog: [], xp: 0, preferences: defaultPreferences, onboarded: false, user: null, premium: false, hydrated: false,
    completeOnboarding: (interests) => set((state) => ({ onboarded: true, preferences: { ...state.preferences, interests } })),
    signIn: (user) => set({ user }),
    token: null, guestActivity: null, remoteBookmarks: [], guestProgress: null,
    setGuestProgress: (guestProgress) => set({ guestProgress }),
    recordDailyActivity: (kind) => {
      const date = localDateKey();
      const cutoff = localDateKey(new Date(Date.now() - 60 * 24 * 60 * 60 * 1000));
      set((state) => {
        const current = state.dailyLog.find((item) => item.date === date) ?? { date, read: false, quiz: false };
        const next = { ...current, [kind]: true };
        return {
          dailyLog: [...state.dailyLog.filter((item) => item.date !== date && item.date >= cutoff), next]
            .sort((a, b) => a.date.localeCompare(b.date)),
          xp: state.xp + (current[kind] ? 0 : kind === "read" ? 20 : 30),
        };
      });
    },
    beginSession: (token, user) => {
      const { guestActivity, bookmarks, bookmarkedNews, quizAttempts, readKnapps, readAffairs } = get();
      set({ token, user, guestActivity: guestActivity ?? { bookmarks, bookmarkedNews, quizAttempts, readKnapps, readAffairs },
        bookmarks: [], bookmarkedNews: [], quizAttempts: [], readKnapps: [], readAffairs: [], remoteBookmarks: [] });
    },
    signOut: () => set((state) => ({ ...state.guestActivity, user: null, token: null, guestActivity: null, remoteBookmarks: [] })),
    refreshBookmarks: (type) => {
      const { token } = get();
      if (!token) return Promise.resolve();
      return enqueue(async () => {
        if (get().token !== token) return;
        const items = await mobile.bookmarks(token, type);
        if (get().token !== token) return;
        const field = type === "knapp" ? "bookmarks" : "bookmarkedNews";
        set((state) => ({
          [field]: items.map((item) => item.itemId),
          remoteBookmarks: [...state.remoteBookmarks.filter((item) => item.itemType !== type), ...items],
        }));
      });
    },
    refreshAccount: (sync = false) => {
      const { token } = get();
      if (!token) return Promise.resolve();
      return enqueue(async () => {
        if (get().token !== token) return;
        if (sync) {
          const guest = get().guestActivity;
          const items = [
            ...(guest?.bookmarks ?? []).map((itemId) => ({ itemType: "knapp" as const, itemId })),
            ...(guest?.bookmarkedNews ?? []).map((itemId) => ({ itemType: "news" as const, itemId })),
          ];
          const attempts = guest?.quizAttempts ?? [];
          const results = attempts.map(({ quizId, score, total, completedAt }) => ({
            quizId, score, bestScore: score, total, attempts: 1, lastAttemptAt: completedAt,
          }));
          const [bookmarksSync, resultsSync, readsSync] = await Promise.allSettled([
            mobile.syncBookmarks(token, items), mobile.syncQuizResults(token, results),
            mobile.syncReads(token, [
              ...(guest?.readKnapps ?? []).map((itemId) => ({ itemType: "knapp" as const, itemId })),
              ...(guest?.readAffairs ?? []).map((itemId) => ({ itemType: "current-affair" as const, itemId })),
            ]),
          ]);
          if (get().token !== token) return;
          // Retain local entries the server did not accept, including legacy mock IDs.
          if (guest) {
            const accepted = bookmarksSync.status === "fulfilled" ? bookmarksSync.value.items : [];
            const acceptedResults = resultsSync.status === "fulfilled" ? resultsSync.value : [];
            set({
              ...(readsSync.status === "fulfilled" ? { readKnapps: [...new Set([...get().readKnapps, ...guest.readKnapps])], readAffairs: [...new Set([...get().readAffairs, ...guest.readAffairs])] } : {}),
              guestActivity: {
              readKnapps: readsSync.status === "fulfilled" ? [] : guest.readKnapps,
              readAffairs: readsSync.status === "fulfilled" ? [] : guest.readAffairs,
              bookmarks: guest.bookmarks.filter((id) => !accepted.some((item) => item.itemType === "knapp" && item.itemId === id)),
              bookmarkedNews: guest.bookmarkedNews.filter((id) => !accepted.some((item) => item.itemType === "news" && item.itemId === id)),
              quizAttempts: attempts.filter((attempt) => !acceptedResults.some((result) =>
                result.quizId === attempt.quizId && result.bestScore >= attempt.score)),
            } });
          }
          const failure = [bookmarksSync, resultsSync, readsSync].find((result) => result.status === "rejected");
          if (failure) throw failure.reason;
        }
        const [{ user }, bookmarks, results] = await Promise.all([
          mobile.profile(token), mobile.bookmarks(token), mobile.quizResults(token),
        ]);
        if (get().token !== token) return;
        set({
          user,
          bookmarks: bookmarks.filter((item) => item.itemType === "knapp").map((item) => item.itemId),
          bookmarkedNews: bookmarks.filter((item) => item.itemType === "news").map((item) => item.itemId),
          remoteBookmarks: bookmarks,
          quizAttempts: results.map(toAttempt),
        });
      });
    },
    deleteAccount: () => {
      const { token } = get();
      if (!token) return Promise.resolve();
      return enqueue(async () => {
        if (get().token !== token) return;
        await mobile.deleteAccount(token);
        if (get().token === token) get().signOut();
      });
    },
    setPremium: (premium) => set({ premium }),
    resetAll: () => set({ guestProgress: null, token: null, guestActivity: null, remoteBookmarks: [], bookmarks: [], bookmarkedNews: [], readKnapps: [], readAffairs: [], quizAttempts: [], dailyLog: [], xp: 0, preferences: defaultPreferences, onboarded: false, user: null, premium: false }),
    toggleBookmark: (id) => toggle("knapp", id),
    toggleNewsBookmark: (id) => toggle("news", id),
    markRead: (id) => markRead("knapp", id),
    markAffairRead: (id) => markRead("current-affair", id),
    saveQuizAttempt: (attempt) => {
      get().recordDailyActivity("quiz");
      const { token } = get();
      const save = (value: QuizAttempt) => set((state) => ({
        quizAttempts: [value, ...state.quizAttempts.filter((item) => item.quizId !== value.quizId)],
      }));
      if (!token) {
        save(attempt);
        return;
      }
      return enqueue(async () => {
        if (get().token !== token) return;
        const { quizId, score, total } = attempt;
        const result = await mobile.saveQuizResult(token, { quizId, score, total });
        if (get().token === token) save(toAttempt(result));
      });
    },
    updatePreferences: (preferences) => set((state) => ({ preferences: { ...state.preferences, ...preferences } })),
    setHydrated: (hydrated) => set({ hydrated }),
  };
}, {
  name: "contexta-phase1",
  storage: createJSONStorage(() => AsyncStorage),
  partialize: (state) => ({
    bookmarks: state.guestActivity?.bookmarks ?? state.bookmarks,
    bookmarkedNews: state.guestActivity?.bookmarkedNews ?? state.bookmarkedNews,
    quizAttempts: state.guestActivity?.quizAttempts ?? state.quizAttempts,
    readKnapps: state.guestActivity?.readKnapps ?? state.readKnapps,
    readAffairs: state.guestActivity?.readAffairs ?? state.readAffairs,
    guestProgress: state.guestProgress, preferences: state.preferences, onboarded: state.onboarded, premium: state.premium, dailyLog: state.dailyLog, xp: state.xp,
  }),
  version: 3,
  migrate: (persistedState, version) => {
    let state = persistedState as Partial<Store>;
    if (version === 0 && state.preferences?.theme === "system") {
      state = { ...state, preferences: { ...defaultPreferences, ...state.preferences, theme: "light" } };
    }
    // v1 -> v2: users who already had data are treated as onboarded.
    if (version < 2) state = { ...state, onboarded: true, user: null, premium: false };
    return { ...state, user: null };
  },
  onRehydrateStorage: () => (state) => state?.setHydrated(true),
}));
