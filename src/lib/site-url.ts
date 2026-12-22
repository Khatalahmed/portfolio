// Keep metadata and search engine discovery on the same canonical origin.
export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL
      ? "https://portfolio-khatalahmed.vercel.app"
      : "http://localhost:3000"),
);
