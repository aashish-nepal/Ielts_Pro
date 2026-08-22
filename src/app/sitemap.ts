import type { MetadataRoute } from "next";
import { prisma } from "@/server/db/client";
import { siteConfig } from "@/config/site";

const STATIC_ROUTES = [
  "",
  "/pricing",
  "/blog",
  "/ielts-practice",
  "/ielts-reading-practice",
  "/ielts-listening-practice",
  "/ielts-writing-practice",
  "/ielts-speaking-practice",
  "/ielts-writing-task-1",
  "/ielts-writing-task-2",
  "/ielts-speaking-part-1",
  "/ielts-speaking-part-2",
  "/ielts-speaking-part-3",
  "/ielts-mock-test",
  "/ielts-band-calculator",
  "/ielts-vocabulary",
  "/ielts-grammar",
  "/ielts-university-requirements",
  "/ielts-nepal",
  "/ielts-india",
  "/ielts-bangladesh",
  "/ielts-pakistan",
  "/ielts-vietnam",
  "/ielts-nigeria",
  "/ai-ielts-writing-checker",
  "/ai-ielts-speaking-test",
  "/legal/privacy",
  "/legal/terms",
  "/legal/cookie-policy",
  "/legal/refund-policy",
  "/legal/ai-disclaimer",
  "/legal/contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, updatedAt: true },
  });

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.7,
  }));

  const blogEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${siteConfig.url}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticEntries, ...blogEntries];
}
