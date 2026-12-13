"use client"

import { useEffect, useState } from "react"
import { profile } from "@/lib/portfolio"

function offsetLabel(timeZone: string, date: Date) {
  const part = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName")?.value
  return part ? `(${part})` : ""
}

/** Visitor-facing local time where the owner lives, e.g. "03:28:34 PM (GMT+05:30) Patna, India". */
export default function LiveClock() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const interval = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const { timeZone, label } = profile.location
  return (
    <p className="fixed top-6 left-8 z-40 hidden sm:flex gap-3 text-[13px] text-neutral-700 dark:text-neutral-300 tabular-nums transition-opacity duration-500" style={{ opacity: now ? 1 : 0 }}>
      {now && (
        <>
          <span>{now.toLocaleTimeString("en-US", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
          <span>{offsetLabel(timeZone, now)}</span>
          <span>{label}</span>
        </>
      )}
    </p>
  )
}
