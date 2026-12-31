import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { blogPosts } from "@/data/blogPosts";
import logo from "@/assets/habibichill-logo.png";
import { usePageSeo } from "@/hooks/use-page-seo";
import { ARTICLE_FEED_PATH, blogHeading, blogSeo, angerResources } from "@/lib/public-seo";
import SiteFooter from "@/components/SiteFooter";

const allCategories = Array.from(new Set(blogPosts.map((p) => p.category)));
const tagCounts = new Map<string, number>();
for (const post of blogPosts) {
  for (const tag of new Set(post.tags)) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
}
const allTags = [...tagCounts.keys()].sort((a, b) => a.localeCompare(b));
const popularTags = [...allTags].sort((a, b) => (tagCounts.get(b) ?? 0) - (tagCounts.get(a) ?? 0)).slice(0, 6);

const BlogList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "";
  const activeTag = searchParams.get("tag") || "";
  const searchQuery = searchParams.get("q") || "";

  const filteredPosts = useMemo(() => {
    return blogPosts.filter((post) => {
      if (activeCategory && post.category !== activeCategory) return false;
      if (activeTag && !post.tags.includes(activeTag)) return false;
      if (searchQuery) {
        const q = searchQuery.trim().toLowerCase();
        return post.title.toLowerCase().includes(q) || post.excerpt.toLowerCase().includes(q) || post.tags.some(t => t.toLowerCase().includes(q));
      }
      return true;
    });
  }, [activeCategory, activeTag, searchQuery]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    // Reset to first page when filtering
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  usePageSeo(blogSeo);

  const hasFilters = activeCategory || activeTag || searchQuery;

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="HabibiChill" className="h-8 w-8 rounded-full object-cover" width={32} height={32} />
            <span className="font-heading text-lg font-bold text-foreground">HabibiChill</span>
          </Link>
          <Link to="/?open=app" className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-all hover:scale-105">
            Launch App
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <header className="bg-gradient-calm py-8 text-center sm:py-12">
        <div className="container mx-auto px-4">
          <motion.h1
            className="mb-3 font-heading text-3xl font-extrabold text-foreground sm:text-4xl md:text-5xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {blogHeading}
          </motion.h1>
          <motion.p
            className="mx-auto max-w-2xl text-base text-muted-foreground sm:text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {blogPosts.length} articles on Islamic anger management, Qur'anic wisdom, prophetic guidance, and practical guides.
          </motion.p>
          <a href={ARTICLE_FEED_PATH} className="mt-4 inline-block text-sm text-primary underline">Subscribe via Atom</a>
        </div>
      </header>

      {!hasFilters && (
        <nav aria-label="Start with the anger management guides" className="container mx-auto flex flex-wrap gap-4 px-4 pt-6 text-sm text-primary">
          {angerResources.map(({ path, name }) => <Link key={path} to={path} className="underline">{name}</Link>)}
        </nav>
      )}

      {/* Search and compact filters — full taxonomy stays available without 168 tab stops. */}
      <section aria-label="Article filters" className="container mx-auto space-y-3 px-4 py-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <label className="min-w-0 text-sm font-medium text-foreground">
            Search articles
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => updateParam("q", e.target.value)}
              placeholder="Search by topic or title"
              className="mt-1 min-h-11 w-full rounded-xl border border-border bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
          <div className="grid grid-cols-2 gap-3 sm:contents">
            <label className="min-w-0 text-sm font-medium text-foreground">
              Category
              <select value={activeCategory} onChange={(e) => updateParam("category", e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border bg-card px-2 text-sm">
                <option value="">All categories</option>
                {activeCategory && !allCategories.includes(activeCategory) && <option value={activeCategory}>{activeCategory}</option>}
                {allCategories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </label>
            <label className="min-w-0 text-sm font-medium text-foreground">
              Topic
              <select value={activeTag} onChange={(e) => updateParam("tag", e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border bg-card px-2 text-sm">
                <option value="">All topics</option>
                {activeTag && !allTags.includes(activeTag) && <option value={activeTag}>{activeTag}</option>}
                {allTags.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
              </select>
            </label>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Popular topics</span>
          {popularTags.map((tag) => (
            <button key={tag} type="button" aria-pressed={activeTag === tag}
              onClick={() => updateParam("tag", activeTag === tag ? "" : tag)}
              className={`min-h-10 rounded-full px-3 text-xs font-medium transition-colors ${activeTag === tag ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground hover:bg-muted"}`}>
              {tag}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground" role="status">{filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}</p>
          {hasFilters && <button type="button" onClick={clearFilters} className="min-h-10 text-sm text-primary underline">Clear all filters</button>}
        </div>
      </section>

      {/* Posts Grid */}
      <main className="container mx-auto px-4 pb-16">
        {filteredPosts.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-4xl mb-2">📝</p>
            <p className="text-muted-foreground">No articles match your filters.</p>
            <button onClick={clearFilters} className="mt-2 text-sm text-primary underline">Clear filters</button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPosts.map((post) => (
              <article key={post.slug}>
                <Link
                  to={`/blogs/${post.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-calm hover:border-primary/30"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <span className="text-3xl">{post.emoji}</span>
                    <span className="rounded-full bg-primary/10 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                      {post.category}
                    </span>
                    {Date.now() >= new Date(post.date).getTime() && Date.now() - new Date(post.date).getTime() < 14 * 86400000 && (
                      <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground">
                        New
                      </span>
                    )}
                  </div>
                  <h2 className="mb-2 font-heading text-lg font-bold text-card-foreground group-hover:text-primary transition-colors">
                    {post.title}
                  </h2>
                  <p className="mb-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {post.excerpt}
                  </p>
                  <div className="mb-3 flex flex-wrap gap-1">
                    {post.tags.map((tag) => (
                      <span key={tag} className="rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</span>
                    <span>{post.readTime} read</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>

      <SiteFooter />

    </div>
  );
};

export default BlogList;
