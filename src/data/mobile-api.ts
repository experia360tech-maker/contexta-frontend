import type { Knapp, NewsItem, ReadingItem, ReadingProgress } from "@/types";

const origin = "https://contexta-web-backend.onrender.com/api/mobile";

export const mockMode = process.env.EXPO_PUBLIC_API_MODE === "mock";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function mobileRequest<T>(path: string, method = "GET", token?: string, body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 65_000);
  try {
    const response = await fetch(origin + path, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json().catch(() => undefined);
    if (!response.ok) {
      if (response.status === 401 && token) onUnauthorized?.(token);
      const message = data?.message ?? data?.error;
      throw new ApiError(response.status, typeof message === "string" ? message : `Request failed (${response.status}).`);
    }
    if (data === undefined && response.status !== 204) throw new ApiError(502, "The server returned an unreadable response.");
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, controller.signal.aborted
      ? "The server took too long to respond. Try again."
      : "Could not connect. Check your internet connection and try again.");
  } finally {
    clearTimeout(timeout);
  }
}

let onUnauthorized: ((token: string) => void) | undefined;

export function handleUnauthorized(handler?: (token: string) => void) {
  onUnauthorized = handler;
}

export const mobile = {
  markRead: (token: string, item: ReadingItem) =>
    mobileRequest("/reads", "POST", token, item),
  syncReads: (token: string, items: ReadingItem[]) =>
    mobileRequest("/reads/sync", "POST", token, { items }),
  readingProgress: (token: string) =>
    mobileRequest<RemoteReadingProgress | null>("/reading-progress", "GET", token),
  saveReadingProgress: (token: string, progress: ReadingProgress) =>
    mobileRequest("/reading-progress", "PUT", token, progress),
  unreadCount: (token: string) =>
    mobileRequest<{ count: number }>("/unread/count?type=knapp", "GET", token),
  register: (name: string, email: string, password: string) =>
    mobileRequest<AuthResponse>("/auth/register", "POST", undefined, { name, email, password }),
  login: (email: string, password: string) =>
    mobileRequest<AuthResponse>("/auth/login", "POST", undefined, { email, password }),
  profile: (token: string) => mobileRequest<{ user: AccountProfile }>("/auth/me", "GET", token),
  deleteAccount: (token: string) => mobileRequest("/auth/me", "DELETE", token),
  bookmarks: (token: string, type?: BookmarkType) =>
    mobileRequest<RemoteBookmark[]>(type ? `/bookmarks?type=${type}` : "/bookmarks", "GET", token),
  setBookmark: (token: string, type: BookmarkType, id: string, saved: boolean) =>
    mobileRequest(`/bookmarks/${type}/${encodeURIComponent(id)}`, saved ? "PUT" : "DELETE", token),
  quizResults: (token: string) => mobileRequest<RemoteQuizResult[]>("/quiz-results", "GET", token),
  saveQuizResult: (token: string, result: { quizId: string; score: number; total: number }) =>
    mobileRequest<RemoteQuizResult>("/quiz-results", "POST", token, result),
  syncBookmarks: (token: string, items: BookmarkInput[]) =>
    mobileRequest<{ added: number; items: RemoteBookmark[] }>("/bookmarks/sync", "POST", token, { items }),
  syncQuizResults: (token: string, results: QuizResultInput[]) =>
    mobileRequest<RemoteQuizResult[]>("/quiz-results/sync", "POST", token, { results }),
};

export type AccountProfile = { name: string; email: string };
type AuthResponse = { token: string; user: AccountProfile };
export type BookmarkType = "knapp" | "news";
type BookmarkInput = { itemType: BookmarkType; itemId: string };
type KnappPayload = Omit<Knapp, "category" | "keyConcepts"> & Partial<Pick<Knapp, "category" | "keyConcepts">>;
export type RemoteBookmark = (BookmarkInput & { itemType: "knapp"; item: KnappPayload | null })
  | (BookmarkInput & { itemType: "news"; item: NewsItem | null });
type QuizResultInput = Pick<RemoteQuizResult, "quizId" | "bestScore" | "total" | "lastAttemptAt"> & { score: number; attempts: number };
export type RemoteQuizResult = { quizId: string; bestScore: number; total: number; lastAttemptAt: string };

export type RemoteReadingProgress = ReadingProgress & { item?: { id: string; title: string; imageUrl?: string } };
