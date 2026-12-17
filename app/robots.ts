import type { MetadataRoute } from "next";
import { isNoindex, siteUrl } from "@/lib/seo";

// Read SITE_NOINDEX when requested, not at build time.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (isNoindex()) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Account pages carry a noindex tag instead (crawlers must be able to read it).
        disallow: ["/api/"],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
