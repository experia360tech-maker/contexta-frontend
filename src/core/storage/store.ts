import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Preferences, QuizAttempt } from "@/types";

type Store = {
  bookmarks: string[];
  bookmarkedNews: string[];
  readKnapps: string[];
  quizAttempts: QuizAttempt[];
  preferences: Preferences;
  hydrated: boolean;
  toggleBookmark: (id: string) => void;
  toggleNewsBookmark: (id: string) => void;
  markRead: (id: string) => void;
  saveQuizAttempt: (attempt: QuizAttempt) => void;
  updatePreferences: (preferences: Partial<Preferences>) => void;
  setHydrated: (hydrated: boolean) => void;
};

export const defaultPreferences: Preferences = {
  interests: [], depth: "complete", language: "en", fontSize: 18, theme: "light", notifications: false,
};

export const useStore = create<Store>()(persist((set) => ({
  bookmarks: [], bookmarkedNews: [], readKnapps: [], quizAttempts: [], preferences: defaultPreferences, hydrated: false,
  toggleBookmark: (id) => set((state) => ({ bookmarks: state.bookmarks.includes(id) ? state.bookmarks.filter((item) => item !== id) : [...state.bookmarks, id] })),
  toggleNewsBookmark: (id) => set((state) => ({ bookmarkedNews: state.bookmarkedNews.includes(id) ? state.bookmarkedNews.filter((item) => item !== id) : [...state.bookmarkedNews, id] })),
  markRead: (id) => set((state) => ({ readKnapps: state.readKnapps.includes(id) ? state.readKnapps : [...state.readKnapps, id] })),
  saveQuizAttempt: (attempt) => set((state) => ({ quizAttempts: [attempt, ...state.quizAttempts.filter((item) => item.quizId !== attempt.quizId)] })),
  updatePreferences: (preferences) => set((state) => ({ preferences: { ...state.preferences, ...preferences } })),
  setHydrated: (hydrated) => set({ hydrated }),
}), {
  name: "contexta-phase1",
  storage: createJSONStorage(() => AsyncStorage),
  partialize: (state) => ({ bookmarks: state.bookmarks, bookmarkedNews: state.bookmarkedNews, readKnapps: state.readKnapps, quizAttempts: state.quizAttempts, preferences: state.preferences }),
  version: 1,
  migrate: (persistedState, version) => {
    const state = persistedState as Partial<Store>;
    if (version === 0 && state.preferences?.theme === "system") {
      return { ...state, preferences: { ...defaultPreferences, ...state.preferences, theme: "light" } };
    }
    return state;
  },
  onRehydrateStorage: () => (state) => state?.setHydrated(true),
}));
