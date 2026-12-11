import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, renderRouter, screen } from "expo-router/testing-library";
import * as LearningLayout from "../../../app/(tabs)/_layout";
import * as MainTabs from "../../../app/(tabs)/(main)/_layout";
import Home from "../../../app/(tabs)/(main)/home";
import Knapp from "../../../app/(tabs)/knapp/[id]";
import Reader from "../../../app/(tabs)/reader/[id]";
import Quiz from "../../../app/(tabs)/quiz/[id]";
import { useStore } from "@/core/storage/store";

jest.mock("@react-native-async-storage/async-storage", () =>
  jest.requireActual("@react-native-async-storage/async-storage/jest/async-storage-mock"));

const topic = {
  id: "repo-rate", title: "Repo rate", categoryId: "business", readTimeMin: 3,
  summary: "An introduction to policy rates", publishedAt: "2026-12-11T00:00:00Z",
  what: "The central bank's lending rate.", why: "It influences borrowing costs.",
  when: "", where: "", who: "", how: "", references: [{ title: "Reserve Bank of India", url: "https://www.rbi.org.in/" }], relatedIds: [],
};
const daily = {
  id: "daily-2026-12-11", title: "Daily quiz",
  questions: [{
    id: "question-1", text: "Who sets the repo rate?", options: ["RBI", "SEBI"],
    correctIndex: 0, explanation: "The RBI sets the policy rate.",
  }, {
    id: "question-2", text: "What can the policy rate influence?", options: ["Borrowing costs", "Election dates"],
    correctIndex: 0, explanation: "Policy rates influence borrowing costs.",
  }],
};
const linked = { ...daily, id: "repo-quiz", knappId: topic.id };

async function openHome() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await renderRouter({
    _layout: function Root() {
      return <QueryClientProvider client={client}><LearningLayout.default /></QueryClientProvider>;
    },
    "(main)/_layout": MainTabs,
    "(main)/home": Home,
    "(main)/explore": () => null,
    "(main)/search": () => null,
    "(main)/knowledge": () => null,
    "(main)/profile": () => null,
    "knapp/[id]": Knapp,
    "reader/[id]": Reader,
    "quiz/[id]": Quiz,
  }, { initialUrl: "/home" });
}

beforeEach(() => {
  useStore.getState().resetAll();
  jest.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const route = String(input).split("/api/mobile")[1];
    const responses: Record<string, unknown> = {
      "/categories": [{ id: "business", name: "Business" }],
      "/knapps": [topic],
      "/knapps/repo-rate": topic,
      "/quizzes/daily": daily,
      "/quizzes?knappId=repo-rate": [linked],
    };
    const data = responses[route];
    return { ok: data !== undefined, status: data === undefined ? 404 : 200, json: async () => data } as Response;
  });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test("opens Daily Quiz from Home, completes it, and stores the server quiz ID", async () => {
  await openHome();
  await fireEvent.press(await screen.findByRole("button", { name: "Open Daily Quiz" }));
  expect(await screen.findByText(daily.questions[0].text)).toBeTruthy();
  await fireEvent.press(screen.getByText("RBI"));
  expect(screen.getByText("Correct!")).toBeTruthy();
  await fireEvent.press(screen.getByText("Next"));
  expect(await screen.findByText(daily.questions[1].text)).toBeTruthy();
  await fireEvent.press(screen.getByText("Election dates"));
  expect(screen.getByText("Not quite")).toBeTruthy();
  await fireEvent.press(screen.getByText("See results"));
  expect(await screen.findByText("1 / 2")).toBeTruthy();
  expect(useStore.getState().quizAttempts[0]).toMatchObject({ quizId: daily.id, score: 1, total: 2 });
  await fireEvent.press(screen.getByText("Try Again"));
  expect(await screen.findByText(daily.questions[0].text)).toBeTruthy();
  expect(screen.queryByText("See results")).toBeNull();
});

test("opens a live-shaped Knapp, advances through its sections, and starts its linked quiz", async () => {
  await openHome();
  await fireEvent.press(await screen.findByRole("button", { name: "Open daily knowledge: Repo rate" }));
  const whyTile = await screen.findByRole("tab", { name: "WHY · Impact" });
  expect(whyTile).toHaveStyle({ borderWidth: 1, minHeight: 102 });
  expect(screen.getByRole("link", { name: "Reserve Bank of India" })).toHaveStyle({ flexDirection: "row", borderWidth: 1 });
  await fireEvent.press(whyTile);
  expect(whyTile).toHaveStyle({ borderWidth: 2 });
  expect(screen.getByText(topic.why)).toBeTruthy();
  await fireEvent.press(screen.getByRole("tab", { name: "WHAT · The idea" }));
  expect(screen.getByText(topic.what)).toBeTruthy();
  await fireEvent.press(await screen.findByText("Start Reading"));
  expect(await screen.findByText(topic.what)).toBeTruthy();
  expect(screen.queryByText("WHEN")).toBeNull();
  await fireEvent.press(screen.getByText("Next"));
  expect(await screen.findByText(topic.why)).toBeTruthy();
  await fireEvent.press(await screen.findByText("Take Quiz"));
  expect(await screen.findByText(linked.questions[0].text)).toBeTruthy();
  expect(globalThis.fetch).toHaveBeenCalledWith(expect.stringContaining("/quizzes?knappId=repo-rate"), expect.anything());
});


test("recovers from a failed Home request when Daily Quiz is opened", async () => {
  const fetchMock = jest.mocked(globalThis.fetch);
  const success = fetchMock.getMockImplementation();
  let failed = false;
  fetchMock.mockImplementation(async (input, init) => {
    if (String(input).endsWith("/quizzes/daily") && !failed) {
      failed = true;
      throw new TypeError("Network request failed");
    }
    return success!(input, init);
  });
  await openHome();
  expect(await screen.findByText("Tap to retry")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Open Daily Quiz" }));
  // Entering a fresh screen refetches the failed Home query.
  expect(await screen.findByText(daily.questions[0].text)).toBeTruthy();
});
