import assert from "node:assert/strict";

const canonicalOrigin = "https://www.habibichill.com";
const origin = new URL(process.argv[2] ?? canonicalOrigin).origin;

const request = (path, redirect = "follow") =>
  fetch(new URL(path, origin), { redirect, signal: AbortSignal.timeout(15_000) });

async function read(path) {
  const response = await request(path);
  assert.equal(response.status, 200, path);
  return response.text();
}

const sitemap = await read("/sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
const paths = urls.map((url) => url.pathname);
assert.ok(urls.every((url) => url.origin === canonicalOrigin && !url.search && !url.hash), "Use clean canonical sitemap URLs");
assert.equal(new Set(paths).size, paths.length, "Sitemap lists each URL once");

const articles = paths.filter((path) => path.startsWith("/blogs/"));
assert.ok(articles.includes("/blogs/muslim-anger-journal-template"), "Journal template is in the sitemap");
assert.ok(paths.includes("/") && paths.includes("/blogs") && paths.includes("/guides"), "Include all public entry pages");

const seenTitles = new Set();
const pages = ["/", "/guides", "/blogs", ...articles];
for (let start = 0; start < pages.length; start += 8) {
  await Promise.all(pages.slice(start, start + 8).map(async (path) => {
    const html = await read(path);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title && !seenTitles.has(title), "Missing or duplicate title for " + path);
    seenTitles.add(title);
    assert.ok(html.includes(`rel="canonical" href="${canonicalOrigin}${path}"`), "Incorrect canonical for " + path);
    assert.match(html, /<h1[ >]/, path + " must render a heading without JavaScript");
    if (path.startsWith("/blogs/")) {
      const schemaScript = html.match(/<script id="page-json-ld-0" type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
      assert.ok(schemaScript, "Missing article schema for " + path);
      const schema = JSON.parse(schemaScript);
      assert.equal(schema["@type"], "BlogPosting", path);
      assert.equal(schema.mainEntityOfPage, canonicalOrigin + path);
      assert.match(html, /<article>/, path + " must render readable article content");
    }
  }));
}

const robots = await read("/robots.txt");
assert.match(robots, /^User-agent: OAI-SearchBot\r?\nAllow: \/$/m);
assert.ok(robots.includes("Sitemap: " + canonicalOrigin + "/sitemap.xml"));
const feed = await read("/feed.xml");
assert.match(feed, /<feed xmlns="http:\/\/www.w3.org\/2005\/Atom"/);
const feedEntries = [...feed.matchAll(/<entry>\s*<id>([^<]+)<\/id>/g)].map(([, url]) => new URL(url));
assert.ok(feedEntries.length > 0 && feedEntries.every((url) => url.origin === canonicalOrigin && articles.includes(url.pathname)));
assert.equal(new Set(feedEntries.map((url) => url.href)).size, feedEntries.length, "Feed entry links are unique");

for (const [from, to] of [
  ["/blog", "/blogs"],
  ["/blogs/quran-player-feature-guide", "/blogs/quran-listening-reading-feature-guide"],
]) {
  const response = await request(from, "manual");
  assert.ok([301, 308].includes(response.status), "Expected a permanent redirect from " + from);
  assert.equal(new URL(response.headers.get("location"), origin).pathname, to);
}

const missingPage = await request("/blogs/this-article-does-not-exist", "manual");
assert.equal(missingPage.status, 404, "An unknown article should return HTTP 404");
console.log(`Verified ${pages.length} public pages, ${feedEntries.length} Atom entries, crawler rules, redirects and 404 behavior on ${origin}.`);
