"use client"

import { useEffect, useState } from "react"
import { Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Moon, Navigation, Sun, X, type LucideIcon } from "lucide-react"
import { profile } from "@/lib/portfolio"

interface Hour { label: string; temp: number; code: number; isDay: boolean }
interface Forecast { temp: number; code: number; isDay: boolean; high: number; low: number; hours: Hour[] }

// WMO weather interpretation codes, grouped the way Weather.app labels them.
const CONDITIONS: { max: number; label: string; day: LucideIcon; night: LucideIcon }[] = [
  { max: 0, label: "Clear", day: Sun, night: Moon },
  { max: 2, label: "Mostly Clear", day: CloudSun, night: CloudMoon },
  { max: 3, label: "Cloudy", day: Cloud, night: Cloud },
  { max: 48, label: "Foggy", day: CloudFog, night: CloudFog },
  { max: 67, label: "Rain", day: CloudRain, night: CloudRain },
  { max: 77, label: "Snow", day: CloudSnow, night: CloudSnow },
  { max: 82, label: "Showers", day: CloudRain, night: CloudRain },
  { max: 86, label: "Snow Showers", day: CloudSnow, night: CloudSnow },
  { max: 99, label: "Thunderstorm", day: CloudLightning, night: CloudLightning },
]
export const condition = (code: number) => CONDITIONS.find((c) => code <= c.max) ?? CONDITIONS[2]

const numbers = (v: unknown): number[] | null => (Array.isArray(v) && v.every((n) => typeof n === "number") ? v : null)

function parseForecast(json: unknown): Forecast | null {
  const j = json as { current?: Record<string, unknown>; hourly?: Record<string, unknown>; daily?: Record<string, unknown> }
  const time = j.hourly?.time
  const temps = numbers(j.hourly?.temperature_2m)
  const codes = numbers(j.hourly?.weather_code)
  const days = numbers(j.hourly?.is_day)
  const highs = numbers(j.daily?.temperature_2m_max)
  const lows = numbers(j.daily?.temperature_2m_min)
  const { temperature_2m: temp, weather_code: code, is_day: isDay, time: now } = j.current ?? {}
  if (!Array.isArray(time) || !temps || !codes || !days || !highs?.length || !lows?.length) return null
  if (temps.length !== time.length || codes.length !== time.length || days.length !== time.length) return null
  if (typeof temp !== "number" || typeof code !== "number" || typeof now !== "string") return null

  const start = time.findIndex((t) => typeof t === "string" && t > now)
  if (start < 0) return null
  const hours = time.slice(start, start + 6).map((t, k) => {
    const i = start + k
    const hour = Number(String(t).slice(11, 13))
    return { label: `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`, temp: temps[i], code: codes[i], isDay: days[i] === 1 }
  })
  return { temp, code, isDay: isDay === 1, high: highs[0], low: lows[0], hours }
}

export function useForecast() {
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const { lat, lon } = profile.location
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2`
    const controller = new AbortController()
    const load = () =>
      fetch(url, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          const parsed = json ? parseForecast(json) : null
          if (parsed) setForecast(parsed)
          setFailed(!parsed)
        })
        .catch((error) => { if (error?.name !== "AbortError") setFailed(true) })
    load()
    const interval = setInterval(load, 30 * 60_000)
    return () => { controller.abort(); clearInterval(interval) }
  }, [])

  return { forecast, failed }
}

export default function WeatherWidget({ onClose }: { onClose: () => void }) {
  const { forecast, failed } = useForecast()

  const now = forecast ? condition(forecast.code) : null
  const NowIcon = now && forecast ? (forecast.isDay ? now.day : now.night) : Sun

  return (
    <div className="group relative w-[346px] h-[150px] widget-glass widget-drag-handle cursor-move px-4 py-3 !bg-[linear-gradient(180deg,rgba(76,104,186,0.55),rgba(104,112,190,0.5))]">
      <button
        className="absolute -top-2 -left-2 z-10 w-5 h-5 rounded-full bg-gray-200/90 text-gray-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onClose() }}
        aria-label="Remove weather widget"
      >
        <X size={11} strokeWidth={2.5} />
      </button>

      <div className="flex items-start justify-between">
        <div>
          <p className="flex items-center gap-1 text-[13px] font-semibold leading-none">
            {profile.location.label.split(",")[0]} <Navigation size={11} className="fill-white" aria-hidden="true" />
          </p>
          <p className="mt-1 text-[30px] font-light leading-none tabular-nums">{forecast ? `${Math.round(forecast.temp)}°` : "--°"}</p>
        </div>
        <div className="flex flex-col items-end">
          <NowIcon size={20} strokeWidth={1.6} aria-hidden="true" />
          <p className="mt-1 text-[12px] font-semibold leading-tight">{now?.label ?? (failed ? "Unavailable" : "Loading…")}</p>
          {forecast && (
            <p className="text-[11px] font-medium text-white/85 tabular-nums">
              H:{Math.round(forecast.high)}° L:{Math.round(forecast.low)}°
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-6 text-center">
        {(forecast?.hours ?? []).map((h) => {
          const c = condition(h.code)
          const Icon = h.isDay ? c.day : c.night
          return (
            <div key={h.label} className="flex flex-col items-center gap-1.5">
              <span className="text-[10px] font-semibold text-white/85">{h.label}</span>
              <Icon size={15} strokeWidth={1.6} aria-label={c.label} />
              <span className="text-[11px] font-semibold tabular-nums">{Math.round(h.temp)}°</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
