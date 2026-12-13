"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import { NEW_STICKY_EVENT } from "@/lib/os"

interface Sticky { id: string; x: number; y: number; text: string }

const KEY = "os:stickies"
const WIDTH = 220
const HEIGHT = 200

function read(): Sticky[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (n): n is Sticky => !!n && typeof n.id === "string" && typeof n.x === "number" && typeof n.y === "number" && typeof n.text === "string",
    )
  } catch {
    return []
  }
}

export default function StickyNotes() {
  const [notes, setNotes] = useState<Sticky[] | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => setNotes(read()), [])

  useEffect(() => {
    if (notes === null) return
    try { localStorage.setItem(KEY, JSON.stringify(notes)) } catch {}
  }, [notes])

  useEffect(() => {
    if (!focusId) return
    rootRef.current?.querySelector<HTMLTextAreaElement>(`[data-note="${focusId}"] textarea`)?.focus()
    setFocusId(null)
  }, [focusId])

  const edit = (fn: (prev: Sticky[]) => Sticky[]) => setNotes((prev) => fn(prev ?? []))

  useEffect(() => {
    const add = () => {
      const id = crypto.randomUUID()
      edit((prev) => {
        const step = (prev.length % 6) * 28
        return [...prev, {
          id,
          x: Math.max(16, window.innerWidth / 2 - WIDTH / 2 - 160 + step),
          y: Math.max(16, window.innerHeight / 2 - HEIGHT / 2 - 60 + step),
          text: "",
        }]
      })
      setFocusId(id)
    }
    window.addEventListener(NEW_STICKY_EVENT, add)
    return () => window.removeEventListener(NEW_STICKY_EVENT, add)
  }, [])

  const update = (id: string, patch: Partial<Sticky>) => edit((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)))

  const drag = (e: React.MouseEvent, note: Sticky) => {
    if ((e.target as HTMLElement).closest("button")) return
    e.preventDefault()
    const sx = e.clientX
    const sy = e.clientY
    const move = (m: MouseEvent) =>
      update(note.id, {
        x: Math.min(Math.max(0, note.x + m.clientX - sx), window.innerWidth - WIDTH),
        y: Math.min(Math.max(0, note.y + m.clientY - sy), window.innerHeight - 26 - 40),
      })
    const up = () => {
      window.removeEventListener("mousemove", move)
      window.removeEventListener("mouseup", up)
    }
    window.addEventListener("mousemove", move)
    window.addEventListener("mouseup", up)
    edit((prev) => [...prev.filter((n) => n.id !== note.id), note])
  }

  return (
    <div ref={rootRef} className="contents">
      {(notes ?? []).map((note) => (
        <div
          key={note.id}
          data-note={note.id}
          className="context-menu-enter group absolute z-20 flex flex-col overflow-hidden rounded-[4px] bg-[#fdf3a7] text-[#3a3320] shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
          style={{ left: note.x, top: note.y, width: WIDTH, height: HEIGHT }}
        >
          <div className="flex h-5 shrink-0 cursor-grab items-center bg-[#f7e57a] px-1.5 active:cursor-grabbing" onMouseDown={(e) => drag(e, note)}>
            <button
              onClick={() => edit((prev) => prev.filter((n) => n.id !== note.id))}
              aria-label="Delete sticky note"
              className="flex h-3 w-3 items-center justify-center rounded-[2px] text-[#3a3320]/60 opacity-0 hover:bg-black/10 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#3a3320] group-hover:opacity-100"
            >
              <X size={10} strokeWidth={2.5} />
            </button>
          </div>
          <textarea
            value={note.text}
            onChange={(e) => update(note.id, { text: e.target.value })}
            placeholder="Write a note…"
            aria-label="Sticky note"
            className="min-h-0 flex-1 resize-none bg-transparent px-3 py-2 text-[14px] leading-snug outline-none focus-visible:outline-none placeholder:text-[#3a3320]/40"
          />
        </div>
      ))}
    </div>
  )
}
