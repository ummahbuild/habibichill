import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import logo from "@/assets/habibichill-logo.png";
import { guides } from "@/data/guides";
import { guidesHeading, guidesSeo, angerResources } from "@/lib/public-seo";
import { usePageSeo } from "@/hooks/use-page-seo";
import SiteFooter from "@/components/SiteFooter";

const GuidesPage = () => {
  const [openGuide, setOpenGuide] = useState<string | null>(null);

  const { hash } = useLocation();

  useEffect(() => {
    const guide = guides.find(({ id }) => "#" + id === hash);
    if (!guide) return;
    setOpenGuide(guide.id);
    document.getElementById(guide.id)?.scrollIntoView({ block: "start" });
  }, [hash]);

  usePageSeo(guidesSeo);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <nav className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="HabibiChill" className="h-8 w-8 rounded-full object-cover" width={32} height={32} />
            <span className="font-heading text-lg font-bold text-foreground">HabibiChill</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/blogs" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Blog</Link>
            <Link to="/?open=app" className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-all hover:scale-105">
              Launch App
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="bg-gradient-calm py-12">
        <div className="container mx-auto px-4 text-center">
          <motion.h1
            className="mb-3 font-heading text-3xl font-bold text-foreground md:text-4xl"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {guidesHeading}
          </motion.h1>
          <p className="mx-auto max-w-lg text-muted-foreground">
            {guidesSeo.description}
          </p>
        </div>
      </section>

      {/* Guides Grid */}
      <main className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-3xl flex flex-col gap-4">
          {guides.map((guide, i) => {
            const isOpen = openGuide === guide.id;
            return (
              <motion.article
                key={guide.id}
                id={guide.id}
                className="scroll-mt-4 rounded-2xl border border-border bg-card overflow-hidden transition-shadow hover:shadow-calm"
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <button
                  onClick={() => setOpenGuide(isOpen ? null : guide.id)}
                  className="flex w-full items-center gap-4 p-5 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-3xl">{guide.emoji}</span>
                  <div className="flex-1">
                    <h2 className="font-heading text-lg font-semibold text-card-foreground">{guide.title}</h2>
                    <p className="text-sm text-muted-foreground">{guide.description}</p>
                  </div>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    className="text-muted-foreground"
                  >
                    ▼
                  </motion.span>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-border px-5 pb-5 pt-4">
                        <ol className="flex flex-col gap-4">
                          {guide.steps.map((step, si) => (
                            <li key={si} className="flex gap-3">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                                {si + 1}
                              </div>
                              <div>
                                <h3 className="mb-1 font-heading text-sm font-semibold text-card-foreground">{step.title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                                {step.tip && (
                                  <p className="mt-2 rounded-xl bg-primary/5 border border-primary/10 px-3 py-2 text-xs text-primary">
                                    💡 {step.tip}
                                  </p>
                                )}
                              </div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </div>

        <nav aria-label="Islamic anger management resources" className="mt-10 flex flex-wrap justify-center gap-4 text-sm text-primary">
          {angerResources.map(({ path, name }) => <Link key={path} to={path} className="underline">{name}</Link>)}
        </nav>

        {/* CTA */}
        <div className="mt-16 text-center">
          <h2 className="mb-4 font-heading text-2xl font-bold text-foreground">Ready to Get Started?</h2>
          <Link
            to="/?open=app"
            className="inline-block rounded-2xl bg-primary px-8 py-4 font-heading text-lg font-semibold text-primary-foreground shadow-calm transition-all hover:scale-105 active:scale-95"
          >
            Launch HabibiChill — Free
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};

export default GuidesPage;
