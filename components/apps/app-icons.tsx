"use client"

import { useEffect, useId, useState } from "react"
import { Gamepad2 } from "lucide-react"
import FolderIcon from "@/components/desktop/folder-icon"
import type { DockAppId } from "@/lib/os"

const SQUIRCLE = "M14 2h36c6.6 0 12 5.4 12 12v36c0 6.6-5.4 12-12 12H14C7.4 62 2 56.6 2 50V14C2 7.4 7.4 2 14 2z"

function Finder() {
  const g = useId()
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${g}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fd3ff" /><stop offset="1" stopColor="#1e8ef0" /></linearGradient>
        <linearGradient id={`${g}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f8fc" /><stop offset="1" stopColor="#c9d9ea" /></linearGradient>
        <clipPath id={`${g}c`}><path d={SQUIRCLE} /></clipPath>
      </defs>
      <g clipPath={`url(#${g}c)`}>
        <rect width="64" height="64" fill={`url(#${g}r)`} />
        <path d="M0 0h36c-4 10-6 20-5.5 30H27c-.6 6 .4 13 3.5 18-3 4.5-4 9-4.5 16H0z" fill={`url(#${g}l)`} />
      </g>
      <path d="M21 21v7M43 21v7" stroke="#0d2b4a" strokeWidth="3" strokeLinecap="round" />
      <path d="M17 41c9 7 21 7 30 0" stroke="#0d2b4a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function Safari() {
  const g = useId()
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={`${g}b`} cx="0.5" cy="0.35" r="0.7"><stop offset="0" stopColor="#5ec8ff" /><stop offset="1" stopColor="#1462d8" /></radialGradient>
      </defs>
      <path d={SQUIRCLE} fill="#f5f6f8" />
      <circle cx="32" cy="32" r="23" fill={`url(#${g}b)`} />
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} x1="32" y1="11" x2="32" y2={i % 6 === 0 ? 15 : 13} stroke="#fff" strokeWidth="1" opacity="0.8" transform={`rotate(${i * 15} 32 32)`} />
      ))}
      <path d="M32 32l13-13-9 17z" fill="#ff3b30" />
      <path d="M32 32L19 45l9-17z" fill="#fff" />
    </svg>
  )
}

function TextEdit() {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <path d={SQUIRCLE} fill="#fbfbf8" />
      <path d="M14 2h36c6.6 0 12 5.4 12 12v6H2v-6C2 7.4 7.4 2 14 2z" fill="#ffd13b" />
      {[30, 38, 46, 54].map((y) => (
        <line key={y} x1="9" y1={y} x2="55" y2={y} stroke="#d7d7d2" strokeWidth="1.6" />
      ))}
    </svg>
  )
}

function Calendar() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <path d={SQUIRCLE} fill="#fff" />
      <text x="32" y="19" textAnchor="middle" fontSize="9" fontWeight="700" fill="#ff3b30" fontFamily="system-ui, sans-serif">
        {now?.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase() ?? ""}
      </text>
      <text x="32" y="50" textAnchor="middle" fontSize="30" fontWeight="300" fill="#1d1d1f" fontFamily="system-ui, sans-serif">
        {now?.getDate() ?? ""}
      </text>
    </svg>
  )
}

function Music() {
  const g = useId()
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6680" /><stop offset="1" stopColor="#fa233b" /></linearGradient>
      </defs>
      <path d={SQUIRCLE} fill={`url(#${g})`} />
      <path d="M26 18l18-4v24" stroke="#fff" strokeWidth="3.4" fill="none" strokeLinejoin="round" />
      <path d="M26 18v26" stroke="#fff" strokeWidth="3.4" />
      <ellipse cx="21.5" cy="45" rx="5.5" ry="4.5" fill="#fff" />
      <ellipse cx="39.5" cy="39" rx="5.5" ry="4.5" fill="#fff" />
    </svg>
  )
}

const RASTER: Partial<Record<DockAppId, string>> = { terminal: "/icons/terminal.png", settings: "/icons/settings.png" }

/** The app's icon, filling its container. */
export default function AppIcon({ id }: { id: DockAppId }) {
  const src = RASTER[id]
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="h-full w-full object-cover" style={{ borderRadius: "22.5%" }} draggable={false} />
  }
  switch (id) {
    case "finder": return <Finder />
    case "safari": return <Safari />
    case "textedit": return <TextEdit />
    case "calendar": return <Calendar />
    case "music": return <Music />
    case "games": return <div className="flex h-full w-full items-center"><FolderIcon glyph={Gamepad2} size="fill" /></div>
    default: return null
  }
}
