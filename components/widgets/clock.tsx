"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"

const NUMERALS = Array.from({ length: 12 }, (_, i) => i + 1)
const TICKS = Array.from({ length: 60 }, (_, i) => i)

function Hand({ angle, length, width, color }: { angle: number; length: number; width: number; color: string }) {
  return (
    <line
      x1="50" y1="50" x2="50" y2={50 - length}
      stroke={color} strokeWidth={width} strokeLinecap="round"
      transform={`rotate(${angle} 50 50)`}
    />
  )
}

export function useNow(everyMs = 1000) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), everyMs)
    return () => clearInterval(interval)
  }, [everyMs])
  return now
}

/** An analog face; `light` draws the daytime white dial. */
export function ClockFace({ time, light = false, className }: { time: Date; light?: boolean; className?: string }) {
  const seconds = time.getSeconds()
  const minutes = time.getMinutes()
  const hours = time.getHours() % 12
  const ink = light ? "#1c1c1e" : "white"
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={time.toLocaleTimeString("en-US")}>
      {light && <circle cx="50" cy="50" r="49" fill="white" />}
      {TICKS.map((i) => (
        <line
          key={i}
          x1="50" y1={i % 5 === 0 ? 3 : 3.5} x2="50" y2={i % 5 === 0 ? 9 : 6.5}
          stroke={ink} strokeOpacity={i % 5 === 0 ? 0.95 : 0.5}
          strokeWidth={i % 5 === 0 ? 1.4 : 0.6} strokeLinecap="round"
          transform={`rotate(${i * 6} 50 50)`}
        />
      ))}
      {NUMERALS.map((n) => {
        const a = (n * 30 * Math.PI) / 180
        return (
          <text
            key={n}
            x={50 + 31 * Math.sin(a)} y={50 - 31 * Math.cos(a)}
            textAnchor="middle" dominantBaseline="central"
            fill={ink} fontSize="10" fontWeight="600"
          >
            {n}
          </text>
        )
      })}
      <Hand angle={hours * 30 + minutes * 0.5} length={24} width={3.2} color={ink} />
      <Hand angle={minutes * 6 + seconds * 0.1} length={36} width={2.2} color={ink} />
      <Hand angle={seconds * 6} length={40} width={0.9} color="#f59e0b" />
      <circle cx="50" cy="50" r="2.4" fill="#f59e0b" stroke={ink} strokeWidth="0.8" />
    </svg>
  )
}

export default function ClockWidget({ onClose }: { onClose: () => void }) {
  const now = useNow()

  return (
    <div className="group relative w-[150px] h-[150px] widget-glass widget-drag-handle cursor-move p-2">
      <button
        className="absolute -top-2 -left-2 z-10 w-5 h-5 rounded-full bg-gray-200/90 text-gray-700 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onClose() }}
        aria-label="Remove clock widget"
      >
        <X size={11} strokeWidth={2.5} />
      </button>

      <ClockFace time={now} className="w-full h-full" />
    </div>
  )
}
