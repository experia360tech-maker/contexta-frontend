export type ReadingDepth = "quick" | "complete" | "deep";
export type Language = "en" | "hi" | "mr";
export type ThemeMode = "light" | "dark" | "system";
export type SectionKey = "what" | "why" | "when" | "where" | "who" | "how";
export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "bulletList"; items: string[] }
  | { type: "callout"; label: "fact" | "interpretation" | "opinion" | "prediction" | "disputed"; text: string }
  | { type: "timeline"; events: { date: string; text: string }[] }
  | { type: "stakeholders"; people: { name: string; role: string; description: string }[] }
  | { type: "process"; steps: string[] }
  | { type: "map"; label: string }
  | { type: "causeEffect"; causes: string[]; effects: string[] };
export interface Section { key: SectionKey; title: string; blocks: ContentBlock[] }
export interface Reference { title: string; url: string; type?: string }
export interface QuizQuestion { id: string; question: string; options: string[]; correctIndex: number; explanation: string; sectionKey: SectionKey }
export interface Category { id: string; name: string; icon: string; color: string; subcategories: string[] }
export interface Knapp {
  id: string;
  title: string;
  categoryId: string;
  imageUrl: string;
  summary: string;
  readTimeMin: number;
  publishedAt: string;
  what: string;
  why: string;
  when: string;
  where: string;
  who: string;
  how: string;
  references: Reference[];
  relatedIds: string[];
  category: string;
  sections?: Section[];
  keyConcepts: string[];
  quiz?: QuizQuestion[];
  isPremium?: boolean;
}
export interface NewsItem { id: string; headline: string; snippet: string; source: string; url: string; imageUrl: string; categoryId: string; publishedAt: string; demo: boolean }
export interface Quiz { id: string; knappId?: string; title: string; questions: { id: string; text: string; options: string[]; correctIndex: number; explanation: string; sectionKey: SectionKey }[]; daily?: boolean }
export interface QuizAttempt { quizId: string; score: number; total: number; answers: number[]; completedAt: string }
export interface Preferences { interests: string[]; depth: ReadingDepth; language: Language; fontSize: number; theme: ThemeMode; notifications: boolean }
export interface User { id: string; name: string; email: string; preferences: Preferences }
export interface SearchFilters { categoryId?: string; depth?: ReadingDepth }

export interface CurrentAffair {
  id: string;
  title: string;
  summary?: string;
  introduction?: string;
  fullText?: string;
  sourceName?: string;
  sourceUrl?: string;
  examCategory?: string;
  subject?: string;
  background?: string;
  importantFacts?: string[];
  governmentDecisions?: string;
  impact?: string;
  challenges?: string;
  wayForward?: string;
  prelimsRelevance?: string;
  mainsRelevance?: string;
  keywords?: string[];
  references?: Reference[];
  publishedAt?: string;
}

export type ReadingItem = { itemType: "knapp" | "current-affair"; itemId: string };
export type ReadingProgress = ReadingItem & { tab: SectionKey; scrollPercent: number; completed?: boolean };
