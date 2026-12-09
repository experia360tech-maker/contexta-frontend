export type ReadingDepth = "quick" | "complete" | "deep";
export type Language = "en" | "hi" | "mr";
export type SectionKey =
  | "what"
  | "why"
  | "when"
  | "where"
  | "who"
  | "how"
  | "which"
  | "whom"
  | "howMuch"
  | "whatIf"
  | "whatNext"
  | "soWhat";
export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "bulletList"; items: string[] }
  | {
      type: "callout";
      label: "fact" | "interpretation" | "opinion" | "prediction" | "disputed";
      text: string;
    }
  | { type: "timeline"; events: { date: string; text: string }[] }
  | {
      type: "stakeholders";
      people: { name: string; role: string; description: string }[];
    }
  | { type: "process"; steps: string[] }
  | { type: "map"; label: string }
  | { type: "causeEffect"; causes: string[]; effects: string[] };
export interface Section {
  key: SectionKey;
  title: string;
  blocks: ContentBlock[];
}
export interface Reference {
  id: string;
  title: string;
  organization: string;
  type: string;
  url?: string;
}
export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sectionKey: SectionKey;
}
export interface Knapp {
  id: string;
  title: string;
  intro: string;
  categoryId: string;
  category: string;
  depth: ReadingDepth;
  minutes: string;
  publishedAt: string;
  isPremium: boolean;
  keyConcepts: string[];
  sections: Section[];
  references: Reference[];
  relatedIds: string[];
  quiz: QuizQuestion[];
  variants?: Partial<Record<ReadingDepth, Section[]>>;
}
export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  subcategories: string[];
}
export interface Preferences {
  interests: string[];
  depth: ReadingDepth;
  language: Language;
  fontSize: number;
  theme: "system" | "light" | "dark";
  aiConsent: boolean;
  analyticsConsent: boolean;
}
export interface User {
  id: string;
  name: string;
  email: string;
  preferences: Preferences;
}
export interface SearchFilters {
  categoryId?: string;
  depth?: ReadingDepth;
  type?: "all" | "knapp" | "question";
}
