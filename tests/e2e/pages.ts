// Every page the site builds, with its language.
export const PAGES = [
  { path: "/", lang: "en" },
  { path: "/ui-kit/", lang: "en" },
  { path: "/en/wg1/", lang: "en" },
  { path: "/fr/wg1/", lang: "fr" },
  { path: "/ru/wg1/", lang: "ru" },
  { path: "/en/wg2/", lang: "en" },
  { path: "/en/cities/", lang: "en" },
  { path: "/en/wg1/chapter-1/", lang: "en" },
  { path: "/en/wg2/chapter-1/", lang: "en" },
  { path: "/en/cities/chapter-1/", lang: "en" },
] as const;

export const DIRECTIONS = ["a", "b", "c"] as const;
