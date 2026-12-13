"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react"
import type { AppProps } from "@/lib/os"
import {
  COLORS,
  EVENTS_CHANGED,
  EVENTS_KEY,
  readEvents,
  sortEvents,
  toKey,
  writeEvents,
  type CalEvent,
  type EventColor,
} from "./calendar-events"

type View = "day" | "week" | "month" | "year"
const VIEWS: View[] = ["day", "week", "month", "year"]
const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
const HOUR_PX = 48
const RING = "outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]"

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const monthName = (d: Date, style: "long" | "short" = "long") => d.toLocaleString("en-US", { month: style })
const longDate = (d: Date) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })

function parseKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d)
}

function fmtTime(t: string): string {
  const [h, m] = t.split(":").map(Number)
  const hour = h % 12 || 12
  return `${hour}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`
}

function monthCells(year: number, month: number): Date[] {
  const first = new Date(year, month, 1)
  return Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - first.getDay() + i))
}

function newEvent(date: Date): CalEvent {
  return { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, title: "", date: toKey(date), time: "09:00", color: "red" }
}

function DayNumber({ date, today, label }: { date: Date; today: boolean; label?: string }) {
  return (
    <span
      className={`inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full px-1 text-[12px] font-semibold ${
        today ? "bg-[#ff3b30] text-white" : ""
      }`}
    >
      {label ?? date.getDate()}
    </span>
  )
}

function EventChip({ ev, onOpen }: { ev: CalEvent; onOpen: (e: CalEvent) => void }) {
  const color = COLORS[ev.color]
  if (ev.time === null) {
    return (
      <button
        type="button"
        onClick={() => onOpen(ev)}
        style={{ backgroundColor: color }}
        className={`relative z-10 block w-full truncate rounded-[4px] px-1.5 py-px text-left text-[11px] font-semibold text-white ${RING}`}
      >
        {ev.title || "Untitled"}
      </button>
    )
  }
  return (
    <button
      type="button"
      onClick={() => onOpen(ev)}
      className={`relative z-10 flex w-full items-center gap-1 rounded-[4px] px-1 py-px text-left text-[11px] hover:bg-white/10 ${RING}`}
    >
      <span className="h-[6px] w-[6px] shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span className="min-w-0 flex-1 truncate font-semibold">{ev.title || "Untitled"}</span>
      <span className="shrink-0 text-white/50">{fmtTime(ev.time)}</span>
    </button>
  )
}

type Common = { events: CalEvent[]; today: string; onOpen: (e: CalEvent) => void; onAdd: (d: Date) => void }

function MonthView({ cursor, events, today, onOpen, onAdd }: Common & { cursor: Date }) {
  const cells = monthCells(cursor.getFullYear(), cursor.getMonth())
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-7 border-b border-white/10 bg-[#232323]">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1.5 text-center text-[10px] font-medium tracking-wide text-white/50">
            {w}
          </div>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6">
        {cells.map((d, i) => {
          const key = toKey(d)
          const list = sortEvents(events.filter((e) => e.date === key))
          const outside = d.getMonth() !== cursor.getMonth()
          return (
            <div key={key} className={`relative min-h-0 overflow-hidden border-white/10 ${i % 7 < 6 ? "border-r" : ""} ${i < 35 ? "border-b" : ""}`}>
              <button type="button" aria-label={`Add event on ${longDate(d)}`} onClick={() => onAdd(d)} className={`absolute inset-0 hover:bg-white/[0.03] ${RING} focus-visible:ring-inset`} />
              <div className={`pointer-events-none relative flex flex-col gap-px px-1 pt-1 ${outside ? "text-white/30" : "text-white"}`}>
                <div className="flex justify-end pr-0.5">
                  <DayNumber date={d} today={key === today} label={d.getDate() === 1 ? `${monthName(d, "short")} 1` : undefined} />
                </div>
                <div className="pointer-events-auto flex flex-col gap-px text-white">
                  {list.slice(0, 2).map((ev) => (
                    <EventChip key={ev.id} ev={ev} onOpen={onOpen} />
                  ))}
                  {list.length > 2 && <span className="px-1 text-[11px] text-white/50">+{list.length - 2} more</span>}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TimeGrid({ days, events, today, onOpen, onAdd }: Common & { days: Date[] }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 7.5 * HOUR_PX
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  const cols = { gridTemplateColumns: `52px repeat(${days.length}, minmax(0, 1fr))` }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid border-b border-white/10 bg-[#232323]" style={cols}>
        <div />
        {days.map((d) => (
          <div key={toKey(d)} className="flex items-center justify-center gap-1.5 border-l border-white/10 py-1.5 text-[11px] text-white/60">
            {WEEKDAYS[d.getDay()]}
            <DayNumber date={d} today={toKey(d) === today} />
          </div>
        ))}
      </div>
      <div className="grid border-b border-white/10" style={cols}>
        <div className="pr-1.5 pt-1 text-right text-[10px] text-white/40">all-day</div>
        {days.map((d) => (
          <div key={toKey(d)} className="flex min-h-[26px] flex-col gap-px border-l border-white/10 p-0.5">
            {events.filter((e) => e.date === toKey(d) && e.time === null).map((ev) => (
              <EventChip key={ev.id} ev={ev} onOpen={onOpen} />
            ))}
          </div>
        ))}
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative grid" style={{ ...cols, height: 24 * HOUR_PX }}>
          <div className="relative">
            {Array.from({ length: 23 }, (_, i) => (
              <span key={i} className="absolute right-1.5 -translate-y-1/2 text-[10px] text-white/40" style={{ top: (i + 1) * HOUR_PX }}>
                {fmtTime(`${i + 1}:00`)}
              </span>
            ))}
          </div>
          {days.map((d) => {
            const key = toKey(d)
            return (
              <div key={key} className="relative border-l border-white/10">
                {Array.from({ length: 24 }, (_, h) => (
                  <button
                    key={h}
                    type="button"
                    aria-label={`Add event ${longDate(d)} at ${fmtTime(`${h}:00`)}`}
                    onClick={() => onAdd(new Date(d.getFullYear(), d.getMonth(), d.getDate(), h))}
                    className={`block w-full border-b border-white/10 hover:bg-white/[0.03] ${RING} focus-visible:ring-inset`}
                    style={{ height: HOUR_PX }}
                  />
                ))}
                {events.filter((e) => e.date === key && e.time !== null).map((ev) => {
                  const [h, m] = ev.time!.split(":").map(Number)
                  const color = COLORS[ev.color]
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onOpen(ev)}
                      style={{ top: (h + m / 60) * HOUR_PX + 1, height: HOUR_PX / 2 - 2, backgroundColor: `${color}33`, borderLeft: `3px solid ${color}` }}
                      className={`absolute inset-x-0.5 overflow-hidden rounded-[4px] px-1.5 text-left text-[11px] leading-[20px] ${RING}`}
                    >
                      <span className="font-semibold">{ev.title || "Untitled"}</span> <span className="text-white/60">{fmtTime(ev.time!)}</span>
                    </button>
                  )
                })}
                {now && toKey(now) === key && (
                  <div className="pointer-events-none absolute inset-x-0 h-px bg-[#ff3b30]" style={{ top: (now.getHours() + now.getMinutes() / 60) * HOUR_PX }} />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function YearView({ year, today, onPick }: { year: number; today: string; onPick: (d: Date) => void }) {
  return (
    <div className="grid min-h-0 flex-1 grid-cols-4 gap-x-5 gap-y-3 overflow-y-auto p-4">
      {Array.from({ length: 12 }, (_, m) => {
        const first = new Date(year, m, 1)
        const isCurrent = toKey(first).slice(0, 7) === today.slice(0, 7)
        return (
          <div key={m}>
            <button
              type="button"
              onClick={() => onPick(first)}
              aria-label={`Open ${monthName(first)} ${year}`}
              className={`mb-1 rounded px-1 text-[14px] font-semibold hover:bg-white/10 ${isCurrent ? "text-[#ff453a]" : ""} ${RING}`}
            >
              {monthName(first)}
            </button>
            <div className="grid grid-cols-7 text-center text-[10px] leading-[18px] text-white/80">
              {["S", "M", "T", "W", "T", "F", "S"].map((w, i) => (
                <span key={i} className="text-white/40">{w}</span>
              ))}
              {monthCells(year, m).filter((d, i) => i < 35 || d.getMonth() === m).map((d) => {
                const inMonth = d.getMonth() === m
                const isToday = toKey(d) === today
                return (
                  <span key={toKey(d)} className={`mx-auto inline-flex h-[18px] w-[18px] items-center justify-center rounded-full ${isToday ? "bg-[#ff3b30] font-semibold text-white" : ""}`}>
                    {inMonth ? d.getDate() : ""}
                  </span>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function SearchResults({ results, query, onOpen }: { results: CalEvent[]; query: string; onOpen: (e: CalEvent) => void }) {
  if (!results.length) return <div className="flex flex-1 items-center justify-center text-[13px] text-white/40">No events match &ldquo;{query}&rdquo;</div>
  return (
    <ul className="min-h-0 flex-1 divide-y divide-white/10 overflow-y-auto">
      {results.map((ev) => (
        <li key={ev.id}>
          <button type="button" onClick={() => onOpen(ev)} className={`flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-white/5 ${RING} focus-visible:ring-inset`}>
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: COLORS[ev.color] }} />
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{ev.title || "Untitled"}</span>
            <span className="shrink-0 text-[12px] text-white/50">
              {parseKey(ev.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}, {ev.time ? fmtTime(ev.time) : "all-day"}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function EventEditor({ initial, isNew, onSave, onDelete, onClose }: { initial: CalEvent; isNew: boolean; onSave: (e: CalEvent) => void; onDelete: () => void; onClose: () => void }) {
  const [ev, setEv] = useState(initial)
  const titleRef = useRef<HTMLInputElement>(null)
  useEffect(() => titleRef.current?.focus(), [])
  const field = "w-full rounded-md border border-white/10 bg-white/[0.07] px-2 py-1 text-[13px] text-white [color-scheme:dark]"
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <form
        role="dialog"
        aria-label={isNew ? "New event" : "Edit event"}
        onSubmit={(e) => {
          e.preventDefault()
          if (ev.title.trim() && ev.date) onSave({ ...ev, title: ev.title.trim() })
        }}
        className="w-[300px] space-y-3 rounded-xl border border-white/15 bg-[#2b2b2b] p-4 shadow-2xl"
      >
        <input ref={titleRef} aria-label="Title" placeholder="New Event" value={ev.title} onChange={(e) => setEv({ ...ev, title: e.target.value })} className={`${field} ${RING} text-[15px] font-semibold`} />
        <label className="flex items-center justify-between gap-3 text-[12px] text-white/60">
          Date
          <input type="date" required value={ev.date} onChange={(e) => setEv({ ...ev, date: e.target.value })} className={`${field} w-auto ${RING}`} />
        </label>
        <label className="flex items-center justify-between gap-3 text-[12px] text-white/60">
          All-day
          <input type="checkbox" checked={ev.time === null} onChange={(e) => setEv({ ...ev, time: e.target.checked ? null : "09:00" })} className={`h-4 w-4 accent-[#0a84ff] ${RING}`} />
        </label>
        {ev.time !== null && (
          <label className="flex items-center justify-between gap-3 text-[12px] text-white/60">
            Starts
            <input type="time" required value={ev.time} onChange={(e) => setEv({ ...ev, time: e.target.value })} className={`${field} w-auto ${RING}`} />
          </label>
        )}
        <div role="radiogroup" aria-label="Color" className="flex items-center justify-between text-[12px] text-white/60">
          Color
          <div className="flex gap-2">
            {(Object.keys(COLORS) as EventColor[]).map((c) => (
              <button key={c} type="button" role="radio" aria-checked={ev.color === c} aria-label={c} onClick={() => setEv({ ...ev, color: c })} style={{ backgroundColor: COLORS[c] }} className={`h-5 w-5 rounded-full ${RING} ${ev.color === c ? "ring-2 ring-white ring-offset-2 ring-offset-[#2b2b2b]" : ""}`} />
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 pt-1">
          {!isNew && (
            <button type="button" onClick={onDelete} className={`rounded-md px-2.5 py-1 text-[13px] text-[#ff453a] hover:bg-white/10 ${RING}`}>
              Delete
            </button>
          )}
          <span className="flex-1" />
          <button type="button" onClick={onClose} className={`rounded-md bg-white/10 px-3 py-1 text-[13px] hover:bg-white/15 ${RING}`}>
            Cancel
          </button>
          <button type="submit" disabled={!ev.title.trim()} className={`rounded-md bg-[#0a64d8] px-3 py-1 text-[13px] font-medium hover:bg-[#0b72f5] disabled:opacity-40 ${RING}`}>
            {isNew ? "Add" : "Save"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default function CalendarApp({ arg }: AppProps) {
  void arg
  const [view, setView] = useState<View>("month")
  const [cursor, setCursor] = useState(() => new Date())
  const [events, setEvents] = useState<CalEvent[]>([])
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState<{ ev: CalEvent; isNew: boolean } | null>(null)

  useEffect(() => {
    const load = () => setEvents(readEvents())
    load()
    const onStorage = (e: StorageEvent) => e.key === EVENTS_KEY && load()
    window.addEventListener(EVENTS_CHANGED, load)
    window.addEventListener("storage", onStorage)
    return () => {
      window.removeEventListener(EVENTS_CHANGED, load)
      window.removeEventListener("storage", onStorage)
    }
  }, [])

  const today = toKey(new Date())
  const q = query.trim().toLowerCase()
  const results = useMemo(
    () => (q ? events.filter((e) => e.title.toLowerCase().includes(q)).sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? "")) : []),
    [events, q],
  )

  const step = (dir: 1 | -1) =>
    setCursor((c) => {
      if (view === "day") return addDays(c, dir)
      if (view === "week") return addDays(c, 7 * dir)
      if (view === "month") return new Date(c.getFullYear(), c.getMonth() + dir, 1)
      return new Date(c.getFullYear() + dir, c.getMonth(), 1)
    })

  const openNew = useCallback((d: Date) => setEditing({ ev: { ...newEvent(d), time: d.getHours() ? `${String(d.getHours()).padStart(2, "0")}:00` : "09:00" }, isNew: true }), [])
  const openEdit = useCallback((ev: CalEvent) => setEditing({ ev, isNew: false }), [])

  const save = (ev: CalEvent) => {
    const next = events.some((e) => e.id === ev.id) ? events.map((e) => (e.id === ev.id ? ev : e)) : [...events, ev]
    setEvents(next)
    writeEvents(next)
    setEditing(null)
  }
  const remove = (id: string) => {
    const next = events.filter((e) => e.id !== id)
    setEvents(next)
    writeEvents(next)
    setEditing(null)
  }

  const weekStart = addDays(cursor, -cursor.getDay())
  const common = { events, today, onOpen: openEdit, onAdd: openNew }
  const btn = `flex h-7 items-center justify-center rounded-md px-2 text-[13px] text-white/80 hover:bg-white/10 ${RING}`

  return (
    <div className="relative flex h-full flex-col bg-[#1c1c1e] text-[13px] text-white">
      <div data-window-drag className="flex h-[52px] shrink-0 items-center gap-3 pl-[78px] pr-3">
        <h1 className="w-[150px] shrink-0 truncate text-[17px]">
          {view === "year" ? (
            <span className="font-bold">{cursor.getFullYear()}</span>
          ) : (
            <>
              <span className="font-bold">{monthName(cursor)}</span> <span className="font-light text-white/60">{cursor.getFullYear()}</span>
            </>
          )}
        </h1>
        <div className="flex-1" />
        <div role="group" aria-label="View" className="flex rounded-lg bg-white/[0.08] p-0.5">
          {VIEWS.map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-md px-3 py-0.5 text-[12px] font-medium capitalize ${RING} ${view === v ? "bg-white/20 text-white" : "text-white/60 hover:text-white"}`}>
              {v}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="flex items-center">
          <button type="button" aria-label="Previous" onClick={() => step(-1)} className={btn}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" onClick={() => setCursor(new Date())} className={`${btn} font-semibold`}>
            Today
          </button>
          <button type="button" aria-label="Next" onClick={() => step(1)} className={btn}>
            <ChevronRight size={16} />
          </button>
        </div>
        <button type="button" aria-label="Add event" onClick={() => openNew(view === "year" || view === "month" ? new Date() : cursor)} className={btn}>
          <Plus size={17} />
        </button>
        <label className="relative">
          <span className="sr-only">Search events</span>
          <Search size={13} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-white/40" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className={`h-7 w-[110px] rounded-md bg-white/[0.08] pl-7 pr-6 text-[13px] text-white placeholder:text-white/40 ${RING}`} />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className={`absolute right-1 top-1/2 -translate-y-1/2 rounded-full text-white/50 hover:text-white ${RING}`}>
              <X size={13} />
            </button>
          )}
        </label>
      </div>
      <div className="flex min-h-0 flex-1 flex-col border-t border-white/10 bg-[#1c1c1e]">
        {q ? (
          <SearchResults results={results} query={query.trim()} onOpen={openEdit} />
        ) : view === "month" ? (
          <MonthView cursor={cursor} {...common} />
        ) : view === "week" ? (
          <TimeGrid days={Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))} {...common} />
        ) : view === "day" ? (
          <TimeGrid days={[cursor]} {...common} />
        ) : (
          <YearView
            year={cursor.getFullYear()}
            today={today}
            onPick={(d) => {
              setCursor(d)
              setView("month")
            }}
          />
        )}
      </div>
      {editing && <EventEditor key={editing.ev.id} initial={editing.ev} isNew={editing.isNew} onSave={save} onDelete={() => remove(editing.ev.id)} onClose={() => setEditing(null)} />}
    </div>
  )
}
