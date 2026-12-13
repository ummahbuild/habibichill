import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { Plugin } from "vite";
import { renderArticleFeed } from "./article-feed";
import { blogPosts, getRelatedPosts } from "../src/data/blogPosts";
import { getProductDetailPath, ummahProducts } from "../src/data/ummahProducts";
import { guides } from "../src/data/guides";
import { escapeHtml, renderArticleContent } from "../src/lib/article-content";
import {
  ARTICLE_FEED_PATH, SITE_URL, homeHeading, homeSeo, blogHeading, blogSeo, guidesHeading, guidesSeo,
  angerResources, getArticleSeo, getPageTags, type PageSeoOptions,
} from "../src/lib/public-seo";

type PublicLink = { path: string; name: string };
const link = ({ path, name }: PublicLink) => '<a href="' + escapeHtml(path) + '">' + escapeHtml(name) + '</a>';
const links = (items: PublicLink[]) => '<ul>' + items.map((item) => '<li>' + link(item) + '</li>').join("") + '</ul>';
const paragraph = (text: string) => '<p>' + escapeHtml(text) + '</p>';
const articleLink = ({ slug, title }: (typeof blogPosts)[number]) => ({ path: "/blogs/" + slug, name: title });

const siteNavigation = [
  { path: "/", name: "HabibiChill" },
  { path: "/blogs", name: "Articles" },
  { path: "/guides", name: "App guides" },
];

const layout = (body: string) => `
  <div class="mx-auto max-w-3xl px-4 py-8 text-foreground">
    <nav aria-label="Site navigation" class="mb-8 flex flex-wrap gap-4 text-primary underline">${siteNavigation.map(link).join("")}</nav>
    <main class="prose max-w-none dark:prose-invert prose-a:text-primary prose-headings:scroll-mt-24">${body}</main>
  </div>`;

const introduction = (title: string, description: string) => '<h1 class="mb-4 font-heading text-3xl font-bold">' +
  escapeHtml(title) + '</h1>' + paragraph(description);

const renderHead = (page: PageSeoOptions) => {
  const tags = getPageTags(page).map(([key, value, attr = "name"]) =>
    '<meta ' + attr + '="' + key + '" content="' + escapeHtml(value) + '">');
  const schema = page.jsonLd ? (Array.isArray(page.jsonLd) ? page.jsonLd : [page.jsonLd]) : [];
  return [
    '<title>' + escapeHtml(page.title) + '</title>',
    '<link rel="canonical" href="' + escapeHtml(SITE_URL + page.path) + '">',
    ...tags,
    ...schema.map((item, i) => '<script id="page-json-ld-' + i + '" type="application/ld+json">' +
      JSON.stringify(item).replace(/</g, "\\u003c") + '</script>'),
  ].join("\n");
};

export const publicPages = (): Plugin => ({
  name: "habibichill-public-pages",
  apply: "build",
  async writeBundle({ dir }) {
    const outputDir = resolve(dir ?? "dist");
    const template = await readFile(resolve(outputDir, "index.html"), "utf8");
    const headMarker = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
    const rootMarker = '<div id="root"></div>';
    if (!headMarker.test(template) || !template.includes(rootMarker)) {
      throw new Error("Public page template is missing its metadata or app root marker");
    }

    const render = (page: PageSeoOptions, body: string) => template
      .replace(headMarker, () => renderHead(page))
      .replace(rootMarker, () => '<div id="root">' + layout(body) + '</div>');

    const writePage = async (outputPath: string, html: string) => {
      const destination = resolve(outputDir, outputPath);
      await mkdir(dirname(destination), { recursive: true });
      await writeFile(destination, html);
    };

    const home = introduction(homeHeading, homeSeo.description) +
      '<noscript><p>Enable JavaScript to use the interactive app. The articles and guides are available below.</p></noscript>' +
      '<h2>Islamic anger management resources</h2>' + links(angerResources);
    const articles = introduction(blogHeading, blogSeo.description) +
      link({ path: ARTICLE_FEED_PATH, name: "Subscribe via Atom" }) + '<h2>Start here</h2>' + links(angerResources) + '<h2>All articles</h2>' + links(blogPosts.map(articleLink));
    const guideIndex = introduction(guidesHeading, guidesSeo.description) + guides.map((guide) =>
      '<section id="' + guide.id + '"><h2>' + escapeHtml(guide.title) + '</h2>' + paragraph(guide.description) +
      '<ol>' + guide.steps.map((step) => '<li><strong>' + escapeHtml(step.title) + '</strong>' +
        paragraph(step.description) + (step.tip ? paragraph(step.tip) : '') + '</li>').join("") + '</ol></section>').join("") +
      links(angerResources);

    const sitemap = [
      { path: "/" }, { path: "/blogs" }, { path: "/guides" },
      ...blogPosts.map((post) => ({ path: articleLink(post).path, updated: post.updated ?? post.date })),
      ...["/contribute", "/privacy", "/terms", "/legal", "/pitch", "/products"].map((path) => ({ path })),
      ...ummahProducts.map(({ slug }) => ({ path: getProductDetailPath(slug) })),
    ].map(({ path, ...page }) => '<url><loc>' + escapeHtml(SITE_URL + path) + '</loc>' +
      ("updated" in page ? '<lastmod>' + page.updated + '</lastmod>' : '') + '</url>').join("\n");

    const indexNowKey = process.env.INDEXNOW_KEY?.trim();
    if (indexNowKey && !/^[a-f0-9]{32}$/.test(indexNowKey)) {
      throw new Error("INDEXNOW_KEY must be a 32-character hexadecimal string");
    }

    await Promise.all([
      ...(indexNowKey ? [writePage(indexNowKey + ".txt", indexNowKey + "\n")] : []),
      writePage("index.html", render(homeSeo, home)),
      writePage("app-shell.html", template.replace(headMarker, "<title>HabibiChill</title>")),
      writePage("blogs.html", render(blogSeo, articles)),
      writePage("guides.html", render(guidesSeo, guideIndex)),
      writePage(ARTICLE_FEED_PATH.slice(1), renderArticleFeed(blogPosts)),
      writePage("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemap + '\n</urlset>\n'),
      ...blogPosts.map((post) => {
        const metadata = getArticleSeo(post);
        const body = '<article>' + introduction(post.title, post.excerpt) + '<p>By ' +
          escapeHtml(post.author) + ' · <time datetime="' + post.date + '">' + post.date + '</time></p>' +
          renderArticleContent(post.content) + '</article><h2>More on Islamic anger management</h2>' +
          links(angerResources.filter(({ path }) => path !== metadata.path)) + '<h2>Related articles</h2>' +
          links(getRelatedPosts(post.slug).map(articleLink));
        return writePage(metadata.path.slice(1) + ".html", render(metadata, body));
      }),
    ]);
  },
});
