import { ApiError, mobileRequest } from "@/data/mobile-api";
import type { Category, CurrentAffair, Knapp, NewsItem, Quiz, SearchFilters } from "@/types";

export interface CategoryRepository { list(): Promise<Category[]> }
export interface KnappRepository { list(categoryId?: string, page?: number, pageSize?: number): Promise<Knapp[]>; getById(id: string): Promise<Knapp | null> }
export interface NewsRepository { list(categoryId?: string, page?: number, pageSize?: number): Promise<NewsItem[]> }
export interface SearchRepository { search(query: string, filters?: SearchFilters): Promise<Knapp[]> }
export interface QuizRepository { list(knappId?: string): Promise<Quiz[]>; getById(id: string): Promise<Quiz | null>; getDailyQuiz(): Promise<Quiz> }
export interface ContentServices { categories: CategoryRepository; knapps: KnappRepository; news: NewsRepository; search: SearchRepository; quizzes: QuizRepository }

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
    const result = await searchContent(query, "knapp");
    return filters.categoryId
      ? result.knapps.filter((item) => item.categoryId === filters.categoryId)
      : result.knapps;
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

export const repositories: ContentServices = {
  categories: new ApiCategoryRepository(),
  knapps: new ApiKnappRepository(),
  news: new ApiNewsRepository(),
  search: new ApiSearchRepository(),
  quizzes: new ApiQuizRepository(),
};

export const getCategories = () => repositories.categories.list();
export const getKnapps = (categoryId?: string, page?: number, limit?: number) => repositories.knapps.list(categoryId, page, limit);
export const getKnapp = (id: string) => repositories.knapps.getById(id);
export const getNews = (categoryId?: string, page?: number, limit?: number) => repositories.news.list(categoryId, page, limit);
export const getQuizzes = (knappId?: string) => repositories.quizzes.list(knappId);
export const getDailyQuiz = () => repositories.quizzes.getDailyQuiz();

export type SearchType = "knapp" | "news" | "current-affairs";
export async function searchContent(term: string, type?: SearchType) {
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
