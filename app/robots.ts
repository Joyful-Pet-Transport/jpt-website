import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/form/"],
    },
    sitemap: "https://www.joyfulpettransport.com/sitemap.xml",
  };
}