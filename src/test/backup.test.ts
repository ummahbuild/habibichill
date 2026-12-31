import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyBackup, createBackup, csvCell, parseBackup, readValidated, resetHabibiChill } from "@/lib/backup";
const envelope = { app: "HabibiChill", version: "2", exportDate: "2026-12-31T12:00:00Z" };
beforeEach(() => localStorage.clear());
describe("local backups", () => {
  it("round trips progress, notes and challenge claims while preserving unrelated storage", () => {
    localStorage.setItem("hc-lesson-notes", JSON.stringify({1:"private"}));
    localStorage.setItem("hc-challenge-claimed", '["2026-12-28"]');
    localStorage.setItem("hc-sabr-points", "42");
    localStorage.setItem("other-app", "preserve");
    const backup = createBackup();
    localStorage.setItem("hc-sabr-points","99");
    applyBackup(parseBackup(backup).updates);
    expect(localStorage.getItem("hc-sabr-points")).toBe("42");
    expect(localStorage.getItem("hc-lesson-notes")).toBe('{"1":"private"}');
    expect(localStorage.getItem("hc-challenge-claimed")).toBe('["2026-12-28"]');
    resetHabibiChill();
    expect(localStorage.getItem("other-app")).toBe("preserve");
    expect(localStorage.getItem("hc-sabr-points")).toBeNull();
  });
  it("rejects invalid shape and malicious links before changing any record", () => {
    localStorage.setItem("hc-sabr-points","9");
    expect(() => parseBackup({...envelope, sabrPoints:10, moodLog:[{mood:20}]})).toThrow();
    expect(() => parseBackup({...envelope, bookmarks:[{id:"1", savedAt:envelope.exportDate,type:"ayah",contentId:"1",title:"x",english:"x",source:"x",link:"javascript:alert(1)"}]})).toThrow();
    expect(localStorage.getItem("hc-sabr-points")).toBe("9");
  });
  it("legacy backup preserves fields that were not included", () => {
    localStorage.setItem("hc-lesson-notes", '{"2":"old"}');
    applyBackup(parseBackup({...envelope, version:"1.2", sabrPoints:5}).updates);
    expect(localStorage.getItem("hc-lesson-notes")).toBe('{"2":"old"}');
  });
  it("rolls back successful earlier writes upon quota failure", () => {
    localStorage.setItem("hc-sabr-points","9");
    const original = Storage.prototype.setItem;
    const spy = vi.spyOn(Storage.prototype,"setItem").mockImplementation(function(this:Storage,key,value) {
      if (key === "hc-streak") throw new Error("quota");
      original.call(this,key,value);
    });
    try {
      expect(() => applyBackup(new Map([["hc-sabr-points","20"],["hc-streak","2"]]))).toThrow(/retained/);
      expect(localStorage.getItem("hc-sabr-points")).toBe("9");
    } finally { spy.mockRestore(); }
  });
  it("guards invalid JSON, valid JSON of the wrong shape and invalid counters", () => {
    localStorage.setItem("hc-mood-log","{}");
    localStorage.setItem("hc-sabr-points","NaN");
    expect(readValidated("hc-mood-log",[])).toEqual([]);
    expect(readValidated("hc-sabr-points",0)).toBe(0);
  });
  it("escapes formula-like content, delimiters and quotes", () => {
    expect(csvCell(' =SUM(1,2)')).toBe('"\' =SUM(1,2)"');
    expect(csvCell('a,"b"')).toBe('"a,""b"""');
    expect(csvCell('\ttext')).toBe('"\'\ttext"');
    expect(csvCell(5)).toBe('"5"');
  });
});
