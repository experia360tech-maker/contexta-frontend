import { categories, knapps } from "@/data/mock";
import type {
  Category,
  Knapp,
  Preferences,
  SearchFilters,
  User,
} from "@/types";
export interface KnappRepository {
  list(): Promise<Knapp[]>;
  getById(id: string): Promise<Knapp | null>;
}
export interface CategoryRepository {
  list(): Promise<Category[]>;
}
export interface SearchRepository {
  search(q: string, f?: SearchFilters): Promise<Knapp[]>;
}
export interface UserRepository {
  getProfile(): Promise<User>;
  updatePreferences(p: Partial<Preferences>): Promise<User>;
}
export interface BookmarkRepository {
  list(): Promise<string[]>;
  toggle(id: string): Promise<void>;
}
export interface AiAssistantRepository {
  ask(
    id: string,
    q: string,
  ): Promise<{
    answer: string;
    citations: string[];
    enoughInformation: boolean;
  }>;
}
export interface QuizRepository {
  getQuestions(id: string): Promise<Knapp["quiz"]>;
}
const delay = <T>(x: T) => new Promise<T>((r) => setTimeout(() => r(x), 120));
let prefs: Preferences = {
  interests: ["economy", "science"],
  depth: "complete",
  language: "en",
  fontSize: 17,
  theme: "system",
  aiConsent: true,
  analyticsConsent: false,
};
const saved = new Set(["knapp-1", "knapp-4"]);
export class MockKnappRepository implements KnappRepository {
  list() {
    return delay(knapps);
  }
  getById(id: string) {
    return delay(knapps.find((k) => k.id === id) ?? null);
  }
}
export class MockCategoryRepository implements CategoryRepository {
  list() {
    return delay(categories);
  }
}
export class MockSearchRepository implements SearchRepository {
  search(q: string, f: SearchFilters = {}) {
    const t = q.toLowerCase();
    return delay(
      knapps.filter(
        (k) =>
          (!t ||
            `${k.title} ${k.intro} ${k.category}`.toLowerCase().includes(t)) &&
          (!f.categoryId || k.categoryId === f.categoryId) &&
          (!f.depth || k.depth === f.depth),
      ),
    );
  }
}
export class MockUserRepository implements UserRepository {
  getProfile() {
    return delay({
      id: "local",
      name: "A curious mind",
      email: "reader@example.com",
      preferences: prefs,
    });
  }
  async updatePreferences(p: Partial<Preferences>) {
    prefs = { ...prefs, ...p };
    return this.getProfile();
  }
}
export class MockBookmarkRepository implements BookmarkRepository {
  list() {
    return delay([...saved]);
  }
  async toggle(id: string) {
    if (saved.has(id)) saved.delete(id);
    else saved.add(id);
  }
}
export class MockAiAssistantRepository implements AiAssistantRepository {
  async ask(id: string, q: string) {
    const k = knapps.find((x) => x.id === id);
    return delay(
      q.toLowerCase().includes("unrelated")
        ? {
            answer:
              "There is not enough information in approved sources to answer that confidently.",
            citations: [],
            enoughInformation: false,
          }
        : {
            answer: `To understand ${k?.title ?? "this topic"}, connect its central idea to the people and choices involved. Then compare its stated purpose with the outcomes described in the Knapp.`,
            citations: k?.references.slice(0, 2).map((r) => r.id) ?? [],
            enoughInformation: true,
          },
    );
  }
}
export class MockQuizRepository implements QuizRepository {
  getQuestions(id: string) {
    return delay(knapps.find((k) => k.id === id)?.quiz ?? []);
  }
}
const base = process.env.EXPO_PUBLIC_API_URL ?? "https://api.example.com";
const get = async <T>(path: string): Promise<T> => {
  const r = await fetch(base + path);
  if (!r.ok) throw Error(`Request failed: ${r.status}`);
  return r.json() as Promise<T>;
};
export class ApiKnappRepository implements KnappRepository {
  list() {
    return get<Knapp[]>("/knapps");
  }
  getById(id: string) {
    return get<Knapp>(`/knapps/${id}`);
  }
}
export class ApiCategoryRepository implements CategoryRepository {
  list() {
    return get<Category[]>("/categories");
  }
}
export class ApiSearchRepository implements SearchRepository {
  search(q: string, f: SearchFilters = {}) {
    const p = new URLSearchParams({
      q,
      ...(f.categoryId ? { category: f.categoryId } : {}),
      ...(f.depth ? { depth: f.depth } : {}),
    });
    return get<Knapp[]>(`/search?${p}`);
  }
}
export class ApiUserRepository implements UserRepository {
  getProfile() {
    return get<User>("/me");
  }
  async updatePreferences(p: Partial<Preferences>) {
    const r = await fetch(base + "/me/preferences", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    if (!r.ok) throw Error("Could not save preferences");
    return r.json() as Promise<User>;
  }
}
export class ApiBookmarkRepository implements BookmarkRepository {
  list() {
    return get<string[]>("/bookmarks");
  }
  async toggle(id: string) {
    await fetch(base + "/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ knappId: id }),
    });
  }
}
export class ApiAiAssistantRepository implements AiAssistantRepository {
  ask(id: string, q: string) {
    return fetch(base + "/ai/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ knappId: id, question: q }),
    }).then((r) => r.json());
  }
}
export class ApiQuizRepository implements QuizRepository {
  getQuestions(id: string) {
    return get<Knapp["quiz"]>(`/knapps/${id}/quiz`);
  }
}
const mock = process.env.EXPO_PUBLIC_USE_MOCK !== "false";
export const repositories = mock
  ? {
      knapps: new MockKnappRepository(),
      categories: new MockCategoryRepository(),
      search: new MockSearchRepository(),
      user: new MockUserRepository(),
      bookmarks: new MockBookmarkRepository(),
      assistant: new MockAiAssistantRepository(),
      quiz: new MockQuizRepository(),
    }
  : {
      knapps: new ApiKnappRepository(),
      categories: new ApiCategoryRepository(),
      search: new ApiSearchRepository(),
      user: new ApiUserRepository(),
      bookmarks: new ApiBookmarkRepository(),
      assistant: new ApiAiAssistantRepository(),
      quiz: new ApiQuizRepository(),
    };
