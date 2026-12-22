import { mobile } from "@/data/mobile-api";
import type { ReadingProgress } from "@/types";

let pending = Promise.resolve();

export function writeReadingProgress(token: string, progress: ReadingProgress) {
  const write = pending.then(() => mobile.saveReadingProgress(token, progress));
  pending = write.then(() => {}, () => {});
  return write;
}
