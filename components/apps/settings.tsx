"use client"

import { useEffect, useState, type ReactNode } from "react"
import { Check, ExternalLink, Image as ImageIcon, Info, Palette, Search } from "lucide-react"
import { WALLPAPERS, currentWallpaperSrc, setWallpaper, type AppProps } from "@/lib/os"
import { profile } from "@/lib/portfolio"

type PageId = "wallpaper" | "appearance" | "about"
type Choice = "light" | "dark" | "auto"

const PAGES: { id: PageId; label: string; icon: ReactNode; color: string }[] = [
  { id: "wallpaper", label: "Wallpaper", icon: <ImageIcon size={14} />, color: "bg-[#0a84ff]" },
  { id: "appearance", label: "Appearance", icon: <Palette size={14} />, color: "bg-[#ff375f]" },
  { id: "about", label: "About", icon: <Info size={14} />, color: "bg-[#8e8e93]" },
]

const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]"

export default function SettingsApp({ arg }: AppProps) {
  const [page, setPage] = useState<PageId>(PAGES.some((p) => p.id === arg) ? (arg as PageId) : "wallpaper")
  const [query, setQuery] = useState("")

  useEffect(() => {
    if (PAGES.some((p) => p.id === arg)) setPage(arg as PageId)
  }, [arg])

  const q = query.trim().toLowerCase()
  const rows = PAGES.filter((p) => p.label.toLowerCase().includes(q))
  const title = PAGES.find((p) => p.id === page)?.label

  return (
    <div className="flex h-full bg-[#232323] text-[13px] text-white">
      <aside className="flex w-[210px] shrink-0 flex-col border-r border-white/10 bg-[#2a2a2a]/95">
        <div className="h-[52px] shrink-0" data-window-drag />
        <div className="flex flex-col gap-2 overflow-y-auto px-3 pb-3">
          <label className="flex h-7 items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.07] px-2 text-white/50 focus-within:ring-2 focus-within:ring-[#0a84ff]">
            <Search size={13} aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search settings"
              className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/40"
            />
          </label>
          <div className="flex items-center gap-2.5 px-1 py-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={profile.avatar} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[13px] font-medium">{profile.name}</div>
              <div className="truncate text-[11px] text-white/55">Portfolio account</div>
            </div>
          </div>
          <nav aria-label="Settings" className="flex flex-col gap-0.5">
            {rows.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPage(p.id)}
                aria-current={page === p.id ? "page" : undefined}
                className={`flex h-8 items-center gap-2.5 rounded-md px-2 text-left transition-colors motion-reduce:transition-none ${ring} ${
                  page === p.id ? "bg-[#0a64d8]" : "hover:bg-white/10"
                }`}
              >
                <span className={`flex h-[22px] w-[22px] items-center justify-center rounded-[6px] text-white ${p.color}`}>{p.icon}</span>
                {p.label}
              </button>
            ))}
            {rows.length === 0 && <p className="px-2 py-1 text-white/45">No results</p>}
          </nav>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <div data-window-drag className="flex h-[52px] shrink-0 items-center border-b border-white/10 px-5">
          <h1 className="text-[15px] font-semibold">{title}</h1>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {page === "wallpaper" && <WallpaperPage />}
          {page === "appearance" && <AppearancePage />}
          {page === "about" && <AboutPage />}
        </div>
      </section>
    </div>
  )
}

function WallpaperPage() {
  const [current, setCurrent] = useState<string | null>(null)
  useEffect(() => setCurrent(currentWallpaperSrc() ?? WALLPAPERS[0]?.src ?? null), [])

  return (
    <ul className="grid grid-cols-3 gap-x-3 gap-y-4 rounded-xl border border-white/10 bg-white/[0.04] p-3">
      {WALLPAPERS.map((w) => {
        const active = w.src === current
        return (
          <li key={w.id}>
            <button
              type="button"
              onClick={() => {
                setWallpaper(w)
                setCurrent(w.src)
              }}
              aria-pressed={active}
              aria-label={`Set wallpaper ${w.title}`}
              className={`group flex w-full flex-col items-center gap-1.5 rounded-lg ${ring}`}
            >
              <span
                className={`relative block aspect-[16/10] w-full overflow-hidden rounded-lg border bg-white/5 ${
                  active ? "border-[#0a84ff] ring-2 ring-[#0a84ff]" : "border-white/15"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.src} alt="" loading="lazy" className="h-full w-full object-cover" />
                {active && (
                  <span className="absolute bottom-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#0a84ff] text-white">
                    <Check size={12} strokeWidth={3} aria-hidden />
                  </span>
                )}
              </span>
              <span className="text-[12px] text-white/70">{w.title}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function readChoice(): Choice {
  try {
    const t = localStorage.getItem("theme")
    return t === "light" || t === "dark" ? t : "auto"
  } catch {
    return "auto"
  }
}

function applyChoice(choice: Choice) {
  try {
    if (choice === "auto") localStorage.removeItem("theme")
    else localStorage.setItem("theme", choice)
  } catch {}
  const dark = choice === "dark" || (choice === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  document.documentElement.classList.toggle("dark", dark)
}

const CHOICES: { id: Choice; label: string; preview: string }[] = [
  { id: "light", label: "Light", preview: "bg-gradient-to-br from-[#f5f5f7] to-[#d9d9de]" },
  { id: "dark", label: "Dark", preview: "bg-gradient-to-br from-[#3a3a3c] to-[#111113]" },
  { id: "auto", label: "Auto", preview: "bg-gradient-to-r from-[#e9e9ee] from-50% to-[#18181a] to-50%" },
]

function AppearancePage() {
  const [choice, setChoice] = useState<Choice>("auto")
  useEffect(() => setChoice(readChoice()), [])

  return (
    <div role="radiogroup" aria-label="Appearance" className="flex gap-4">
      {CHOICES.map((c) => {
        const active = c.id === choice
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => {
              setChoice(c.id)
              applyChoice(c.id)
            }}
            className={`flex w-[92px] flex-col items-center gap-1.5 rounded-lg ${ring}`}
          >
            <span className={`block h-[60px] w-full rounded-lg border-2 ${c.preview} ${active ? "border-[#0a84ff]" : "border-white/15"}`} />
            <span className={active ? "font-medium text-white" : "text-white/70"}>{c.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function browserBrand(ua: string) {
  if (/Edg\//.test(ua)) return "Microsoft Edge"
  if (/OPR\//.test(ua)) return "Opera"
  if (/Firefox\//.test(ua)) return "Firefox"
  if (/Chrome\//.test(ua)) return "Chrome"
  if (/Safari\//.test(ua)) return "Safari"
  return "Unknown"
}

function AboutPage() {
  const [specs, setSpecs] = useState<[string, string][]>([])
  useEffect(() => {
    const { width, height } = window.screen
    const dpr = window.devicePixelRatio || 1
    setSpecs([
      ["Processor", `${navigator.hardwareConcurrency || "Unknown"} cores`],
      ["Display", `${Math.round(width * dpr)} x ${Math.round(height * dpr)}`],
      ["Browser", browserBrand(navigator.userAgent)],
    ])
  }, [])

  const links: [string, string][] = [
    ["GitHub", profile.socials.github],
    ["LinkedIn", profile.socials.linkedin],
    ["LeetCode", profile.socials.leetcode],
  ]

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
        <div className="text-[17px] font-semibold">{profile.name}</div>
        <div className="text-white/70">{profile.role}</div>
        <div className="text-white/50">{profile.location.label}</div>
      </div>

      <div>
        <h2 className="mb-2 text-[12px] font-semibold text-white/50">This Mac</h2>
        <dl className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.04]">
          {specs.map(([k, v]) => (
            <div key={k} className="flex justify-between px-4 py-2">
              <dt className="text-white/60">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div>
        <h2 className="mb-2 text-[12px] font-semibold text-white/50">Find me online</h2>
        <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.04]">
          {links.map(([label, href]) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-between px-4 py-2 transition-colors hover:bg-white/5 motion-reduce:transition-none ${ring}`}
              >
                {label}
                <ExternalLink size={13} className="text-white/50" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
