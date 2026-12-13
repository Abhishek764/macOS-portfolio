"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Award, FileText, Github, Image as ImageIcon, Mail, Search, StickyNote, User } from "lucide-react"
import { DOCK_APPS, SPOTLIGHT_EVENT, newSticky, openApp, type DocumentId } from "@/lib/os"
import { APPS } from "@/components/apps/registry"
import AppIcon from "@/components/apps/app-icons"
import repos from "@/lib/github-repos.json"

type Group = "Actions" | "Applications" | "Documents" | "Projects"

interface Result {
  id: string
  title: string
  subtitle?: string
  group: Group
  icon: ReactNode
  run: () => void
}

const glyph = (Icon: typeof User, bg: string) => (
  <span className="flex h-full w-full items-center justify-center rounded-[6px] text-white" style={{ background: bg }}>
    <Icon size={14} strokeWidth={2} />
  </span>
)

const DOCUMENTS: { id: DocumentId; title: string; icon: ReactNode }[] = [
  { id: "about", title: "About Me", icon: glyph(User, "#0a84ff") },
  { id: "resume", title: "Resume", icon: glyph(FileText, "#5e5ce6") },
  { id: "contact", title: "Contact", icon: glyph(Mail, "#30b0c7") },
  { id: "photos", title: "Photos", icon: glyph(ImageIcon, "#ff9f0a") },
  { id: "certifications", title: "Certifications", icon: glyph(Award, "#bf5af2") },
]

const ALL: Result[] = [
  {
    id: "action:sticky",
    title: "New Sticky Note",
    subtitle: "Add a sticky note to the desktop",
    group: "Actions",
    icon: glyph(StickyNote, "#ffd60a"),
    run: newSticky,
  },
  ...DOCK_APPS.map((id): Result => ({ id: `app:${id}`, title: APPS[id].title, group: "Applications", icon: <AppIcon id={id} />, run: () => openApp(id) })),
  ...DOCUMENTS.map((d): Result => ({ id: `doc:${d.id}`, title: d.title, group: "Documents", icon: d.icon, run: () => openApp(d.id) })),
  ...repos.map((r): Result => ({
    id: `repo:${r.name}`,
    title: r.name,
    subtitle: r.description ?? undefined,
    group: "Projects",
    icon: glyph(Github, "#24292f"),
    run: () => openApp("safari", r.homepage || r.url),
  })),
]

const DEFAULT = ALL.filter((r) => r.group === "Actions" || r.group === "Applications")

function search(query: string): Result[] {
  const q = query.trim().toLowerCase()
  if (!q) return DEFAULT
  const score = (r: Result) => {
    const t = r.title.toLowerCase()
    if (t.startsWith(q)) return 0
    if (t.split(/[\s\-_.]+/).some((w) => w.startsWith(q))) return 1
    if (t.includes(q)) return 2
    if (r.subtitle?.toLowerCase().includes(q)) return 3
    return -1
  }
  return ALL.map((r) => ({ r, s: score(r) }))
    .filter((x) => x.s >= 0)
    .sort((a, b) => a.s - b.s)
    .slice(0, 12)
    .map((x) => x.r)
}

export default function Spotlight() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const results = useMemo(() => search(query), [query])

  useEffect(() => {
    const toggle = () => setOpen((o) => !o)
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.code === "Space") {
        e.preventDefault()
        toggle()
      }
    }
    window.addEventListener(SPOTLIGHT_EVENT, toggle)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener(SPOTLIGHT_EVENT, toggle)
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    setQuery("")
    setSelected(0)
    inputRef.current?.focus()
  }, [open])

  useEffect(() => setSelected(0), [query])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${selected}"]`)?.scrollIntoView({ block: "nearest" })
  }, [selected])

  if (!open) return null

  const run = (r: Result | undefined) => {
    if (!r) return
    setOpen(false)
    r.run()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false)
    else if (e.key === "ArrowDown") { e.preventDefault(); setSelected((i) => Math.min(i + 1, results.length - 1)) }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSelected((i) => Math.max(i - 1, 0)) }
    else if (e.key === "Enter") { e.preventDefault(); run(results[selected]) }
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-center px-4 pt-[15vh]" onMouseDown={() => setOpen(false)}>
      <div
        role="dialog"
        aria-label="Spotlight Search"
        className="context-menu-enter h-fit w-full max-w-[640px] overflow-hidden rounded-2xl border border-white/15 bg-[rgba(40,32,40,0.78)] text-white shadow-[0_30px_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <label className="flex items-center gap-3 px-4 py-3.5">
          <Search size={20} className="shrink-0 text-white/60" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Spotlight Search"
            aria-label="Spotlight Search"
            aria-controls="spotlight-results"
            aria-activedescendant={results[selected] ? `spotlight-${selected}` : undefined}
            className="min-w-0 flex-1 bg-transparent text-[20px] font-light outline-none focus-visible:outline-none placeholder:text-white/45"
            spellCheck={false}
            autoComplete="off"
          />
        </label>

        <ul id="spotlight-results" ref={listRef} role="listbox" className="max-h-[min(392px,60vh)] overflow-y-auto border-t border-white/10 p-1.5">
          {results.length === 0 && <li className="px-3 py-6 text-center text-[13px] text-white/55">No results for “{query.trim()}”</li>}
          {results.map((r, i) => (
            <li
              key={r.id}
              id={`spotlight-${i}`}
              data-index={i}
              role="option"
              aria-selected={i === selected}
              onMouseMove={() => setSelected(i)}
              onClick={() => run(r)}
              className={`flex cursor-default items-center gap-3 rounded-lg px-3 ${r.subtitle ? "py-1.5" : "py-[7px]"} ${i === selected ? "bg-[#0a64d8]" : ""}`}
            >
              <span className="h-6 w-6 shrink-0">{r.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold leading-tight">{r.title}</span>
                {r.subtitle && <span className={`block truncate text-[12px] leading-tight ${i === selected ? "text-white/85" : "text-white/55"}`}>{r.subtitle}</span>}
              </span>
              <span className={`shrink-0 text-[11px] ${i === selected ? "text-white/85" : "text-white/45"}`}>{r.group}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
