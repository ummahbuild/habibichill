import { useEffect } from "react";
import { getPageTags, SITE_URL, type PageSeoOptions } from "@/lib/public-seo";

const setMeta = (selector: string, content: string, attr: "name" | "property" = "name") => {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${selector}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, selector);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export const usePageSeo = (page: PageSeoOptions) => {
  const { title, path, keywords, noindex, jsonLd } = page;
  const metadata = JSON.stringify(getPageTags(page));
  const structuredData = jsonLd ? JSON.stringify(Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : "[]";
  const keywordText = keywords?.join(", ");

  useEffect(() => {
    document.title = title;
    const tags: ReturnType<typeof getPageTags> = JSON.parse(metadata);
    for (const [key, value, attr] of tags) setMeta(key, value, attr);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (noindex) {
      canonical?.remove();
    } else {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = SITE_URL + path;
    }

    if (keywordText) setMeta("keywords", keywordText);
    else document.querySelector('meta[name="keywords"]')?.remove();

    document.querySelectorAll('[id^="page-json-ld-"]').forEach((el) => el.remove());
    const schemas: object[] = JSON.parse(structuredData);
    const scripts = schemas.map((schema, index) => {
      const script = document.createElement("script");
      script.id = `page-json-ld-${index}`;
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
      return script;
    });

    return () => {
      scripts.forEach((script) => script.remove());
      canonical?.remove();
      for (const [key, , attr = "name"] of tags) document.querySelector(`meta[${attr}="${key}"]`)?.remove();
      document.querySelector('meta[name="keywords"]')?.remove();
      document.title = "HabibiChill";
    };
  }, [title, path, metadata, structuredData, keywordText, noindex]);
};
