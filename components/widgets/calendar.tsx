"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"]

function monthCells(year: number, month: number): (number | null)[] {
  const leading = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  return [
    ...Array<null>(leading).fill(null),
    ...Array.from({ length: days }, (_, i) => i + 1),
  ]
}

export default function CalendarWidget({ onClose }: { onClose: () => void }) {
  const [today, setToday] = useState(new Date())

  useEffect(() => {
    const interval = setInterval(() => setToday(new Date()), 60_000)
    return () => clearInterval(interval)
  }, [])

  const cells = monthCells(today.getFullYear(), today.getMonth())
  const monthName = today.toLocaleDateString("en-US", { month: "long" }).toUpperCase()

  return (
    <div className="group relative w-[180px] h-[150px] widget-glass widget-drag-handle cursor-move px-3 pt-2.5 pb-2">
      <button
        className="absolute -top-2 -left-2 z-10 w-5 h-5 rounded-full bg-gray-200/90 text-gray-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onClose() }}
        aria-label="Remove calendar widget"
      >
        <X size={11} strokeWidth={2.5} />
      </button>

      <p className="text-[11px] font-semibold tracking-wide text-[#ff4f45] leading-none mb-1.5">{monthName}</p>
      <div className="grid grid-cols-7 gap-y-[1px] text-center text-[8.5px] font-semibold tabular-nums">
        {WEEKDAYS.map((d, i) => (
          <span key={`wd-${i}`} className="text-white/55 leading-[14px]">{d}</span>
        ))}
        {cells.map((day, i) => (
          <span key={i} className="leading-[14px] flex items-center justify-center">
            {day === today.getDate() ? (
              <span className="w-[14px] h-[14px] rounded-full bg-[#ff3b30] text-white flex items-center justify-center">{day}</span>
            ) : (
              <span className="text-white">{day ?? ""}</span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}
