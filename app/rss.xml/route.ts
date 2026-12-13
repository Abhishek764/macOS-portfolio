import { getPosts } from "@/lib/blogs"
import { profile } from "@/lib/portfolio"

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

export const dynamic = "force-static"

export function GET() {
  const items = getPosts()
    .map(
      (p) => `    <item>
      <title>${escape(p.title)}</title>
      <link>${profile.siteUrl}/blogs/${p.slug}</link>
      <guid>${profile.siteUrl}/blogs/${p.slug}</guid>
      <pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escape(p.summary)}</description>
    </item>`,
    )
    .join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escape(profile.name)}</title>
    <link>${profile.siteUrl}</link>
    <description>Posts by ${escape(profile.name)}</description>
${items}
  </channel>
</rss>`

  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
