import { pathways, popularIds, timeAgo } from "./index";
import { knapps } from "@/data/mock";

test("timeAgo formats minutes, hours and days", () => {
  const now = Date.parse("2026-12-09T12:00:00Z");
  expect(timeAgo("2026-12-09T11:30:00Z", now)).toBe("30m ago");
  expect(timeAgo("2026-12-09T09:00:00Z", now)).toBe("3h ago");
  expect(timeAgo("2026-12-07T12:00:00Z", now)).toBe("2d ago");
});

test("pathway and popular ids all point at real Knapps", () => {
  const ids = new Set(knapps.map((k) => k.id));
  for (const id of [...popularIds, ...pathways.flatMap((p) => p.ids)]) expect(ids.has(id)).toBe(true);
});
