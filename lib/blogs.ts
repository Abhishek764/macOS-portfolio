import fs from "node:fs"
import path from "node:path"
import { marked, type Tokens } from "marked"

export interface PostMeta {
  slug: string
  title: string
  summary: string
  date: string
  tags: string[]
  cover?: string
}

export interface Post extends PostMeta {
  html: string
  toc: { id: string; text: string; depth: number }[]
}

const DIR = path.join(process.cwd(), "content", "blogs")

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" }
/** Heading HTML from marked → plain text for the contents list. */
const plainText = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITIES[e])

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s))

/** Splits `---` frontmatter of `key: value` lines (tags as `[a, b]`) from the Markdown body. */
function parse(slug: string, raw: string): { meta: PostMeta; body: string } | null {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) return null
  const fields = Object.fromEntries(
    match[1].split(/\r?\n/).map((line) => {
      const i = line.indexOf(":")
      return [line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/^["']|["']$/g, "")]
    }),
  )
  if (!fields.title || !isDate(fields.date ?? "")) return null
  const tags = (fields.tags ?? "").replace(/^\[|\]$/g, "").split(",").map((t: string) => t.trim()).filter(Boolean)
  return {
    meta: { slug, title: fields.title, summary: fields.summary ?? "", date: fields.date, tags, cover: fields.cover || undefined },
    body: match[2],
  }
}

function readAll() {
  if (!fs.existsSync(DIR)) return []
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => parse(f.replace(/\.md$/, ""), fs.readFileSync(path.join(DIR, f), "utf8")))
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .sort((a, b) => b.meta.date.localeCompare(a.meta.date))
}

export function getPosts(): PostMeta[] {
  return readAll().map((p) => p.meta)
}

export function getPost(slug: string): Post | null {
  const found = readAll().find((p) => p.meta.slug === slug)
  if (!found) return null
  const toc: Post["toc"] = []
  const seen = new Map<string, number>()
  const renderer = new marked.Renderer()
  renderer.heading = function ({ tokens, depth }: Tokens.Heading) {
    const html = this.parser.parseInline(tokens)
    const text = plainText(html)
    const base = slugify(text) || "section"
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    const id = n === 0 && base !== "section" ? base : `${base}-${n + 1}`
    if (depth >= 2 && depth <= 3) toc.push({ id, text, depth })
    return `<h${depth} id="${id}">${html}</h${depth}>`
  }
  const html = marked.parse(found.body, { renderer, async: false }) as string
  return { ...found.meta, html, toc }
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" })
