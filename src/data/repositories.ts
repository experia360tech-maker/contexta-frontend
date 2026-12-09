import { categories, knapps, news, quizzes } from "@/data/mock";
import type { Category, Knapp, NewsItem, Preferences, Quiz, SearchFilters, User } from "@/types";

export interface CategoryRepository { list(): Promise<Category[]> }
export interface KnappRepository { list(categoryId?: string, page?: number, pageSize?: number): Promise<Knapp[]>; getById(id: string): Promise<Knapp | null> }
export interface NewsRepository { list(categoryId?: string, page?: number, pageSize?: number): Promise<NewsItem[]> }
export interface SearchRepository { search(query: string, filters?: SearchFilters): Promise<Knapp[]> }
export interface UserRepository { getProfile(): Promise<User>; updatePreferences(p: Partial<Preferences>): Promise<User> }
export interface QuizRepository { list(knappId?: string): Promise<Quiz[]>; getById(id: string): Promise<Quiz | null>; getDailyQuiz(): Promise<Quiz> }
export interface ContentServices { categories: CategoryRepository; knapps: KnappRepository; news: NewsRepository; search: SearchRepository; user: UserRepository; quizzes: QuizRepository }

const delay = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 90));
const newestFirst = <T extends { publishedAt: string }>(items: T[]) => [...items].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
let preferences: Preferences = { interests: ["economy", "science"], depth: "complete", language: "en", fontSize: 18, theme: "system", notifications: false };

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

const apiBase = process.env.EXPO_PUBLIC_API_BASE_URL ?? "https://api.example.com";
async function apiGet<T>(path: string): Promise<T> { const response = await fetch(`${apiBase}${path}`); if (!response.ok) throw new Error(`Request failed: ${response.status}`); return response.json() as Promise<T>; }
export class ApiCategoryRepository implements CategoryRepository { list() { return apiGet<Category[]>("/categories"); } }
export class ApiKnappRepository implements KnappRepository {
  async list(categoryId?: string, page = 1, pageSize = 20) { const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), ...(categoryId ? { categoryId } : {}) }); return apiGet<Knapp[]>(`/knapps?${params}`); }
  getById(id: string) { return apiGet<Knapp>(`/knapps/${id}`); }
}
export class ApiNewsRepository implements NewsRepository { list(categoryId?: string, page = 1, pageSize = 10) { const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), ...(categoryId ? { categoryId } : {}) }); return apiGet<NewsItem[]>(`/news?${params}`); } }
export class ApiSearchRepository implements SearchRepository { search(q: string, f: SearchFilters = {}) { const params = new URLSearchParams({ q, ...(f.categoryId ? { categoryId: f.categoryId } : {}) }); return apiGet<Knapp[]>(`/search?${params}`); } }
export class ApiUserRepository implements UserRepository {
  getProfile() { return apiGet<User>("/me"); }
  async updatePreferences(p: Partial<Preferences>) { const r = await fetch(`${apiBase}/me/preferences`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) }); if (!r.ok) throw new Error(`Request failed: ${r.status}`); return r.json() as Promise<User>; }
}
export class ApiQuizRepository implements QuizRepository {
  list(knappId?: string) { return apiGet<Quiz[]>(knappId ? `/quizzes?knappId=${encodeURIComponent(knappId)}` : "/quizzes"); }
  getById(id: string) { return apiGet<Quiz>(`/quizzes/${id}`); }
  getDailyQuiz() { return apiGet<Quiz>("/quizzes/daily"); }
}

const mock = (process.env.EXPO_PUBLIC_API_MODE ?? "mock") === "mock";
export const repositories: ContentServices = mock
  ? { categories: new MockCategoryRepository(), knapps: new MockKnappRepository(), news: new MockNewsRepository(), search: new MockSearchRepository(), user: new MockUserRepository(), quizzes: new MockQuizRepository() }
  : { categories: new ApiCategoryRepository(), knapps: new ApiKnappRepository(), news: new ApiNewsRepository(), search: new ApiSearchRepository(), user: new ApiUserRepository(), quizzes: new ApiQuizRepository() };

export const getCategories = () => repositories.categories.list();
export const getKnapps = (categoryId?: string, page = 1) => repositories.knapps.list(categoryId, page);
export const getKnapp = (id: string) => repositories.knapps.getById(id);
export const getNews = (categoryId?: string, page = 1) => repositories.news.list(categoryId, page);
export const getQuizzes = (knappId?: string) => repositories.quizzes.list(knappId);
export const getDailyQuiz = () => repositories.quizzes.getDailyQuiz();
