import { sectionKeys } from "@/core/brand";
import type { Knapp, Section, SectionKey } from "@/types";

const headings: Record<SectionKey, string> = {
  what: "What is it?",
  why: "Why does it matter?",
  when: "When does it happen?",
  where: "Where does it apply?",
  who: "Who is involved?",
  how: "How does it work?",
};

export function readingSections(knapp: Knapp): Section[] {
  return sectionKeys.flatMap((key): Section[] => {
    const structured = knapp.sections?.find((section) => section.key === key && section.blocks.length > 0);
    if (structured) return [structured];
    const text = knapp[key]?.trim();
    return text ? [{ key, title: headings[key], blocks: [{ type: "paragraph", text }] }] : [];
  });
}
