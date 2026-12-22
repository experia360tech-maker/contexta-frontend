export type Event =
  | "knapp_opened"
  | "section_viewed"
  | "knapp_completed"
  | "quiz_completed"
  | "bookmark_added"
  | "ai_question_asked";
export const analytics = {
  track: (_event: Event, _properties?: Record<string, string | number>) =>
    undefined,
};
