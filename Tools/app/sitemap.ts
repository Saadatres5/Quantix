import type { MetadataRoute } from "next";
import { freeTools } from "@/data/free-tools";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://quantixtools.com").replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-08");
  return [
    { url: `${siteUrl}/`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/ai-tools/`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/tools/contact/`, lastModified, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/tools/privacy/`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    ...freeTools
      .filter((tool) => tool.status === "beta")
      .map((tool) => ({
        url: `${siteUrl}/tools/${tool.slug}/`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
  ];
}
