import { z } from "zod";
import { appStorage } from "./storage";

const date = z.string().refine(v => Number.isFinite(Date.parse(v)), "Invalid date");
const count = z.number().int().nonnegative().safe();
const text = z.string();
const strings = z.array(text);
const record = z.object({ id: text, date });
const prayer = z.enum(["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"]);
const fields = {
  angerLog: ["hc-anger-log", z.array(record.extend({ trigger: text, intensity: z.number().int().min(1).max(5), controlled: z.boolean(), situation: text, reflection: text.optional(), tacticsUsed: strings.optional(), durationSeconds: count.optional() }))],
  moodLog: ["hc-mood-log", z.array(record.extend({ mood: z.number().int().min(1).max(5), note: text.optional(), timeOfDay: text.optional() }))],
  activityLog: ["hc-activity-log", z.array(record.extend({ type: z.enum(["breathing","silence","wudu","dhikr","reading","learning","mood_checkin","prayer","quran_listen","nafl"]), details: text.optional(), durationSeconds: count.optional(), journalNote: text.optional() }))],
  prayerLog: ["hc-prayer-log", z.array(record.extend({ prayer, completed: z.boolean(), journalNote: text.optional(), toolsUsed: strings.optional() }))],
  bookmarks: ["hc-bookmarks", z.array(z.object({ id: text, savedAt: date, type: z.enum(["ayah","hadith","dua"]), contentId: text, title: text, arabic: text.optional(), english: text, source: text, link: z.string().refine(v => /^https?:\/\//i.test(v)).optional() }))],
  settings: ["hc-settings", z.object({ fontSize: z.enum(["small","medium","large"]), reducedMotion: z.boolean(), highContrast: z.boolean(), darkMode: z.boolean() }).partial()],
  prayerSettings: ["hc-prayer-settings", z.object({ latitude: z.number().min(-90).max(90).nullable(), longitude: z.number().min(-180).max(180).nullable(), city: text, country: text, method: count, autoDetect: z.boolean(), offsets: z.record(prayer, z.number().int().min(-60).max(60)).optional() }).partial()],
  onboarding: ["hc-onboarding", z.object({ topTrigger: text, reciter: text, notifications: z.boolean(), isMuslim: z.boolean() })],
  sabrPoints: ["hc-sabr-points", count],
  streak: ["hc-streak", count],
  streakDay: ["hc-streak-day", date],
  onboardedAt: ["hc-onboarded-at", date],
  completedLessons: ["hc-completed-lessons", z.array(count)],
  dhikrCounts: ["hc-dhikr-counts", z.tuple([count, count, count])],
  lessonBookmarks: ["hc-lesson-bookmarks", strings],
  lessonNotes: ["hc-lesson-notes", z.record(text)],
  lessonRatings: ["hc-lesson-ratings", z.record(z.number().min(0).max(5))],
  flashcardMastered: ["hc-flashcard-mastered", strings],
  learnDailyGoal: ["hc-learn-daily-goal", count],
  learnReadingTime: ["hc-learn-reading-time", count],
  learnTodayMinutes: ["hc-learn-today-minutes", z.object({date: text, minutes: count})],
  learnStreak: ["hc-learn-streak", z.object({count, lastDate: text})],
  challengeClaimed: ["hc-challenge-claimed", z.array(z.union([text,count]))],
  reciter: ["hc-reciter", text],
  lastPlayedSurah: ["hc-last-played-surah", text],
} as const;
type Field = keyof typeof fields;
const entries = Object.entries(fields) as [Field, (typeof fields)[Field]][];
const rawKeys = new Set<Field>(["streakDay","onboardedAt","reciter","lastPlayedSurah"]);
export function readValidated<T>(key: string, fallback: T): T {
  const field = entries.find(([, [storageKey]]) => storageKey === key);
  try {
    const raw = appStorage.getItem(key);
    if (raw === null) return fallback;
    const value = field && rawKeys.has(field[0]) ? raw : JSON.parse(raw);
    if (!field) return value as T;
    const parsed = field[1][1].safeParse(value);
    return parsed.success ? parsed.data as T : fallback;
  } catch { return fallback; }
}
export function createBackup() {
  const data: Record<string, unknown> = { app: "HabibiChill", version: "2", exportDate: new Date().toISOString() };
  for (const [name, [key, schema]] of entries) {
    const raw = appStorage.getItem(key);
    if (raw === null) continue;
    const parsed = schema.safeParse(rawKeys.has(name) ? raw : JSON.parse(raw));
    if (!parsed.success) throw new Error("Some saved data is invalid; no incomplete backup was generated.");
    data[name] = parsed.data;
  }
  return data;
}
export function parseBackup(input: unknown) {
  const base = z.object({ app: z.literal("HabibiChill"), version: z.enum(["1.1","1.2","2"]), exportDate: date }).passthrough().parse(input);
  const updates = new Map<string, string | null>();
  for (const [name, [key, schema]] of entries) {
    if (Object.prototype.hasOwnProperty.call(base, name)) {
      const value = schema.parse(base[name]);
      updates.set(key, rawKeys.has(name) ? String(value) : JSON.stringify(value));
    } else if (base.version === "2") updates.set(key, null);
  }
  if (!entries.some(([name]) => Object.prototype.hasOwnProperty.call(base, name))) throw new Error("Empty backup.");
  return { exportDate: base.exportDate, legacy: base.version !== "2", updates };
}
// Validate all fields before writing. Restore previous values if quota or
// permission fails. Storage itself is not transactional; report rollback failure.
export function applyBackup(updates: Map<string, string | null>, storage: Storage = localStorage) {
  const previous = new Map<string, string | null>();
  for (const key of updates.keys()) previous.set(key, storage.getItem(key));
  const changed: string[] = [];
  try {
    for (const [key,value] of updates) {
      if (value === null) storage.removeItem(key); else storage.setItem(key,value);
      changed.push(key);
    }
  } catch {
    try {
      for (const key of changed.reverse()) {
        const value = previous.get(key);
        if (value == null) storage.removeItem(key); else storage.setItem(key,value);
      }
    } catch { throw new Error("Restore failed and rollback could not finish. Keep your original backup."); }
    throw new Error("Restore failed. Your previous data was retained.");
  }
}
export function resetHabibiChill(storage: Storage = localStorage) {
  const keys = Array.from({length: storage.length}, (_, i) => storage.key(i)).filter((key): key is string => !!key && key.startsWith("hc-"));
  applyBackup(new Map(keys.map(key => [key, null])), storage);
}
export function csvCell(value: string | number) {
  const str = String(value);
  const safe = /^[\s\uFEFF]*[=+\-@]/u.test(str) || /^[\t\r\n]/.test(str) ? "'" + str : str;
  return '"' + safe.replace(/"/g, '""') + '"';
}
