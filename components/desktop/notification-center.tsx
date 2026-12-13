"use client"

import { useEffect, useState } from "react"
import { Navigation, Sun } from "lucide-react"
import { ClockFace, useNow } from "@/components/widgets/clock"
import { condition, useForecast } from "@/components/widgets/weather"
import { COLORS, EVENTS_CHANGED, eventsOn, toKey, type CalEvent } from "@/components/apps/calendar-events"
import { openApp } from "@/lib/os"
import { profile } from "@/lib/portfolio"

const CITIES = [
  { name: "Cupertino", zone: "America/Los_Angeles" },
  { name: "Tokyo", zone: "Asia/Tokyo" },
  { name: "Sydney", zone: "Australia/Sydney" },
  { name: "Paris", zone: "Europe/Paris" },
]

const wallTime = (now: Date, zone?: string) => new Date(now.toLocaleString("en-US", zone ? { timeZone: zone } : undefined))

function offsetLabel(minutes: number) {
  if (minutes === 0) return "Same time"
  const sign = minutes > 0 ? "+" : "-"
  const abs = Math.abs(minutes)
  const m = abs % 60
  return `${sign}${Math.floor(abs / 60)}${m ? `:${String(m).padStart(2, "0")}` : ""}`
}

function dayLabel(there: Date, here: Date) {
  const d = Math.round((new Date(there.toDateString()).getTime() - new Date(here.toDateString()).getTime()) / 86_400_000)
  return d === 0 ? "Today" : d > 0 ? "Tomorrow" : "Yesterday"
}

const card = "rounded-[22px] border border-white/15 bg-[rgba(44,38,58,0.5)] p-3.5 text-white shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur-2xl"

function TodayCard({ now }: { now: Date }) {
  const [events, setEvents] = useState<CalEvent[]>([])
  const day = toKey(now)

  useEffect(() => {
    const load = () => setEvents(eventsOn(day))
    load()
    window.addEventListener(EVENTS_CHANGED, load)
    window.addEventListener("storage", load)
    return () => {
      window.removeEventListener(EVENTS_CHANGED, load)
      window.removeEventListener("storage", load)
    }
  }, [day])

  return (
    <button onClick={() => openApp("calendar")} className={`${card} flex h-[150px] flex-col text-left hover:bg-[rgba(56,48,72,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70`}>
      <span className="text-[12px] font-bold text-[#ff6961]">{now.toLocaleDateString("en-US", { weekday: "long" })}</span>
      <span className="text-[34px] font-light leading-none tabular-nums">{now.getDate()}</span>
      <span className="mt-auto space-y-1">
        {events.length === 0 && <span className="block text-[12px] text-white/70">No events today</span>}
        {events.slice(0, 3).map((e) => (
          <span key={e.id} className="flex items-center gap-1.5 text-[12px]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: COLORS[e.color] }} aria-hidden />
            <span className="truncate"><span className="tabular-nums text-white/75">{e.time ?? "All day"}</span> {e.title}</span>
          </span>
        ))}
      </span>
    </button>
  )
}

function WeatherCard() {
  const { forecast, failed } = useForecast()
  const c = forecast ? condition(forecast.code) : null
  const Icon = c && forecast ? (forecast.isDay ? c.day : c.night) : Sun
  return (
    <div className={`${card} h-[150px] !bg-[linear-gradient(180deg,rgba(56,108,200,0.94),rgba(88,132,214,0.9))]`}>
      <p className="flex items-center gap-1 text-[13px] font-semibold">
        {profile.location.label.split(",")[0]} <Navigation size={11} className="fill-white" aria-hidden />
      </p>
      <p className="text-[34px] font-light leading-tight tabular-nums">{forecast ? `${Math.round(forecast.temp)}°` : "--°"}</p>
      <Icon size={16} strokeWidth={1.8} aria-hidden />
      <p className="mt-1 text-[12px] font-semibold">{c?.label ?? (failed ? "Unavailable" : "Loading…")}</p>
      {forecast && <p className="text-[11px] font-medium tabular-nums text-white/85">H:{Math.round(forecast.high)}° L:{Math.round(forecast.low)}°</p>}
    </div>
  )
}

function WorldClocks({ now }: { now: Date }) {
  const here = wallTime(now)
  return (
    <div className={`${card} col-span-2 grid grid-cols-4 gap-2`}>
      {CITIES.map((city) => {
        const there = wallTime(now, city.zone)
        const hour = there.getHours()
        const minutes = Math.round((there.getTime() - here.getTime()) / 1_800_000) * 30
        return (
          <div key={city.name} className="flex flex-col items-center text-center">
            <ClockFace time={there} light={hour >= 6 && hour < 18} className="h-[62px] w-[62px] rounded-full bg-black/25" />
            <span className="mt-1.5 text-[12px] font-semibold">{city.name}</span>
            <span className="text-[10px] leading-tight text-white/70">{dayLabel(there, here)}</span>
            <span className="text-[10px] leading-tight tabular-nums text-white/70">{offsetLabel(minutes)}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function NotificationCenter({ onClose }: { onClose: () => void }) {
  const now = useNow(1000)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-label="Notification Center"
      className="panel-enter fixed right-3 top-[34px] z-[55] grid w-[344px] grid-cols-2 gap-3 [text-shadow:none]"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <TodayCard now={now} />
      <WeatherCard />
      <WorldClocks now={now} />
    </div>
  )
}
