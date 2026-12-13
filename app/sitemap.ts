import type { MetadataRoute } from "next"
import { getPosts } from "@/lib/blogs"
import { profile } from "@/lib/portfolio"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/projects", "/blogs", "/os"].map((path) => ({ url: `${profile.siteUrl}${path}`, lastModified: new Date() }))
  const posts = getPosts().map((p) => ({ url: `${profile.siteUrl}/blogs/${p.slug}`, lastModified: new Date(`${p.date}T00:00:00Z`) }))
  return [...pages, ...posts]
}
