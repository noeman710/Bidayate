/** Settings that change between environments. See .env.example. */
export const config = {
  /** Public address, without a trailing slash. Used for canonical links, social images and the sitemap. */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
  /** Search engines are kept out until this is "true". */
  indexable: process.env.SITE_INDEXABLE === "true",
} as const;
