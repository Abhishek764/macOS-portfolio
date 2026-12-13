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
  const navRef = useRef<HTMLElement>(null)
  const refs = useRef<(HTMLAnchorElement | null)[]>([])
  const [hovered, setHovered] = useState<number | null>(null)
  const [clip, setClip] = useState<string | null>(null)

  const activeIndex = LINKS.findIndex((l) => isActive(pathname, l.href))
  const target = hovered ?? activeIndex

  useLayoutEffect(() => {
    const el = refs.current[target]
    const nav = navRef.current
    setClip(el && nav ? `inset(0 ${nav.clientWidth - el.offsetLeft - el.offsetWidth}px 0 ${el.offsetLeft}px round 9999px)` : null)
  }, [target])

  return (
    <nav
      ref={navRef}
      aria-label="Primary"
      className="relative mx-auto flex w-fit items-center rounded-full border border-neutral-200 bg-neutral-100 p-1 dark:border-neutral-800 dark:bg-neutral-900"
      onMouseLeave={() => setHovered(null)}
    >
      {clip && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 inset-y-1 bg-white transition-[clip-path] duration-300 ease-spring dark:bg-neutral-700"
          style={{ clipPath: clip }}
        />
      )}
      {LINKS.map((link, i) => (
        <Link
          key={link.href}
          href={link.href}
          ref={(el) => { refs.current[i] = el }}
          onMouseEnter={() => setHovered(i)}
          onFocus={() => setHovered(i)}
          onBlur={() => setHovered(null)}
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
