import type { BlogPost } from "../data/blogPosts";

export const SITE_URL = "https://www.habibichill.com";
export const ARTICLE_FEED_PATH = "/feed.xml";
export const SITE_IMAGE = SITE_URL + "/habibichillmeta.png";

export interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "product";
  keywords?: string[];
  noindex?: boolean;
  jsonLd?: object | object[];
}

const publisher = {
  "@type": "Organization",
  name: "Ummah Build",
  url: "https://ummah.build",
};

export const homeHeading = "Muslim Anger Management App";
const homeDescription = "HabibiChill is a free Muslim anger management app with a guided pause, a dhikr counter, and a private anger journal. Explore practical guidance from the Qur’an and Sunnah.";
export const homeSeo: PageSeoOptions = {
  title: homeHeading + " | HabibiChill",
  description: homeDescription,
  path: "/",
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "HabibiChill",
    url: SITE_URL + "/",
    description: homeDescription,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    creator: publisher,
  },
};

export const blogHeading = "Islamic Anger Management Articles";
export const blogSeo: PageSeoOptions = {
  title: blogHeading + " | HabibiChill",
  description: "Explore Qur’an verses about patience, hadith on controlling anger, dua to say when angry, and practical guides for everyday situations.",
  path: "/blogs",
};

export const guidesHeading = "How to Use HabibiChill";
export const guidesSeo: PageSeoOptions = {
  title: "HabibiChill App Guide | Calm Tools, Dhikr & Anger Journal",
  description: "Learn how to use HabibiChill’s emergency calm flow, dhikr counter, anger journal, and Qur’an player with step-by-step app guides.",
  path: "/guides",
};

export const angerResources = [
  { path: "/blogs/sunnah-anger-management-complete-protocol", name: "How to Control Anger in Islam" },
  { path: "/blogs/dua-for-anger-quran-sunnah-supplications", name: "Dua to Say When Angry" },
  { path: "/blogs/prophet-muhammad-anger-management-hadith", name: "Hadith About Anger and Self-Control" },
  { path: "/blogs/quran-verses-patience-anger-control", name: "Qur’an Verses About Anger and Patience" },
  { path: "/blogs/muslim-anger-journal-template", name: "Anger Journal Template and Example" },
];

export const getArticleSeo = (post: BlogPost): PageSeoOptions => {
  const path = "/blogs/" + post.slug;
  const url = SITE_URL + path;
  const imagePath = post.content.map((block) => block.match(/^!\[[^\]]*\]\((\/blog\/[a-z0-9-]+\.(?:jpg|png|webp))\)$/i)?.[1]).find(Boolean);
  const image = imagePath ? SITE_URL + imagePath : undefined;
  return {
    title: post.title + " | HabibiChill",
    description: post.excerpt,
    path,
    type: "article",
    image,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.date,
      ...(image ? { image } : {}),
      ...(post.updated ? { dateModified: post.updated } : {}),
      author: { ...publisher, name: post.author },
      publisher,
      url,
      mainEntityOfPage: url,
      inLanguage: "en",
    },
  };
};

export const getPageTags = (page: PageSeoOptions): [string, string, ("name" | "property")?][] => {
  const { title, description, path, type = "website", image = SITE_IMAGE, noindex } = page;
  return [
    ["description", description],
    ["robots", noindex ? "noindex, follow" : "index, follow, max-image-preview:large"],
    ["og:title", title, "property"],
    ["og:description", description, "property"],
    ["og:url", SITE_URL + path, "property"],
    ["og:type", type, "property"],
    ["og:image", image, "property"],
    ["og:site_name", "HabibiChill", "property"],
    ["twitter:card", "summary_large_image"],
    ["twitter:site", "@ummahbuild"],
    ["twitter:title", title],
    ["twitter:description", description],
    ["twitter:image", image],
  ];
};
