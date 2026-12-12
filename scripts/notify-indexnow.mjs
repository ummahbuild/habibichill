const origin = "https://www.habibichill.com";
const endpoint = "https://api.indexnow.org/indexnow";
const dryRun = process.argv.includes("--dry-run");
const paths = [...new Set(process.argv.slice(2).filter((argument) => argument !== "--dry-run"))];

if (!paths.length || paths.length > 10000 || paths.some((path) => !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(path))) {
  throw new Error("Pass one or more exact public paths, for example npm run notify:indexnow -- /blogs/example");
}

const key = process.env.INDEXNOW_KEY?.trim() ?? "";
if (!/^[a-f0-9]{32}$/.test(key)) throw new Error("Set INDEXNOW_KEY to the 32-character hexadecimal verification key");
const keyLocation = origin + "/" + key + ".txt";

const get = async (url, label) => {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${label} returned HTTP ${response.status}`);
  return response.text();
};
const [deployedKey, sitemap] = await Promise.all([get(keyLocation, "Verification file"), get(origin + "/sitemap.xml", "Sitemap")]);
if (deployedKey.trim() !== key) throw new Error("The live verification key does not match this checkout");

const liveUrls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]));
const urlList = paths.map((path) => origin + path);
const missing = urlList.filter((url) => !liveUrls.has(url));
if (missing.length) throw new Error("These URLs are missing from the live sitemap: " + missing.join(", "));

if (dryRun) {
  console.log("Validated without submitting:\n" + urlList.join("\n"));
} else {
  const response = await fetch(endpoint, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(origin).hostname, key, keyLocation, urlList }),
  });
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow returned HTTP ${response.status}`);
  }
  const status = response.status === 202 ? "accepted pending key validation" : "accepted";
  console.log(`IndexNow ${status} ${urlList.length} URL(s), HTTP ${response.status}.\n` + urlList.join("\n"));
}
