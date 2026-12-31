import { afterEach, beforeEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppProvider, useApp } from "@/context/AppContext";
import OnboardingFlow from "@/pages/OnboardingFlow";
function State() { const { appState, onboardingData } = useApp(); return <output>{appState}:{onboardingData.topTrigger}:{String(onboardingData.isMuslim)}:{String(onboardingData.notifications)}</output>; }
beforeEach(() => localStorage.clear());
afterEach(cleanup);
it("two-step setup saves experience and trigger, without granting reminders", () => {
  render(<AppProvider><OnboardingFlow/><State/></AppProvider>);
  fireEvent.click(screen.getByRole("radio", {name:/plain english/i}));
  fireEvent.click(screen.getByRole("button", {name:"Continue"}));
  expect(screen.getByText("Step 2 of 2")).toHaveTextContent("Step 2 of 2");
  fireEvent.click(screen.getByRole("button", {name:"Workplace Stress"}));
  fireEvent.click(screen.getByRole("button", {name:"Enter HabibiChill"}));
  expect(screen.getByText("app:Workplace Stress:false:false")).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem("hc-onboarding")!).topTrigger).toBe("Workplace Stress");
});
it("skipping enters the app without requiring a trigger", () => {
  render(<AppProvider><OnboardingFlow/><State/></AppProvider>);
  fireEvent.click(screen.getByRole("button", {name:"Skip setup"}));
  expect(screen.getByText("app::true:false")).toBeInTheDocument();
});
