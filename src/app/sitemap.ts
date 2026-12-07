import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Generates /sitemap.xml at build time. Add an entry here for every new page.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, changeFrequency: "monthly", priority: 1 }];
}
