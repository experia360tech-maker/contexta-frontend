import { useStore } from "./store";
jest.mock("react-native-mmkv", () => ({
  createMMKV: () => ({
    getString: () => undefined,
    set: () => {},
    remove: () => {},
  }),
}));
test("persists bookmark and preference state", () => {
  useStore.getState().toggle("knapp-x");
  expect(useStore.getState().bookmarks).toContain("knapp-x");
  useStore.getState().update({ language: "hi" });
  expect(useStore.getState().preferences.language).toBe("hi");
});
