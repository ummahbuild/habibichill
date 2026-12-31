import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import Dashboard from "@/pages/Dashboard";
vi.mock("@/context/AppContext", () => ({ useApp: () => ({ logActivity: vi.fn() }) }));
vi.mock("@/components/tabs/HomeTab", () => ({ default: () => <div>Home content</div> }));
vi.mock("@/components/tabs/QuranSunnahTab", () => ({ default: () => <div>Quran content</div> }));
vi.mock("@/components/tabs/LearnTab", () => ({ default: () => <div>Learn content</div> }));
vi.mock("@/components/tabs/MeTab", () => ({ default: () => <div>Me content</div> }));
vi.mock("@/components/PwaInstallPrompt", () => ({ default: () => null }));

afterEach(cleanup);
describe("dashboard navigation", () => {
  it("has linked panels and a separate emergency button", () => {
    render(<Dashboard />);
    const tablist = screen.getByRole("tablist");
    expect(within(tablist).getAllByRole("tab")).toHaveLength(4);
    expect(within(tablist).queryByRole("button", { name: /start emergency/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /start emergency/i })).toBeInTheDocument();
    for (const tab of within(tablist).getAllByRole("tab")) {
      expect(document.getElementById(tab.getAttribute("aria-controls")!)).toHaveAttribute("aria-labelledby", tab.id);
    }
  });

  it("handles arrow keys without intercepting browser shortcuts", async () => {
    render(<Dashboard />);
    const home = screen.getByRole("tab", { name: "Home" });
    home.focus();
    fireEvent.keyDown(home, { key: "ArrowRight" });
    const quran = screen.getByRole("tab", { name: "Quran" });
    expect(quran).toHaveFocus();
    expect(quran).toHaveAttribute("aria-selected", "true");
    expect(home).toHaveAttribute("tabindex", "-1");
    expect(await screen.findByText("Quran content")).toBeInTheDocument();
    expect(fireEvent.keyDown(quran, { key: "f", ctrlKey: true })).toBe(true);
    expect(fireEvent.keyDown(quran, { key: "ArrowLeft", metaKey: true })).toBe(true);
    expect(quran).toHaveAttribute("aria-selected", "true");
  });
});
