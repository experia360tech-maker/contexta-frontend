import knappData from "./knapps.json";
import categoryData from "./categories.json";
import type { Category, Knapp } from "@/types";
export const knapps = knappData as Knapp[];
export const categories = categoryData as Category[];
