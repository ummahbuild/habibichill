import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import SilenceTimer from "@/components/SilenceTimer";
import { AppProvider } from "@/context/AppContext";
afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); });
it("does not record opening or an unfinished timer", () => {
  vi.useFakeTimers();
  render(<AppProvider><SilenceTimer onClose={() => {}}/></AppProvider>);
  expect(localStorage.getItem("hc-activity-log")).toBeNull();
  fireEvent.click(screen.getByRole("button", {name:/1 min/i}));
  act(() => { vi.advanceTimersByTime(2000); });
  expect(localStorage.getItem("hc-activity-log")).toBeNull();
});
it("records a finished timer exactly once despite delayed ticks", () => {
  vi.useFakeTimers();
  render(<AppProvider><SilenceTimer onClose={() => {}}/></AppProvider>);
  fireEvent.click(screen.getByRole("button", {name:/1 min/i}));
  act(() => { vi.setSystemTime(Date.now()+61000); vi.advanceTimersByTime(250); });
  const log = JSON.parse(localStorage.getItem("hc-activity-log") || "[]");
  expect(log).toHaveLength(1);
  expect(log[0]).toMatchObject({type:"silence", durationSeconds:60});
  act(() => { vi.advanceTimersByTime(2000); });
  expect(JSON.parse(localStorage.getItem("hc-activity-log")!)).toHaveLength(1);
});
