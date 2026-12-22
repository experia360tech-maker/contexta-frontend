import { useStore } from "./store";

jest.mock("@react-native-async-storage/async-storage", () => require("@react-native-async-storage/async-storage/jest/async-storage-mock"));

test("tracks Knapp and news bookmarks independently", () => {
  useStore.getState().toggleBookmark("k001");
  useStore.getState().toggleNewsBookmark("n001");
  expect(useStore.getState().bookmarks).toContain("k001");
  expect(useStore.getState().bookmarkedNews).toContain("n001");
  useStore.getState().toggleBookmark("k001");
  expect(useStore.getState().bookmarks).not.toContain("k001");
});

test("tracks read state, quiz results, and appearance preferences", () => {
  useStore.getState().markRead("k001");
  useStore.getState().saveQuizAttempt({ quizId: "q001", score: 2, total: 3, answers: [0, 1, 2], completedAt: new Date().toISOString() });
  useStore.getState().updatePreferences({ language: "hi", theme: "dark", fontSize: 20 });
  expect(useStore.getState().readKnapps).toContain("k001");
  expect(useStore.getState().quizAttempts[0].score).toBe(2);
  expect(useStore.getState().preferences).toMatchObject({ language: "hi", theme: "dark", fontSize: 20 });
});

test("tracks daily learning activity and awards each mission step once", () => {
  useStore.getState().resetAll();
  useStore.getState().recordDailyActivity("read");
  useStore.getState().recordDailyActivity("read");
  useStore.getState().recordDailyActivity("quiz");
  expect(useStore.getState().xp).toBe(50);
  expect(useStore.getState().dailyLog).toHaveLength(1);
  expect(useStore.getState().dailyLog[0]).toMatchObject({ read: true, quiz: true });
  useStore.getState().resetAll();
});

test("onboarding saves interests, premium and sign-in are tracked, and resetAll clears them", () => {
  const s = useStore.getState();
  s.completeOnboarding(["economy", "law"]);
  s.signIn({ name: "Asha", email: "asha@example.com" });
  s.setPremium(true);
  expect(useStore.getState()).toMatchObject({ onboarded: true, premium: true, user: { name: "Asha" } });
  expect(useStore.getState().preferences.interests).toEqual(["economy", "law"]);
  useStore.getState().resetAll();
  expect(useStore.getState()).toMatchObject({ onboarded: false, premium: false, user: null });
  expect(useStore.getState().bookmarks).toEqual([]);
});

test("keeps guest reading and bookmarks separate from signed-in activity", () => {
  const store = useStore.getState();
  store.resetAll();
  store.markRead("guest-knapp");
  store.markAffairRead("guest-affair");
  store.toggleBookmark("guest-knapp");

  store.beginSession("test-token", { name: "Reader", email: "reader@example.com" });
  expect(useStore.getState()).toMatchObject({ readKnapps: [], readAffairs: [], bookmarks: [] });

  store.signOut();
  expect(useStore.getState()).toMatchObject({
    token: null, readKnapps: ["guest-knapp"], readAffairs: ["guest-affair"], bookmarks: ["guest-knapp"],
  });
});
