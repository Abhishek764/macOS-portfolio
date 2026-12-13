"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { AppWindow, Award, BookOpen, ChevronLeft, ChevronRight, Contact, FileText, Folder as FolderGlyph, Gamepad2, Github, HardDrive, Image as ImageIcon, LayoutGrid, List, Monitor, Music, Radio, Search, Trash2, Clock, type LucideIcon } from "lucide-react"
import AppIcon from "@/components/apps/app-icons"
import FolderIcon from "@/components/desktop/folder-icon"
import { profile } from "@/lib/portfolio"
import type { AppProps } from "@/lib/os"
import { folderItems, normalizeFolder, type FinderItem, type FolderName, type ItemIcon } from "./finder-items"

const MAC = "Mac" as const
const FAVORITES: { name: FolderName; icon: LucideIcon }[] = [
  { name: "AirDrop", icon: Radio },
  { name: "Recents", icon: Clock },
  { name: "Applications", icon: AppWindow },
  { name: "Desktop", icon: Monitor },
  { name: "Documents", icon: FileText },
  { name: "Projects", icon: FolderGlyph },
  { name: "Blogs", icon: BookOpen },
]
const MAC_NAME = `${profile.shortName}'s Mac`
const MAC_FOLDERS: FolderName[] = ["Applications", "Desktop", "Documents", "Projects", "Blogs"]
const GLYPHS: Record<string, LucideIcon> = { contact: Contact, award: Award, image: ImageIcon, gamepad: Gamepad2, music: Music, blog: BookOpen }
const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a64d8]"

interface Nav { stack: FolderName[]; index: number }
type Place = FolderName | typeof MAC

export default function FinderApp({ arg }: AppProps) {
  const [nav, setNav] = useState<Nav>(() => ({ stack: [normalizeFolder(arg)], index: 0 }))
  const [view, setView] = useState<"grid" | "list">("grid")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<string | null>(null)
  const place = nav.stack[nav.index] as Place

  const go = useCallback((to: Place) => {
    setNav((n) => (n.stack[n.index] === to ? n : { stack: [...n.stack.slice(0, n.index + 1), to as FolderName], index: n.index + 1 }))
    setQuery("")
    setSelected(null)
  }, [])

  const lastArg = useRef(arg)
  useEffect(() => {
    if (arg === lastArg.current) return
    lastArg.current = arg
    go(normalizeFolder(arg))
  }, [arg, go])

  const step = (d: -1 | 1) => {
    setNav((n) => ({ ...n, index: n.index + d }))
    setQuery("")
    setSelected(null)
  }

  const all = useMemo<FinderItem[]>(() => {
    if (place === MAC) return MAC_FOLDERS.map((f) => ({ id: `go:${f}`, name: f, kind: "Folder", icon: { type: "folder", glyph: "blog" } as ItemIcon, open: () => go(f) }))
    return folderItems(place)
  }, [place, go])
  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? all.filter((i) => i.name.toLowerCase().includes(q)) : all
  }, [all, query])

  const title = place === MAC ? MAC_NAME : place
  const emptyMessage = place === "AirDrop" ? "AirDrop is empty" : place === "Trash" ? "Trash is empty" : query ? "No results" : "This folder is empty"

  return (
    <div className="flex h-full bg-[#1e1e1e] text-[13px] text-white/90 select-none">
      <aside className="flex w-[190px] shrink-0 flex-col gap-4 border-r border-white/10 bg-[#2a2a2a]/95 px-2.5 pb-3 pt-[52px]" data-window-drag aria-label="Sidebar">
        <SidebarSection label="Favorites">
          {FAVORITES.map(({ name, icon }) => <SidebarRow key={name} label={name} icon={icon} active={place === name} onClick={() => go(name)} />)}
        </SidebarSection>
        <SidebarSection label="Locations">
          <SidebarRow label={MAC_NAME} icon={HardDrive} active={place === MAC} onClick={() => go(MAC)} />
          <SidebarRow label="Trash" icon={Trash2} active={place === "Trash"} onClick={() => go("Trash")} />
        </SidebarSection>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div data-window-drag className="flex h-[52px] shrink-0 items-center gap-3 px-3">
          <div className="flex overflow-hidden rounded-full bg-white/10">
            <NavButton label="Back" disabled={nav.index === 0} onClick={() => step(-1)}><ChevronLeft className="h-4 w-4" /></NavButton>
            <NavButton label="Forward" disabled={nav.index >= nav.stack.length - 1} onClick={() => step(1)}><ChevronRight className="h-4 w-4" /></NavButton>
          </div>
          <h2 className="min-w-0 flex-1 truncate text-[15px] font-semibold">{title}</h2>
          <div role="group" aria-label="View" className="flex rounded-full bg-white/10 p-0.5">
            <ViewButton label="Icon view" active={view === "grid"} onClick={() => setView("grid")}><LayoutGrid className="h-3.5 w-3.5" /></ViewButton>
            <ViewButton label="List view" active={view === "list"} onClick={() => setView("list")}><List className="h-3.5 w-3.5" /></ViewButton>
          </div>
          <label className="flex h-8 w-[160px] items-center gap-2 rounded-full bg-white/10 px-3 text-white/50 focus-within:ring-2 focus-within:ring-[#0a64d8]">
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label={`Search ${title}`} className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/40" />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto border-t border-white/10 bg-[#1e1e1e]" onClick={() => setSelected(null)}>
          {items.length === 0 ? (
            <div className="flex h-full items-center justify-center text-[15px] text-white/40">{emptyMessage}</div>
          ) : view === "grid" ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-x-2 gap-y-3 p-4">
              {items.map((item) => (
                <li key={item.id}><GridItem item={item} selected={selected === item.id} onSelect={() => setSelected(item.id)} /></li>
              ))}
            </ul>
          ) : (
            <ListView items={items} selected={selected} onSelect={setSelected} />
          )}
        </div>

        <footer className="flex h-7 shrink-0 items-center justify-center border-t border-white/10 text-[11px] text-white/50">
          {items.length} {items.length === 1 ? "item" : "items"}
        </footer>
      </div>
    </div>
  )
}

function SidebarSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="px-2 pb-1 text-[11px] font-semibold text-white/40">{label}</h3>
      <div className="flex flex-col gap-0.5">{children}</div>
    </section>
  )
}

function SidebarRow({ label, icon: Icon, active, onClick }: { label: string; icon: LucideIcon; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-current={active ? "page" : undefined} className={`flex h-7 items-center gap-2 rounded-md px-2 text-left transition-colors motion-reduce:transition-none ${ring} ${active ? "bg-white/15" : "hover:bg-white/5"}`}>
      <Icon className="h-4 w-4 shrink-0 text-[#3b9bff]" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </button>
  )
}

function NavButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={`flex h-8 w-9 items-center justify-center text-white/80 hover:bg-white/10 disabled:text-white/25 disabled:hover:bg-transparent ${ring}`}>
      {children}
    </button>
  )
}

function ViewButton({ label, active, onClick, children }: { label: string; active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} aria-pressed={active} onClick={onClick} className={`flex h-7 w-8 items-center justify-center rounded-full text-white/80 ${ring} ${active ? "bg-white/20" : "hover:bg-white/10"}`}>
      {children}
    </button>
  )
}

function itemHandlers(item: FinderItem, onSelect: () => void) {
  return {
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); onSelect() },
    onDoubleClick: () => item.open(),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); item.open() } },
  }
}

function GridItem({ item, selected, onSelect }: { item: FinderItem; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" {...itemHandlers(item, onSelect)} aria-label={`${item.name}, ${item.kind}`} className={`flex w-full flex-col items-center gap-1.5 rounded-lg p-1.5 ${ring}`}>
      <span className={`flex h-[60px] w-[72px] items-center justify-center rounded-lg ${selected ? "bg-white/15" : ""}`}><ItemGlyph icon={item.icon} size={52} /></span>
      <span className={`line-clamp-2 max-w-full break-words rounded px-1.5 py-px text-center text-[12px] leading-tight ${selected ? "bg-[#0a64d8] text-white" : "text-white/85"}`}>{item.name}</span>
    </button>
  )
}

function ListView({ items, selected, onSelect }: { items: FinderItem[]; selected: string | null; onSelect: (id: string) => void }) {
  return (
    <div role="table" aria-label="Items" className="px-2 py-1">
      <div role="row" className="grid grid-cols-[minmax(0,1fr)_130px_100px_56px] gap-2 border-b border-white/10 px-3 py-1.5 text-[11px] text-white/40">
        <span role="columnheader">Name</span><span role="columnheader">Kind</span><span role="columnheader">Date Modified</span><span role="columnheader" className="text-right">Stars</span>
      </div>
      {items.map((item, i) => {
        const on = selected === item.id
        return (
          <button key={item.id} type="button" role="row" {...itemHandlers(item, () => onSelect(item.id))} className={`grid w-full grid-cols-[minmax(0,1fr)_130px_100px_56px] items-center gap-2 rounded-md px-3 py-1 text-left ${ring} ${on ? "bg-[#0a64d8] text-white" : i % 2 ? "" : "bg-white/[0.04]"}`}>
            <span role="cell" className="flex min-w-0 items-center gap-2"><ItemGlyph icon={item.icon} size={20} /><span className="truncate">{item.name}</span></span>
            <span role="cell" className={`truncate ${on ? "text-white/80" : "text-white/50"}`}>{item.kind}</span>
            <span role="cell" className={`truncate ${on ? "text-white/80" : "text-white/50"}`}>{item.modified ? formatDate(item.modified) : "--"}</span>
            <span role="cell" className={`text-right ${on ? "text-white/80" : "text-white/50"}`}>{item.stars ?? "--"}</span>
          </button>
        )
      })}
    </div>
  )
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function ItemGlyph({ icon, size }: { icon: ItemIcon; size: number }) {
  if (icon.type === "app") return <div style={{ width: size, height: size }}><AppIcon id={icon.id} /></div>
  if (icon.type === "folder") return <FolderIcon glyph={GLYPHS[icon.glyph]} size={size} />
  if (icon.type === "file") return <FileGlyph ext={icon.ext} size={size} />
  const small = size < 32
  return (
    <span style={{ width: size, height: size }} className="flex flex-col items-center justify-center rounded-[22%] bg-gradient-to-b from-[#3a3a3c] to-[#1c1c1e] text-white ring-1 ring-white/15">
      <Github style={{ width: size * 0.5, height: size * 0.5 }} aria-hidden="true" />
      {icon.label && !small && <span className="mt-0.5 max-w-full truncate px-1 text-[9px] leading-none text-white/60">{icon.label}</span>}
    </span>
  )
}

function FileGlyph({ ext, size }: { ext: string; size: number }) {
  return (
    <span style={{ width: size * 0.74, height: size }} className="relative flex items-end justify-center rounded-[4px] bg-gradient-to-b from-[#f2f2f2] to-[#d6d6d6] pb-[8%] shadow-sm">
      <span className="font-bold leading-none text-[#4c5cf0]" style={{ fontSize: Math.max(7, size * 0.17) }}>{ext}</span>
    </span>
  )
}
