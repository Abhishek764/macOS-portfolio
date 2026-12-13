"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Home, Minus, Plus, Undo2 } from "lucide-react"
import SiteControls from "@/components/site/site-controls"

const pill = "flex items-center rounded-full bg-neutral-100 p-1 dark:bg-neutral-800/80"
const icon = "flex h-7 w-7 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-200 dark:text-neutral-300 dark:hover:bg-neutral-700 active:scale-90 disabled:pointer-events-none disabled:opacity-35"

/** Post header: home and all-posts links on the left, a font-size stepper and sound/theme controls on the right. */
export function PostHeader() {
  const [size, setSize] = useState(16)

  useEffect(() => {
    document.documentElement.style.setProperty("--post-size", `${size}px`)
  }, [size])

  return (
    <div className="flex items-center justify-between">
      <div className={pill}>
        <Link href="/" className={icon} aria-label="Home"><Home size={15} className="fill-current" /></Link>
        <Link href="/blogs" className={icon} aria-label="All posts"><Undo2 size={15} /></Link>
      </div>
      <div className="flex items-center gap-2">
        <div className={pill}>
          <button className={icon} disabled={size <= 14} onClick={() => setSize((s) => Math.max(14, s - 1))} aria-label="Smaller text"><Minus size={13} /></button>
          <span className="w-7 text-center text-[11px] tabular-nums">{size}</span>
          <button className={icon} disabled={size >= 22} onClick={() => setSize((s) => Math.min(22, s + 1))} aria-label="Larger text"><Plus size={13} /></button>
        </div>
        <SiteControls />
      </div>
    </div>
  )
}

/** Sticky contents list that highlights the section currently being read. */
export function TableOfContents({ items }: { items: { id: string; text: string; depth: number }[] }) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: "0px 0px -70% 0px" },
    )
    items.forEach((i) => { const el = document.getElementById(i.id); if (el) observer.observe(el) })
    return () => observer.disconnect()
  }, [items])

  if (items.length === 0) return null
  return (
    <nav aria-label="Contents" className="fixed top-40 right-6 hidden w-60 xl:block">
      <p className="mb-3 text-[13px] font-semibold">Contents</p>
      <ul className="space-y-2 text-[13px]">
        {items.map((i) => (
          <li key={i.id} style={{ paddingLeft: (i.depth - 2) * 16 }}>
            <a
              href={`#${i.id}`}
              className={`block transition-colors duration-200 ${active === i.id ? "text-neutral-900 dark:text-white" : "text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-300"}`}
            >
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
