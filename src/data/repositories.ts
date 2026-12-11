import { ApiError, mobileRequest, mockMode } from "@/data/mobile-api";
import { categories, knapps, news, quizzes } from "@/data/mock";
import type { Category, CurrentAffair, Knapp, NewsItem, Preferences, Quiz, SearchFilters, User } from "@/types";

export interface CategoryRepository { list(): Promise<Category[]> }
export interface KnappRepository { list(categoryId?: string, page?: number, pageSize?: number): Promise<Knapp[]>; getById(id: string): Promise<Knapp | null> }
export interface NewsRepository { list(categoryId?: string, page?: number, pageSize?: number): Promise<NewsItem[]> }
export interface SearchRepository { search(query: string, filters?: SearchFilters): Promise<Knapp[]> }
export interface UserRepository { getProfile(): Promise<User>; updatePreferences(p: Partial<Preferences>): Promise<User> }
export interface QuizRepository { list(knappId?: string): Promise<Quiz[]>; getById(id: string): Promise<Quiz | null>; getDailyQuiz(): Promise<Quiz> }
export interface ContentServices { categories: CategoryRepository; knapps: KnappRepository; news: NewsRepository; search: SearchRepository; user: UserRepository; quizzes: QuizRepository }

const delay = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 90));
const newestFirst = <T extends { publishedAt: string }>(items: T[]) => [...items].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
let preferences: Preferences = { interests: ["economy", "science"], depth: "complete", language: "en", fontSize: 18, theme: "light", notifications: false };

export class MockCategoryRepository implements CategoryRepository { list() { return delay(categories); } }
export class MockKnappRepository implements KnappRepository {
  list(categoryId?: string, page = 1, pageSize = 20) { const selected = newestFirst(categoryId ? knapps.filter((k) => k.categoryId === categoryId) : knapps); return delay(selected.slice((page - 1) * pageSize, page * pageSize)); }
  getById(id: string) { return delay(knapps.find((k) => k.id === id) ?? null); }
}
export class MockNewsRepository implements NewsRepository {
  list(categoryId?: string, page = 1, pageSize = 10) { const selected = newestFirst(categoryId ? news.filter((n) => n.categoryId === categoryId) : news); return delay(selected.slice((page - 1) * pageSize, page * pageSize)); }
}
export class MockSearchRepository implements SearchRepository {
  search(query: string, filters: SearchFilters = {}) { const q = query.trim().toLowerCase(); return delay(knapps.filter((k) => (!q || `${k.title} ${k.summary} ${k.category}`.toLowerCase().includes(q)) && (!filters.categoryId || k.categoryId === filters.categoryId))); }
}
export class MockUserRepository implements UserRepository {
  getProfile() { return delay({ id: "local-reader", name: "Curious reader", email: "reader@example.com", preferences }); }
  async updatePreferences(p: Partial<Preferences>) { preferences = { ...preferences, ...p }; return this.getProfile(); }
}
export class MockQuizRepository implements QuizRepository {
  list(knappId?: string) { return delay(knappId ? quizzes.filter((q) => q.knappId === knappId) : quizzes); }
  getById(id: string) { return delay(quizzes.find((q) => q.id === id) ?? null); }
  async getDailyQuiz(): Promise<Quiz> { const mixed = knapps.slice(0, 5).map((k, index) => { const q = k.quiz?.[index % (k.quiz?.length ?? 1)]; return { id: `daily-${index + 1}`, text: q?.question ?? `What is a key idea in ${k.title}?`, options: q?.options ?? [k.title, "A different subject", "None", "All options"], correctIndex: q?.correctIndex ?? 0, explanation: q?.explanation ?? k.summary, sectionKey: q?.sectionKey ?? "what" as const }; }); return delay({ id: "daily", title: "Daily Quiz", daily: true, questions: mixed }); }
}

type KnappResponse = Omit<Knapp, "category" | "keyConcepts"> & Partial<Pick<Knapp, "category" | "keyConcepts">>;
type CategoryResponse = Pick<Category, "id" | "name"> & Partial<Category>;

export function toKnapp(knapp: KnappResponse): Knapp {
  return {
    ...knapp,
    category: knapp.category ?? knapp.categoryId.replace(/^./, (letter) => letter.toUpperCase()),
    keyConcepts: knapp.keyConcepts ?? [],
    references: knapp.references ?? [],
    relatedIds: knapp.relatedIds ?? [],
  };
}

const categoryIcons: Record<string, string> = {
  budget: "cash", business: "briefcase", environment: "leaf", law: "scale-balance",
  politics: "bank", society: "account-group", technology: "cpu-64-bit", world: "earth",
};

export class ApiCategoryRepository implements CategoryRepository {
  async list() {
    const items = await mobileRequest<CategoryResponse[]>("/categories");
    return items.map((item) => ({
      ...item,
      icon: categoryIcons[item.id] ?? "shape",
      color: item.color ?? "#53677E",
      subcategories: item.subcategories ?? [],
    }));
  }
}

function contentPath(path: string, categoryId?: string, page?: number, limit?: number) {
  const params = new URLSearchParams();
  if (categoryId) params.set("categoryId", categoryId);
  if (page !== undefined) params.set("page", String(page));
  if (limit !== undefined) params.set("limit", String(limit));
  return params.toString() ? `${path}?${params}` : path;
}

type ContentResponse<T> = T[] | { items: T[] };
const itemsFrom = <T,>(response: ContentResponse<T>) => Array.isArray(response) ? response : response.items;

export class ApiKnappRepository implements KnappRepository {
  async list(categoryId?: string, page?: number, limit?: number) {
    const response = await mobileRequest<ContentResponse<KnappResponse>>(contentPath("/knapps", categoryId, page, limit));
    return itemsFrom(response).map(toKnapp);
  }

  async getById(id: string) {
    if (!id) return null;
    try {
      return toKnapp(await mobileRequest<KnappResponse>(`/knapps/${encodeURIComponent(id)}`));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  }
}

export class ApiNewsRepository implements NewsRepository {
  async list(categoryId?: string, page?: number, limit?: number) {
    const response = await mobileRequest<ContentResponse<NewsItem>>(contentPath("/news", categoryId, page, limit));
    return itemsFrom(response).map((item) => ({ ...item, demo: item.demo ?? false }));
  }
}

export class ApiSearchRepository implements SearchRepository {
  async search(query: string, filters: SearchFilters = {}) {
    const term = query.trim().toLowerCase();
    const candidates = await new ApiKnappRepository().list(filters.categoryId);
    return candidates.filter((item) => `${item.title} ${item.summary} ${item.category}`.toLowerCase().includes(term));
  }
}

export class ApiQuizRepository implements QuizRepository {
  list(knappId?: string) {
    return mobileRequest<Quiz[]>(knappId ? `/quizzes?knappId=${encodeURIComponent(knappId)}` : "/quizzes");
  }

  async getById(id: string) {
    return (await this.list()).find((quiz) => quiz.id === id) ?? null;
  }

  async getDailyQuiz() {
    return { ...await mobileRequest<Quiz>("/quizzes/daily"), daily: true };
  }
}

export const repositories: ContentServices = mockMode
  ? { categories: new MockCategoryRepository(), knapps: new MockKnappRepository(), news: new MockNewsRepository(), search: new MockSearchRepository(), user: new MockUserRepository(), quizzes: new MockQuizRepository() }
  : { categories: new ApiCategoryRepository(), knapps: new ApiKnappRepository(), news: new ApiNewsRepository(), search: new ApiSearchRepository(), user: new MockUserRepository(), quizzes: new ApiQuizRepository() };

export const getCategories = () => repositories.categories.list();
export const getKnapps = (categoryId?: string, page?: number, limit?: number) => repositories.knapps.list(categoryId, page, limit);
export const getKnapp = (id: string) => repositories.knapps.getById(id);
export const getNews = (categoryId?: string, page?: number, limit?: number) => repositories.news.list(categoryId, page, limit);
export const getQuizzes = (knappId?: string) => repositories.quizzes.list(knappId);
export const getDailyQuiz = () => repositories.quizzes.getDailyQuiz();

export type SearchType = "knapp" | "news" | "current-affairs";
export async function searchContent(term: string, type?: SearchType) {
  if (mockMode) {
    return {
      knapps: !type || type === "knapp" ? await repositories.search.search(term) : [],
      news: !type || type === "news" ? news.filter((item) => item.headline.toLowerCase().includes(term.toLowerCase())) : [],
      currentAffairs: [],
    };
  }
  const params = new URLSearchParams({ q: term, ...(type ? { type } : {}) });
  const result = await mobileRequest<{ knapps?: KnappResponse[]; news?: NewsItem[]; currentAffairs?: CurrentAffair[] }>(`/search?${params}`);
  return { knapps: (result.knapps ?? []).map(toKnapp), news: result.news ?? [], currentAffairs: result.currentAffairs ?? [] };
}

export function getCurrentAffairs(page: number, examCategory: string, subject: string) {
  const params = new URLSearchParams({ page: String(page), limit: "15" });
  if (examCategory) params.set("examCategory", examCategory);
  if (subject.trim()) params.set("subject", subject.trim().toLowerCase());
  return mobileRequest<{ docs: CurrentAffair[]; hasNextPage: boolean }>(`/current-affairs?${params}`);
}

export function getCurrentAffair(id: string) {
  return mobileRequest<CurrentAffair>(`/current-affairs/${encodeURIComponent(id)}`);
}

export async function getUnreadKnapps(token: string, page: number, limit: number) {
  const response = await mobileRequest<ContentResponse<KnappResponse>>(`/unread?type=knapp&page=${page}&limit=${limit}`, "GET", token);
  return itemsFrom(response).map(toKnapp);
}
