import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/viewer",
    },
    sitemap: "https://mbox-viewer-rishvinreddy.vercel.app/sitemap.xml",
  };
}
