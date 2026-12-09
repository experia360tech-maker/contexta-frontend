import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createMMKV } from "react-native-mmkv";
import type { Preferences, ReadingDepth } from "@/types";
type S = {
  bookmarks: string[];
  history: string[];
  depth: ReadingDepth;
  preferences: Preferences;
  onboarded: boolean;
  toggle: (id: string) => void;
  open: (id: string) => void;
  setDepth: (d: ReadingDepth) => void;
  update: (p: Partial<Preferences>) => void;
  finishOnboarding: () => void;
};
const mmkv = createMMKV({ id: "contexta-store" });
const storage = createJSONStorage<
  Pick<S, "bookmarks" | "history" | "depth" | "preferences" | "onboarded">
>(() => ({
  getItem: (k) => mmkv.getString(k) ?? null,
  setItem: (k, v) => mmkv.set(k, v),
  removeItem: (k) => mmkv.remove(k),
}));
export const useStore = create<S>()(
  persist(
    (set) => ({
      bookmarks: ["knapp-1", "knapp-4"],
      history: ["knapp-1"],
      depth: "complete",
      preferences: {
        interests: ["economy", "science"],
        depth: "complete",
        language: "en",
        fontSize: 17,
        theme: "system",
        aiConsent: true,
        analyticsConsent: false,
      },
      onboarded: false,
      toggle: (id) =>
        set((s) => ({
          bookmarks: s.bookmarks.includes(id)
            ? s.bookmarks.filter((x) => x !== id)
            : [...s.bookmarks, id],
        })),
      open: (id) =>
        set((s) => ({ history: [id, ...s.history.filter((x) => x !== id)] })),
      setDepth: (depth) =>
        set((s) => ({ depth, preferences: { ...s.preferences, depth } })),
      update: (p) =>
        set((s) => ({
          preferences: { ...s.preferences, ...p },
          depth: p.depth ?? s.depth,
        })),
      finishOnboarding: () => set({ onboarded: true }),
    }),
    {
      name: "contexta",
      storage,
      partialize: (s) => ({
        bookmarks: s.bookmarks,
        history: s.history,
        depth: s.depth,
        preferences: s.preferences,
        onboarded: s.onboarded,
      }),
    },
  ),
);
