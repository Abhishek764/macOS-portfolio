"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { ChevronLeft, ChevronRight, ExternalLink, FolderOpen, Github, Globe, Linkedin, Code2, Home, BookOpen, Plus, Search, Share, PanelLeft, type LucideIcon } from "lucide-react"
import type { AppProps } from "@/lib/os"
import { profile } from "@/lib/portfolio"
import repos from "@/lib/github-repos.json"

interface Favorite {
  label: string
  url: string
  Icon?: LucideIcon
  color: string
}

// Hosts that send X-Frame-Options / frame-ancestors and cannot be embedded.
const NO_FRAME_HOSTS = ["github.com", "linkedin.com", "leetcode.com", "google.com", "duckduckgo.com", "x.com", "twitter.com", "facebook.com", "instagram.com", "youtube.com", "reddit.com", "notion.so", "bing.com", "apple.com"]

const COLORS = ["#0a84ff", "#bf5af2", "#ff375f", "#ff9f0a", "#30d158", "#64d2ff", "#5e5ce6", "#ac8e68"]

function buildFavorites(): Favorite[] {
  const base: Favorite[] = [
    { label: "GitHub", url: profile.socials.github, Icon: Github, color: "#24292f" },
    { label: "LinkedIn", url: profile.socials.linkedin, Icon: Linkedin, color: "#0a66c2" },
    { label: "LeetCode", url: profile.socials.leetcode, Icon: Code2, color: "#c7761a" },
    { label: "Portfolio", url: "/", Icon: Home, color: "#0a84ff" },
    { label: "Blogs", url: "/blogs", Icon: BookOpen, color: "#bf5af2" },
  ]
  const sites = (repos as { name: string; homepage?: string | null }[])
    .filter((r) => r.homepage)
    .map((r, i): Favorite => ({ label: r.name, url: r.homepage as string, color: COLORS[i % COLORS.length] }))
  return [...base, ...sites]
}

function hostOf(url: string): string | null {
  try {
    return new URL(url, "http://local.invalid").host === "local.invalid" ? null : new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return null
  }
}

function isBlocked(url: string): boolean {
  const host = hostOf(url)
  return !!host && NO_FRAME_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))
}

/** Turns address-bar text into a URL/path to load, or null when it should be a web search. */
function resolveInput(text: string): string | null {
  const t = text.trim()
  if (t.startsWith("/")) return t
  if (/^https?:\/\//i.test(t)) return t
  if (!/\s/.test(t) && /^[\w-]+(\.[\w-]+)+(:\d+)?(\/.*)?$/.test(t)) return `https://${t}`
  return null
}

/** Only http(s) URLs and same-origin paths may reach the iframe; anything else (javascript:, data:) is dropped. */
function safeTarget(url: string | undefined): string {
  const t = (url ?? "").trim()
  return /^https?:\/\//i.test(t) || (t.startsWith("/") && !t.startsWith("//")) ? t : ""
}

function openExternal(url: string) {
  window.open(url, "_blank", "noopener,noreferrer")
}

const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]"

function ToolButton({ label, onClick, disabled, children }: { label: string; onClick?: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-7 w-8 items-center justify-center rounded-md text-white/70 transition-colors motion-reduce:transition-none hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent ${ring}`}
    >
      {children}
    </button>
  )
}

function Tile({ fav, onOpen }: { fav: Favorite; onOpen: (url: string) => void }) {
  return (
    <button type="button" onClick={() => onOpen(fav.url)} className={`group flex w-[84px] flex-col items-center gap-1.5 rounded-lg p-1 ${ring}`}>
      <span
        className="flex h-14 w-14 items-center justify-center rounded-[14px] text-[22px] font-semibold text-white shadow-lg ring-1 ring-white/20 transition-transform motion-reduce:transition-none group-hover:scale-105"
        style={{ backgroundColor: fav.color }}
      >
        {fav.Icon ? <fav.Icon className="h-7 w-7" aria-hidden /> : fav.label.charAt(0).toUpperCase()}
      </span>
      <span className="w-full truncate text-center text-[12px] text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.7)]">{fav.label}</span>
    </button>
  )
}

function StartPage({ favorites, onOpen }: { favorites: Favorite[]; onOpen: (url: string) => void }) {
  return (
    <div
      className="relative h-full overflow-y-auto"
      style={{
        backgroundColor: "#1b1f6b",
        backgroundImage: [
          "radial-gradient(ellipse 60% 50% at 12% 18%, #19b5d6 0%, transparent 60%)",
          "radial-gradient(ellipse 50% 45% at 85% 12%, #6f3df0 0%, transparent 62%)",
          "radial-gradient(ellipse 55% 50% at 30% 95%, #ff5a1f 0%, transparent 60%)",
          "radial-gradient(ellipse 45% 55% at 92% 85%, #d12fd0 0%, transparent 62%)",
          "radial-gradient(ellipse 40% 40% at 55% 55%, #1f4fe0 0%, transparent 70%)",
          "linear-gradient(135deg, #1b1f6b, #3a1370)",
        ].join(","),
      }}
    >
      <div className="mx-auto max-w-[640px] px-8 pt-14">
        <h2 className="mb-4 text-[19px] font-bold text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.5)]">Favorites</h2>
        <div className="flex flex-wrap gap-x-2 gap-y-3">
          {favorites.map((f) => (
            <Tile key={f.url + f.label} fav={f} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </div>
  )
}

function BlockedCard({ url }: { url: string }) {
  return (
    <div className="flex h-full items-center justify-center bg-[#1e1e1e] p-6">
      <div className="max-w-sm rounded-2xl border border-white/10 bg-[#2a2a2a] p-6 text-center">
        <Globe className="mx-auto mb-3 h-8 w-8 text-white/50" aria-hidden />
        <h2 className="text-[15px] font-semibold text-white">This site can&apos;t be shown inside the desktop</h2>
        <p className="mt-1 break-all text-[12px] text-white/50">{url}</p>
        <button
          type="button"
          onClick={() => openExternal(url)}
          className={`mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#0a64d8] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#0a74f0] ${ring}`}
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
          Open in a new tab
        </button>
      </div>
    </div>
  )
}

export default function SafariApp({ arg }: AppProps) {
  const favorites = useMemo(buildFavorites, [])
  const [history, setHistory] = useState<string[]>([safeTarget(arg)])
  const [index, setIndex] = useState(0)
  const [draft, setDraft] = useState(arg ?? "")
  const [sidebar, setSidebar] = useState(false)
  const current = history[index]

  const navigate = (url: string) => {
    const target = safeTarget(url)
    setHistory((h) => [...h.slice(0, index + 1), target])
    setIndex((i) => i + 1)
    setDraft(target)
  }

  useEffect(() => {
    if (arg === undefined) return
    const target = safeTarget(arg)
    setHistory((h) => (h[index] === target ? h : [...h.slice(0, index + 1), target]))
    if (history[index] !== target) setIndex((i) => i + 1)
    setDraft(target)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arg])

  const go = (delta: number) => {
    const next = index + delta
    if (next < 0 || next >= history.length) return
    setIndex(next)
    setDraft(history[next])
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    const target = resolveInput(text)
    if (target) navigate(target)
    else openExternal(`https://duckduckgo.com/?q=${encodeURIComponent(text)}`)
  }

  const external = current && current.startsWith("http")

  return (
    <div className="flex h-full flex-col bg-[#1e1e1e] text-[13px] text-white">
      <div data-window-drag className="flex h-[52px] shrink-0 items-center gap-1 border-b border-black/40 bg-[#2b2b2b] pl-[78px] pr-3">
        <ToolButton label="Toggle sidebar" onClick={() => setSidebar((s) => !s)}>
          <PanelLeft className="h-4 w-4" aria-hidden />
        </ToolButton>
        <ToolButton label="Back" onClick={() => go(-1)} disabled={index === 0}>
          <ChevronLeft className="h-[18px] w-[18px]" aria-hidden />
        </ToolButton>
        <ToolButton label="Forward" onClick={() => go(1)} disabled={index >= history.length - 1}>
          <ChevronRight className="h-[18px] w-[18px]" aria-hidden />
        </ToolButton>
        <form onSubmit={submit} className="mx-auto flex w-full max-w-[440px] flex-1 items-center">
          <label className="relative block w-full">
            <span className="sr-only">Search or enter website name</span>
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-white/40" aria-hidden />
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={(e) => e.currentTarget.select()}
              placeholder="Search or enter website name"
              spellCheck={false}
              autoComplete="off"
              className={`h-7 w-full rounded-md bg-white/10 pl-7 pr-3 text-center text-[13px] text-white placeholder:text-white/40 focus:text-left ${ring}`}
            />
          </label>
        </form>
        {external && (
          <ToolButton label="Open in new tab" onClick={() => openExternal(current)}>
            <ExternalLink className="h-4 w-4" aria-hidden />
          </ToolButton>
        )}
        <ToolButton label="Share" onClick={() => current && navigator.clipboard?.writeText(new URL(current, window.location.origin).href).catch(() => {})} disabled={!current}>
          <Share className="h-4 w-4" aria-hidden />
        </ToolButton>
        <ToolButton label="New tab" onClick={() => navigate("")}>
          <Plus className="h-[18px] w-[18px]" aria-hidden />
        </ToolButton>
      </div>
      <div className="flex min-h-0 flex-1">
        {sidebar && (
          <nav aria-label="Favorites" className="w-[190px] shrink-0 overflow-y-auto border-r border-white/10 bg-[#2a2a2a]/95 p-2">
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-white/40">Favorites</p>
            {favorites.map((f) => (
              <button key={f.url + f.label} type="button" onClick={() => navigate(f.url)} className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-white/10 ${ring} ${current === f.url ? "bg-white/10" : ""}`}>
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-white/50" aria-hidden />
                <span className="truncate">{f.label}</span>
              </button>
            ))}
          </nav>
        )}
        <div className="min-w-0 flex-1">
          {!current ? (
            <StartPage favorites={favorites} onOpen={navigate} />
          ) : isBlocked(current) ? (
            <BlockedCard url={current} />
          ) : (
            <iframe key={current} src={current} title={current} sandbox="allow-scripts allow-same-origin allow-forms allow-popups" className="h-full w-full border-0 bg-white" />
          )}
        </div>
      </div>
    </div>
  )
}
