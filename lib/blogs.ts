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
  if (!fields.title || !fields.date) return null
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
  const renderer = new marked.Renderer()
  renderer.heading = function ({ tokens, depth }: Tokens.Heading) {
    const text = this.parser.parseInline(tokens)
    const id = slugify(text.replace(/<[^>]+>/g, ""))
    if (depth >= 2 && depth <= 3) toc.push({ id, text: text.replace(/<[^>]+>/g, ""), depth })
    return `<h${depth} id="${id}">${text}</h${depth}>`
  }
  const html = marked.parse(found.body, { renderer, async: false }) as string
  return { ...found.meta, html, toc }
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" })
