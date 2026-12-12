import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getPostBySlug, getRelatedPosts } from "@/data/blogPosts";
import logo from "@/assets/habibichill-logo.png";
import SiteFooter from "@/components/SiteFooter";
import ShareButtons from "@/components/ShareButtons";
import ReadingProgressBar from "@/components/ReadingProgressBar";
import { usePageSeo } from "@/hooks/use-page-seo";
import { getArticleSeo, angerResources } from "@/lib/public-seo";
import { renderArticleContent } from "@/lib/article-content";
import BlogTableOfContents from "@/components/BlogTableOfContents";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = getPostBySlug(slug || "");
  const related = getRelatedPosts(slug || "", 3);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  usePageSeo(post ? getArticleSeo(post) : {
    title: "Article Not Found | HabibiChill",
    description: "Explore the HabibiChill article library.",
    path: "/blogs/" + (slug ?? ""),
    noindex: true,
  });

  if (!post) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-center">
        <p className="mb-4 text-6xl">📝</p>
        <h1 className="mb-2 font-heading text-2xl font-bold text-foreground">Post Not Found</h1>
        <p className="mb-6 text-muted-foreground">This article doesn't exist.</p>
        <Link to="/blogs" className="rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground">
          View All Posts
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <ReadingProgressBar />

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 pt-16 pb-0">
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
          <ol className="flex items-center gap-1" itemScope itemType="https://schema.org/BreadcrumbList">
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <Link to="/" itemProp="item" className="hover:text-foreground"><span itemProp="name">Home</span></Link>
              <meta itemProp="position" content="1" />
            </li>
            <li className="mx-1">/</li>
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <Link to="/blogs" itemProp="item" className="hover:text-foreground"><span itemProp="name">Blog</span></Link>
              <meta itemProp="position" content="2" />
            </li>
            <li className="mx-1">/</li>
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <span itemProp="name" className="text-foreground truncate max-w-[200px] inline-block align-bottom">{post.title}</span>
              <meta itemProp="position" content="3" />
            </li>
          </ol>
        </nav>
      </div>

      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="container mx-auto flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="HabibiChill" className="h-8 w-8 rounded-full object-cover" width={32} height={32} />
            <span className="font-heading text-lg font-bold text-foreground">HabibiChill</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/blogs" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              ← All Posts
            </Link>
            <Link to="/?open=app" className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-all hover:scale-105">
              Launch App
            </Link>
          </div>
        </div>
      </nav>

      {/* Article */}
      <article className="container mx-auto max-w-3xl px-4 py-12">
        <motion.header
          className="mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="text-4xl">{post.emoji}</span>
            <Link
              to={`/blogs?category=${encodeURIComponent(post.category)}`}
              className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary hover:bg-primary/20 transition-colors"
            >
              {post.category}
            </Link>
          </div>
          <h1 className="mb-4 font-heading text-3xl font-extrabold leading-tight text-foreground md:text-4xl">
            {post.title}
          </h1>
          <p className="mb-4 text-lg text-muted-foreground">{post.excerpt}</p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span>By {post.author}</span>
            <span>·</span>
            <time dateTime={post.date}>{new Date(post.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time>
            <span>·</span>
            <span>{post.readTime} read</span>
            {post.updated && <span>Updated <time dateTime={post.updated}>{new Date(post.updated).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</time></span>}
          </div>

          {/* Share Buttons */}
          <div className="mt-4">
            <ShareButtons
              url={`/blogs/${post.slug}`}
              title={post.title}
              text={`${post.title} — ${post.excerpt}`}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                to={`/blogs?tag=${encodeURIComponent(tag)}`}
                className="rounded-full border border-border px-3 py-0.5 text-[11px] text-muted-foreground hover:bg-primary/10 hover:text-primary hover:border-primary/30 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </motion.header>

        <BlogTableOfContents content={post.content} />

        <div className="prose max-w-none dark:prose-invert prose-a:text-primary prose-headings:scroll-mt-24" dangerouslySetInnerHTML={{ __html: renderArticleContent(post.content) }} />

        <nav aria-label="Islamic anger management resources" className="mt-8">
          <h2 className="mb-3 font-heading text-lg font-semibold">More on Islamic anger management</h2>
          <ul className="space-y-2 text-sm text-primary">
            {angerResources.filter(({ path }) => path !== "/blogs/" + post.slug).map(({ path, name }) => (
              <li key={path}><Link to={path} className="underline">{name}</Link></li>
            ))}
          </ul>
        </nav>

        {/* CTA + Share */}
        <div className="mt-12 rounded-2xl bg-gradient-calm border border-border p-8 text-center">
          <h3 className="mb-2 font-heading text-xl font-bold text-foreground">Ready to Start Your Sabr Journey?</h3>
          <p className="mb-4 text-muted-foreground">HabibiChill is free. Your journal is stored on your device.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/?open=app" className="inline-block rounded-2xl bg-primary px-8 py-3 font-heading font-semibold text-primary-foreground shadow-calm transition-all hover:scale-105">
              Launch HabibiChill
            </Link>
          </div>
          <div className="mt-5 flex justify-center">
            <ShareButtons
              url={`/blogs/${post.slug}`}
              title={post.title}
              text={`${post.title} — Read on HabibiChill`}
              compact
            />
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 font-heading text-2xl font-bold text-foreground">Related Articles</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to={`/blogs/${r.slug}`}
                  className="group rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-calm hover:border-primary/30"
                >
                  <span className="mb-2 block text-2xl">{r.emoji}</span>
                  <h3 className="mb-1 font-heading text-sm font-bold text-card-foreground group-hover:text-primary transition-colors line-clamp-2">
                    {r.title}
                  </h3>
                  <p className="text-[11px] text-muted-foreground">{r.readTime} read</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>

      <SiteFooter />

    </div>
  );
};

export default BlogPost;
