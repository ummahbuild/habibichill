import { describe, expect, it } from "vitest";
import { bestDistinctToolDay, distinctCompletedPrayers, getChallengeWeek, migrateChallengeClaims } from "@/lib/challenge-calendar";
import type { ActivityEntry, PrayerEntry } from "@/context/AppContext";
import { localDateStr } from "@/lib/utils";

const activity = (day: number, type: ActivityEntry["type"]): ActivityEntry => ({
  id: `${day}-${type}`, type, date: new Date(2026, 11, day, 23, 30).toISOString(),
});

describe("weekly challenge calendar", () => {
  it("uses the same Monday across the December/January boundary", () => {
    const monday = getChallengeWeek(new Date(2026, 11, 28, 2));
    const friday = getChallengeWeek(new Date(2027, 0, 1, 23));
    const sunday = getChallengeWeek(new Date(2027, 0, 3, 23));
    const next = getChallengeWeek(new Date(2027, 0, 4, 0));
    expect(monday.key).toBe("2026-12-28");
    expect(friday.key).toBe(monday.key);
    expect(friday.index).toBe(monday.index);
    expect(sunday.key).toBe(monday.key);
    expect(next.key).toBe("2027-01-04");
    expect(next.index).toBe(monday.index + 1);
    expect(monday.next.getTime()).toBe(next.start.getTime());
  });

  it("migrates ambiguous legacy claims once and does not repeat in following years", () => {
    const now = new Date(2026, 0, 5, 12);
    const migrated = migrateChallengeClaims(["0", "2025-12-29"], now);
    expect(migrated).toContain("2026-01-05");
    expect(migrated).not.toContain("0");
    expect(migrateChallengeClaims(migrated, new Date(2027, 0, 4))).not.toContain("2027-01-04");
    expect(migrateChallengeClaims({ bad: true }, now)).toEqual([]);
  });

  it("keeps a qualifying tool day and ignores mood and prayer logs", () => {
    expect(bestDistinctToolDay([
      activity(28, "breathing"), activity(28, "dhikr"), activity(28, "wudu"),
      activity(29, "breathing"), activity(29, "mood_checkin"), activity(29, "prayer"),
    ])).toBe(3);
    expect(bestDistinctToolDay([activity(28, "reading"), activity(28, "quran_listen")])).toBe(1);
  });

  it("counts unique completed prayers per local day rather than duplicate logs", () => {
    const prayer = (day: number, name: PrayerEntry["prayer"], completed = true): PrayerEntry => ({
      id: `${day}-${name}`, date: new Date(2026, 11, day, 23, 30).toISOString(), prayer: name, completed,
    });
    expect(distinctCompletedPrayers([
      prayer(28, "Fajr"), prayer(28, "Fajr"), prayer(28, "Isha"), prayer(29, "Fajr"),
      prayer(29, "Dhuhr", false),
    ])).toEqual({ bestDay: 2, total: 3 });
    expect(localDateStr(new Date(prayer(28, "Isha").date))).toBe("2026-12-28");
  });
});
