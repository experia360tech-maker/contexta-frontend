import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Preferences, QuizAttempt } from "@/types";

export type Profile = { name: string; email: string };

type Store = {
  bookmarks: string[];
  bookmarkedNews: string[];
  readKnapps: string[];
  quizAttempts: QuizAttempt[];
  preferences: Preferences;
  onboarded: boolean;
  user: Profile | null;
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
  saveQuizAttempt: (attempt: QuizAttempt) => void;
  updatePreferences: (preferences: Partial<Preferences>) => void;
  setHydrated: (hydrated: boolean) => void;
};

export const defaultPreferences: Preferences = {
  interests: [], depth: "complete", language: "en", fontSize: 18, theme: "light", notifications: false,
};

export const useStore = create<Store>()(persist((set) => ({
  bookmarks: [], bookmarkedNews: [], readKnapps: [], quizAttempts: [], preferences: defaultPreferences, onboarded: false, user: null, premium: false, hydrated: false,
  completeOnboarding: (interests) => set((state) => ({ onboarded: true, preferences: { ...state.preferences, interests } })),
  signIn: (user) => set({ user }),
  signOut: () => set({ user: null }),
  setPremium: (premium) => set({ premium }),
  resetAll: () => set({ bookmarks: [], bookmarkedNews: [], readKnapps: [], quizAttempts: [], preferences: defaultPreferences, onboarded: false, user: null, premium: false }),
  toggleBookmark: (id) => set((state) => ({ bookmarks: state.bookmarks.includes(id) ? state.bookmarks.filter((item) => item !== id) : [...state.bookmarks, id] })),
  toggleNewsBookmark: (id) => set((state) => ({ bookmarkedNews: state.bookmarkedNews.includes(id) ? state.bookmarkedNews.filter((item) => item !== id) : [...state.bookmarkedNews, id] })),
  markRead: (id) => set((state) => ({ readKnapps: state.readKnapps.includes(id) ? state.readKnapps : [...state.readKnapps, id] })),
  saveQuizAttempt: (attempt) => set((state) => ({ quizAttempts: [attempt, ...state.quizAttempts.filter((item) => item.quizId !== attempt.quizId)] })),
  updatePreferences: (preferences) => set((state) => ({ preferences: { ...state.preferences, ...preferences } })),
  setHydrated: (hydrated) => set({ hydrated }),
}), {
  name: "contexta-phase1",
  storage: createJSONStorage(() => AsyncStorage),
  partialize: (state) => ({ bookmarks: state.bookmarks, bookmarkedNews: state.bookmarkedNews, readKnapps: state.readKnapps, quizAttempts: state.quizAttempts, preferences: state.preferences, onboarded: state.onboarded, user: state.user, premium: state.premium }),
  version: 2,
  migrate: (persistedState, version) => {
    let state = persistedState as Partial<Store>;
    if (version === 0 && state.preferences?.theme === "system") {
      state = { ...state, preferences: { ...defaultPreferences, ...state.preferences, theme: "light" } };
    }
    // v1 -> v2: users who already had data are treated as onboarded.
    if (version < 2) state = { ...state, onboarded: true, user: null, premium: false };
    return state;
  },
  onRehydrateStorage: () => (state) => state?.setHydrated(true),
}));
