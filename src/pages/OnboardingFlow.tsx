import { useEffect, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { appStorage } from "@/lib/storage";
import logo from "@/assets/habibichill-logo.png";

const triggers = ["Marriage/Relationship", "Online Arguments", "Family Disputes", "Workplace Stress", "Traffic/Road Rage", "Parenting", "Other"];

export default function OnboardingFlow() {
  const { setAppState, onboardingData, setOnboardingData } = useApp();
  const [step, setStep] = useState(0);
  const [isMuslim, setIsMuslim] = useState(onboardingData.isMuslim);
  const [trigger, setTrigger] = useState(onboardingData.topTrigger);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, [step]);

  const finish = () => {
    setOnboardingData({ ...onboardingData, topTrigger: trigger, notifications: false, isMuslim });
    if (!appStorage.getItem("hc-onboarded-at")) appStorage.setItem("hc-onboarded-at", new Date().toISOString());
    setAppState("app");
  };
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-background px-4 py-6 sm:py-10">
      <div className="w-full max-w-md">
        <div className="mb-5 flex items-center justify-between text-sm text-muted-foreground">
          <button className="min-h-11 rounded-lg px-2 underline" onClick={() => step ? setStep(step - 1) : setAppState("landing")}>Back</button>
          <span role="status">Step {step + 1} of 2</span>
          <button className="min-h-11 rounded-lg px-2 underline" onClick={finish}>Skip setup</button>
        </div>
        <div className="mb-6 grid grid-cols-2 gap-2" aria-hidden="true">
          {[0,1].map(i => <div key={i} className={`h-1.5 rounded-full ${i <= step ? "bg-primary" : "bg-border"}`} />)}
        </div>
        {step === 0 ? (
          <section>
            <img src={logo} alt="" className="mx-auto mb-4 h-20 w-20 rounded-2xl object-cover shadow-calm" />
            <h1 ref={heading} tabIndex={-1} className="mb-2 text-center font-heading text-2xl font-bold">Welcome to HabibiChill</h1>
            <p className="mb-5 text-center text-sm text-muted-foreground">Find a moment of calm. Choose your preferred language style to get started.</p>
            <fieldset className="grid gap-3">
              <legend className="sr-only">Experience</legend>
              {[{value:true,title:"Muslim",description:"Islamic terms and guidance from Qur’an and Sunnah."},{value:false,title:"Plain English",description:"English labels, with the same Islamic source material and calming tools."}].map(mode => (
                <label key={mode.title} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 ${mode.value === isMuslim ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
                  <input type="radio" name="experience" checked={mode.value === isMuslim} onChange={() => setIsMuslim(mode.value)} className="h-5 w-5 shrink-0 accent-primary" />
                  <span><span className="block font-semibold">{mode.title}</span><span className="block text-sm text-muted-foreground">{mode.description}</span></span>
                </label>
              ))}
            </fieldset>
          </section>
        ) : (
          <section>
            <h1 ref={heading} tabIndex={-1} className="mb-2 font-heading text-2xl font-bold">What tends to trigger your anger?</h1>
            <p className="mb-4 text-sm text-muted-foreground">Optional. We'll offer a relevant calming guide when one is available.</p>
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className="sr-only">Main trigger</legend>
              {triggers.map(t => <button type="button" key={t} aria-pressed={trigger === t} onClick={() => setTrigger(trigger === t ? "" : t)} className={`min-h-12 break-words rounded-xl border px-2 py-2 text-sm font-medium ${trigger === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>{t}</button>)}
            </fieldset>
            <p className="mt-5 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">Your journal and progress stay in this browser. You can download a backup in Me → Settings. No account required.</p>
          </section>
        )}
        <button type="button" onClick={step === 0 ? () => { setOnboardingData({ ...onboardingData, isMuslim }); setStep(1); } : finish} className="mt-6 min-h-12 w-full rounded-xl bg-primary px-4 py-3 font-heading font-semibold text-primary-foreground shadow-calm">
          {step === 0 ? "Continue" : "Enter HabibiChill"}
        </button>
      </div>
    </main>
  );
}
