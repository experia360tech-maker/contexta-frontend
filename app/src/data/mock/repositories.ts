import { categories, knapps, news, quizzes } from "./index";
import type { Category, Knapp, NewsItem, Quiz, SearchFilters } from "@/types";

const delay = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 90));
const newestFirst = <T extends { publishedAt: string }>(items: T[]) => [...items].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
export class MockCategoryRepository { list(): Promise<Category[]> { return delay(categories); } }
export class MockKnappRepository {
  list(categoryId?: string, page = 1, pageSize = 20): Promise<Knapp[]> { const selected = newestFirst(categoryId ? knapps.filter((item) => item.categoryId === categoryId) : knapps); return delay(selected.slice((page - 1) * pageSize, page * pageSize)); }
}
export class MockNewsRepository {
  list(categoryId?: string, page = 1, pageSize = 10): Promise<NewsItem[]> { const selected = newestFirst(categoryId ? news.filter((item) => item.categoryId === categoryId) : news); return delay(selected.slice((page - 1) * pageSize, page * pageSize)); }
}
export class MockSearchRepository {
  search(query: string, filters: SearchFilters = {}) { const term = query.trim().toLowerCase(); return delay(knapps.filter((item) => (!term || `${item.title} ${item.summary} ${item.category}`.toLowerCase().includes(term)) && (!filters.categoryId || item.categoryId === filters.categoryId))); }
}
export class MockQuizRepository {
  list(knappId?: string): Promise<Quiz[]> { return delay(knappId ? quizzes.filter((quiz) => quiz.knappId === knappId) : quizzes); }
  async getDailyQuiz(): Promise<Quiz> { const mixed = knapps.slice(0, 5).map((item, index) => { const question = item.quiz?.[index % (item.quiz?.length ?? 1)]; return { id: `daily-${index + 1}`, text: question?.question ?? `What is a key idea in ${item.title}?`, options: question?.options ?? [item.title, "A different subject", "None", "All options"], correctIndex: question?.correctIndex ?? 0, explanation: question?.explanation ?? item.summary, sectionKey: question?.sectionKey ?? "what" as const }; }); return delay({ id: "daily", title: "Daily Quiz", daily: true, questions: mixed }); }
}
