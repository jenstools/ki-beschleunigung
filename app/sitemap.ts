import type { MetadataRoute } from "next";
import { dataMeta } from "@/data/timeline";
import { CLUSTERS } from "@/lib/clusters";
import { HOUSES_WITH_PAGE, RELEASES, housePath, modelPath } from "@/lib/pages";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // The dataset's verification date is the honest lastmod for every surface
  // that renders it — bumping `dataMeta.lastVerifiedISO` refreshes the sitemap.
  const lastModified = dataMeta.lastVerifiedISO;

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    // Cluster pages come from the registry, so a new one cannot ship unlisted.
    ...CLUSTERS.map((c) => ({
      url: `${SITE_URL}${c.path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${SITE_URL}/api-docs`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/mcp-docs`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/haus`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    // One URL per house with its own page, and one per release — both derived
    // from the dataset, so a new entry is listed the moment it is added.
    ...HOUSES_WITH_PAGE.map((h) => ({
      url: `${SITE_URL}${housePath(h.house)}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...RELEASES.map((e) => ({
      url: `${SITE_URL}${modelPath(e.id)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
