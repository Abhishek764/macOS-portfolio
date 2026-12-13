"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLayoutEffect, useRef, useState } from "react"

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/blogs", label: "Blogs" },
] as const

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href))

/** Pill navigation whose highlight slides to the hovered link and settles back on the active page. */
export default function NavPill() {
  const pathname = usePathname()
  const refs = useRef<(HTMLAnchorElement | null)[]>([])
  const [hovered, setHovered] = useState<number | null>(null)
  const [box, setBox] = useState<{ left: number; width: number } | null>(null)

  const activeIndex = LINKS.findIndex((l) => isActive(pathname, l.href))
  const target = hovered ?? activeIndex

  useLayoutEffect(() => {
    const el = refs.current[target]
    setBox(el ? { left: el.offsetLeft, width: el.offsetWidth } : null)
  }, [target])

  return (
    <nav
      aria-label="Primary"
      className="relative mx-auto flex w-fit items-center rounded-full border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900"
      onMouseLeave={() => setHovered(null)}
    >
      {box && (
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 rounded-full bg-white shadow-sm transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-neutral-700"
          style={{ left: box.left, width: box.width }}
        />
      )}
      {LINKS.map((link, i) => (
        <Link
          key={link.href}
          href={link.href}
          ref={(el) => { refs.current[i] = el }}
          onMouseEnter={() => setHovered(i)}
          aria-current={i === activeIndex ? "page" : undefined}
          className={`relative z-10 rounded-full px-3.5 py-1.5 text-[14px] font-medium transition-colors duration-200 ${
            i === target ? "text-neutral-900 dark:text-white" : "text-neutral-500 dark:text-neutral-400"
          }`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}
