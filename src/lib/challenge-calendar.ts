import type { ActivityEntry, PrayerEntry } from "@/context/AppContext";
import { localDateStr } from "@/lib/utils";

/** Calendar-day arithmetic, independent of 23/25-hour DST days. */
export function getChallengeWeek(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  const next = new Date(start);
  next.setDate(next.getDate() + 7);
  // A UTC calendar ordinal is used only for stable challenge selection.
  const ordinal = Math.floor(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()) / 86400000);
  return { key: localDateStr(start), start, next, index: Math.floor((ordinal - 4) / 7) };
}

export function migrateChallengeClaims(value: unknown, now = new Date()): string[] {
  if (!Array.isArray(value)) return [];
  const week = getChallengeWeek(now);
  const dates = new Set(value.filter((v): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)));
  // Old claims lacked a year. Preserve a possible current-week claim once;
  // never carry ambiguous bare week numbers into future weeks.
  for (let offset = 0; offset < 7; offset++) {
    const day = new Date(week.start);
    day.setDate(day.getDate() + offset);
    const jan = new Date(day.getFullYear(), 0, 1);
    const legacyIndex = Math.floor((day.getTime() - jan.getTime()) / (7 * 86400000));
    if (value.includes(String(legacyIndex))) dates.add(week.key);
  }
  return [...dates];
}

export function isVerifiedToolActivity(entry: ActivityEntry) {
  // Old releases logged these exact events upon opening a modal. Retain
  // historical entries in the timeline, but do not score them as practice.
  return !["Opened Dhikr Counter", "Opened Wudu Guide", "Started Silence Timer", "Started Breathing Exercise"].includes(entry.details || "");
}

export function bestDistinctToolDay(activities: ActivityEntry[]): number {
  const days = new Map<string, Set<string>>();
  const toolTypes = new Set(["breathing", "silence", "wudu", "dhikr", "reading", "quran_listen", "learning", "nafl"]);
  for (const entry of activities) {
    if (!toolTypes.has(entry.type) || !isVerifiedToolActivity(entry)) continue;
    const day = localDateStr(new Date(entry.date));
    const types = days.get(day) ?? new Set<string>();
    types.add(entry.type === "reading" || entry.type === "quran_listen" ? "quran" : entry.type);
    days.set(day, types);
  }
  return Math.max(0, ...[...days.values()].map(types => types.size));
}

export function distinctCompletedPrayers(prayers: PrayerEntry[]) {
  const days = new Map<string, Set<string>>();
  for (const prayer of prayers) {
    if (!prayer.completed) continue;
    const day = localDateStr(new Date(prayer.date));
    const names = days.get(day) ?? new Set<string>();
    names.add(prayer.prayer);
    days.set(day, names);
  }
  return {
    bestDay: Math.max(0, ...[...days.values()].map(names => names.size)),
    total: [...days.values()].reduce((sum, names) => sum + names.size, 0),
  };
}
