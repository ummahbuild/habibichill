import { describe, expect, it } from "vitest";
import { blogPosts, getPostBySlug } from "@/data/blogPosts";
import { renderArticleContent } from "@/lib/article-content";
import { angerResources, getArticleSeo, getPageTags, SITE_URL } from "@/lib/public-seo";

describe("public article pages", () => {
  it("gives every article its own clean canonical and social URL", () => {
    const paths = blogPosts.map((post) => {
      const seo = getArticleSeo(post);
      const socialUrl = getPageTags(seo).find(([key]) => key === "og:url")?.[1];
      expect(socialUrl).toBe(SITE_URL + seo.path);
      expect(seo.jsonLd).toMatchObject({ mainEntityOfPage: socialUrl, headline: post.title });
      return seo.path;
    });
    expect(new Set(paths).size).toBe(paths.length);
    for (const { path } of angerResources) expect(getPostBySlug(path.slice("/blogs/".length))).toBeDefined();
  });

  it("renders a citeable Arabic passage, usable source links and semantic lists", () => {
    const html = renderArticleContent([
      "## What to say",
      "Arabic: أَعُوذُ بِاللَّهِ",
      "See [Sahih al-Bukhari 6115](https://sunnah.com/bukhari:6115).",
      "1. Pause",
      "2. Reflect",
    ]);
    expect(html).toContain('<h2 id="what-to-say">');
    expect(html).toContain('<span lang="ar" dir="rtl">أَعُوذُ بِاللَّهِ</span>');
    expect(html).toContain('<a href="https://sunnah.com/bukhari:6115">');
    expect(html).toMatch(/<ol>\s*<li>Pause<\/li>\s*<li>Reflect<\/li>\s*<\/ol>/);
  });

  it("escapes raw markup and treats unsupported links as text", () => {
    const html = renderArticleContent(['[Click](javascript:alert(1)) <img src=x>']);
    expect(html).toContain("&lt;img src=x&gt;");
    expect(html).not.toContain("<a ");
  });
});
