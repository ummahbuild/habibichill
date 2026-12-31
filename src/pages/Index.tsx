import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { homeSeo } from "@/lib/public-seo";
import { usePageSeo } from "@/hooks/use-page-seo";
import { useApp } from "@/context/AppContext";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
const LandingPage = lazyWithRetry(() => import("@/pages/LandingPage"));
const OnboardingFlow = lazyWithRetry(() => import("@/pages/OnboardingFlow"));
const Dashboard = lazyWithRetry(() => import("@/pages/Dashboard"));

const Index = () => {
  const { appState, setAppState } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const openApp = searchParams.get("open") === "app";
  usePageSeo(homeSeo);

  useEffect(() => {
    if (!openApp) return;
    if (appState === "landing") setAppState("onboarding");
    const next = new URLSearchParams(searchParams);
    next.delete("open");
    setSearchParams(next, { replace: true });
  }, [appState, openApp, searchParams, setAppState, setSearchParams]);

  if (appState === "landing") return <LandingPage />;
  if (appState === "onboarding") return <OnboardingFlow />;
  return <Dashboard />;
};

export default Index;
