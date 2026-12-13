"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { FileText, Plus, Search, Trash2 } from "lucide-react"
import type { AppProps } from "@/lib/os"

const STORAGE_KEY = "os:textedit:docs"
const SAVE_DELAY = 300

type Doc = { id: string; body: string; updatedAt: number }

const WELCOME_BODY = [
  "Welcome to TextEdit.",
  "",
  "This notepad saves everything you type to this browser, so it will still be here next time. Nothing is sent anywhere.",
  "",
  "Use the + button to start a new document.",
].join("\n")

function newId() {
  return `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function seedDocs(): Doc[] {
  return [{ id: "welcome", body: WELCOME_BODY, updatedAt: Date.now() }]
}

function loadDocs(): Doc[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
    if (Array.isArray(parsed)) {
      const docs = parsed.flatMap((d): Doc[] => {
        if (!d || typeof d !== "object") return []
        const { id, body, updatedAt } = d as Record<string, unknown>
        if (typeof id !== "string" || !id || typeof body !== "string") return []
        return [{ id, body, updatedAt: typeof updatedAt === "number" ? updatedAt : Date.now() }]
      })
      if (docs.length) return docs
    }
  } catch {
    // fall through to the seed
  }
  return seedDocs()
}

function titleOf(body: string) {
  return body.split("\n").find((l) => l.trim())?.trim() || "New Document"
}

function previewOf(body: string) {
  const lines = body.split("\n")
  const first = lines.findIndex((l) => l.trim())
  if (first < 0) return "No additional text"
  const rest = lines.slice(first + 1).join(" ").replace(/\s+/g, " ").trim()
  return rest || "No additional text"
}

function wordCount(body: string) {
  const t = body.trim()
  return t ? t.split(/\s+/).length : 0
}

function relativeTime(ts: number, now: number) {
  const s = Math.max(0, Math.floor((now - ts) / 1000))
  if (s < 60) return "just now"
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  if (d < 30) return `${d}d ago`
  return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}

const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]"

export default function TexteditApp({ arg }: AppProps) {
  const [docs, setDocs] = useState<Doc[] | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [searching, setSearching] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const docsRef = useRef<Doc[] | null>(null)
  const editorRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const loaded = loadDocs()
    setDocs(loaded)
    setSelectedId((cur) => cur ?? [...loaded].sort((a, b) => b.updatedAt - a.updatedAt)[0]?.id ?? null)
  }, [])

  useEffect(() => {
    if (arg && docs?.some((d) => d.id === arg)) setSelectedId(arg)
  }, [arg, docs])

  useEffect(() => {
    docsRef.current = docs
    if (!docs) return
    const t = setTimeout(() => persist(docs), SAVE_DELAY)
    return () => clearTimeout(t)
  }, [docs])

  // Flush a pending debounced save when the window closes.
  useEffect(
    () => () => {
      if (docsRef.current) persist(docsRef.current)
    },
    [],
  )

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])

  const sorted = useMemo(() => [...(docs ?? [])].sort((a, b) => b.updatedAt - a.updatedAt), [docs])
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? sorted.filter((d) => d.body.toLowerCase().includes(q)) : sorted
  }, [sorted, query])
  const selected = docs?.find((d) => d.id === selectedId) ?? null

  const addDoc = useCallback(() => {
    const doc: Doc = { id: newId(), body: "", updatedAt: Date.now() }
    setDocs((cur) => [doc, ...(cur ?? [])])
    setSelectedId(doc.id)
    setQuery("")
    requestAnimationFrame(() => editorRef.current?.focus())
  }, [])

  const deleteDoc = useCallback((id: string) => {
    setDocs((cur) => {
      if (!cur) return cur
      const next = cur.filter((d) => d.id !== id)
      setSelectedId((sel) => (sel === id ? ([...next].sort((a, b) => b.updatedAt - a.updatedAt)[0]?.id ?? null) : sel))
      return next
    })
  }, [])

  const editBody = (body: string) => {
    if (!selected) return
    setDocs((cur) => cur?.map((d) => (d.id === selected.id ? { ...d, body, updatedAt: Date.now() } : d)) ?? cur)
  }

  return (
    <div className="flex h-full bg-[#1e1e1e] text-[13px] text-white/90">
      <aside className="flex w-[220px] shrink-0 flex-col border-r border-white/10 bg-[#2a2a2a]/90">
        <div data-window-drag className="flex h-[52px] shrink-0 items-center pl-[78px] pr-2">
          <button
            type="button"
            aria-label="Search documents"
            aria-pressed={searching}
            onClick={() => {
              setSearching((s) => !s)
              setQuery("")
            }}
            className={`ml-auto flex h-7 w-7 items-center justify-center rounded-md text-white/60 hover:bg-white/10 hover:text-white motion-reduce:transition-none ${searching ? "bg-white/10 text-white" : ""} ${ring}`}
          >
            <Search className="h-4 w-4" aria-hidden />
          </button>
        </div>
        {searching && (
          <div className="px-3 pb-2">
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search documents"
              className={`h-7 w-full rounded-md bg-white/10 px-2 text-[13px] text-white placeholder:text-white/40 ${ring}`}
            />
          </div>
        )}
        <div className="flex items-center justify-between px-3 pb-1.5 pt-1">
          <h2 className="text-[11px] font-semibold text-white/50">Documents</h2>
          <button
            type="button"
            aria-label="New document"
            onClick={addDoc}
            className={`flex h-6 w-6 items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white ${ring}`}
          >
            <Plus className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-2">
          {visible.map((d) => (
            <li key={d.id} className="group relative">
              <button
                type="button"
                aria-current={d.id === selectedId}
                onClick={() => setSelectedId(d.id)}
                onKeyDown={(e) => {
                  if (e.key === "Delete") {
                    e.preventDefault()
                    deleteDoc(d.id)
                  }
                }}
                className={`flex w-full items-start gap-2 rounded-md px-2 py-1.5 pr-8 text-left ${
                  d.id === selectedId ? "bg-white/10" : "hover:bg-white/5"
                } ${ring}`}
              >
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#0a84ff]" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-white">{titleOf(d.body)}</span>
                  <span className="block truncate text-[11px] text-white/50">
                    {relativeTime(d.updatedAt, now)} {previewOf(d.body)}
                  </span>
                </span>
              </button>
              <button
                type="button"
                aria-label={`Delete ${titleOf(d.body)}`}
                onClick={() => deleteDoc(d.id)}
                className={`absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md text-white/60 opacity-0 hover:bg-white/10 hover:text-white focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none ${ring}`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
              </button>
            </li>
          ))}
          {docs && visible.length === 0 && (
            <li className="px-2 py-3 text-center text-[12px] text-white/40">
              {query ? "No matching documents" : "No documents"}
            </li>
          )}
        </ul>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <div data-window-drag className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5">
          <h1 className="truncate text-[13px] font-semibold text-white">{selected ? titleOf(selected.body) : "TextEdit"}</h1>
          {selected && (
            <span className="shrink-0 text-[11px] text-white/50" aria-live="polite">
              {wordCount(selected.body)} {wordCount(selected.body) === 1 ? "word" : "words"}
            </span>
          )}
        </div>
        {selected ? (
          <textarea
            ref={editorRef}
            key={selected.id}
            value={selected.body}
            onChange={(e) => editBody(e.target.value)}
            aria-label="Document text"
            spellCheck
            className="min-h-0 flex-1 resize-none bg-transparent px-6 py-5 text-[15px] leading-[1.6] text-white/90 placeholder:text-white/30 focus-visible:outline-none"
            placeholder="Start typing"
          />
        ) : (
          <div className="flex flex-1 items-center justify-center text-white/40">No document selected</div>
        )}
      </section>
    </div>
  )
}

function persist(docs: Doc[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(docs))
  } catch {
    // storage full or unavailable; editing still works in memory
  }
}
