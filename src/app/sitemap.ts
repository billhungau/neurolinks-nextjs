import type { MetadataRoute } from "next";
import { SITEMAP_ROUTES } from "@/content/manifest";
import { isSearchIndexable, productionUrl } from "@/lib/site";
import {
  getInsightsSitemapInventory,
} from "@/lib/payload/insights";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isSearchIndexable()) return [];
  const routes: MetadataRoute.Sitemap = SITEMAP_ROUTES.map((route) => ({
    url: productionUrl(route),
    changeFrequency: "monthly" as const,
    priority: route === "/" ? 1 : 0.7,
  }));

  const inventory = await getInsightsSitemapInventory();
  if (inventory.hasPublished) {
    routes.push({
      url: productionUrl("/insights/"),
      changeFrequency: "weekly",
      priority: 0.6,
    });
    for (const entry of inventory.entries) {
      routes.push({
        ...entry,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
  }

  return routes;
}
