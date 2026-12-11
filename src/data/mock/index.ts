import knappData from "./knapps.json";
import categoryData from "./categories.json";
import newsData from "./news.json";
import quizData from "./quizzes.json";
import type { Category, Knapp, NewsItem, Quiz } from "@/types";
export const knapps = knappData as Knapp[];
export const categories = categoryData as Category[];
export const news = newsData as NewsItem[];
export const quizzes = quizData as Quiz[];
