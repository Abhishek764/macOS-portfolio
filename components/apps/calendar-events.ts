export const EVENTS_KEY = "os:calendar:events"
export const EVENTS_CHANGED = "os:calendar:changed"

export const COLORS = {
  red: "#ff453a",
  orange: "#ff9f0a",
  green: "#32d74b",
  blue: "#0a84ff",
  purple: "#bf5af2",
} as const
export type EventColor = keyof typeof COLORS

export type CalEvent = {
  id: string
  title: string
  date: string // YYYY-MM-DD, local
  time: string | null // HH:MM, null for all-day
  color: EventColor
}

export function toKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function isEvent(v: unknown): v is CalEvent {
  if (!v || typeof v !== "object") return false
  const e = v as Record<string, unknown>
  return (
    typeof e.id === "string" &&
    typeof e.title === "string" &&
    typeof e.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
    (e.time === null || (typeof e.time === "string" && /^\d{2}:\d{2}$/.test(e.time))) &&
    typeof e.color === "string" &&
    e.color in COLORS
  )
}

export function readEvents(): CalEvent[] {
  if (typeof window === "undefined") return []
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(EVENTS_KEY) ?? "[]")
    return Array.isArray(parsed) ? parsed.filter(isEvent) : []
  } catch {
    return []
  }
}

export function writeEvents(events: CalEvent[]): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(EVENTS_KEY, JSON.stringify(events))
    window.dispatchEvent(new Event(EVENTS_CHANGED))
  } catch {
    /* storage full or blocked: keep in-memory state only */
  }
}

/** All-day events first, then by start time. */
export function sortEvents(list: CalEvent[]): CalEvent[] {
  return [...list].sort((a, b) => (a.time ?? "").localeCompare(b.time ?? "") || a.title.localeCompare(b.title))
}

export function eventsOn(date: Date | string): CalEvent[] {
  const key = typeof date === "string" ? date : toKey(date)
  return sortEvents(readEvents().filter((e) => e.date === key))
}
