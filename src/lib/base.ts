/**
 * Site paths under a base folder. Vercel and a LAMP host serve the site at the root ("/");
 * GitHub Pages serves it at "/<repository>/". BASE_PATH is read at build time.
 */
export const BASE = (process.env["BASE_PATH"] ?? "/").replace(/\/+$/, "");

export const withBase = (path: string): string => `${BASE}${path}`;

export const withoutBase = (path: string): string =>
  BASE && path.startsWith(BASE) ? path.slice(BASE.length) || "/" : path;
