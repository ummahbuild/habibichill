import type { BlogPost } from "../src/data/blogPosts";
import { escapeHtml } from "../src/lib/article-content";
import { ARTICLE_FEED_PATH, blogSeo, SITE_URL } from "../src/lib/public-seo";

const absolute = (path: string) => escapeHtml(SITE_URL + path);
const timestamp = (date: string) => new Date(date + "T00:00:00Z").toISOString();
const lastUpdated = (post: BlogPost) => post.updated ?? post.date;

export const renderArticleFeed = (posts: BlogPost[]) => {
  const recent = [...posts]
    .sort((a, b) => lastUpdated(b).localeCompare(lastUpdated(a)) || a.slug.localeCompare(b.slug))
    .slice(0, 15);
  if (!recent.length) throw new Error("The HabibiChill article feed requires at least one post");

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <id>${absolute(ARTICLE_FEED_PATH)}</id>
  <title>HabibiChill Articles</title>
  <subtitle>${escapeHtml(blogSeo.description)}</subtitle>
  <link rel="self" href="${absolute(ARTICLE_FEED_PATH)}" />
  <link rel="alternate" href="${absolute(blogSeo.path)}" />
  <updated>${timestamp(lastUpdated(recent[0]))}</updated>
${recent.map((post) => {
  const url = absolute("/blogs/" + post.slug);
  return `  <entry>
    <id>${url}</id>
    <title>${escapeHtml(post.title)}</title>
    <link rel="alternate" href="${url}" />
    <published>${timestamp(post.date)}</published>
    <updated>${timestamp(lastUpdated(post))}</updated>
    <author><name>${escapeHtml(post.author)}</name></author>
    <summary>${escapeHtml(post.excerpt)}</summary>
  </entry>`;
}).join("\n")}
</feed>
`;
};
