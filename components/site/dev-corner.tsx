import Link from "next/link"

/** Top-right page curl that peels back on hover and leads into the macOS desktop. */
export default function DevCorner() {
  return (
    <Link
      href="/os"
      aria-label="Open the macOS desktop"
      className="group fixed top-0 right-0 z-40 hidden sm:block"
    >
      <span className="absolute top-4 right-[88px] flex flex-col items-center gap-1 text-[13px] text-neutral-600 dark:text-neutral-300 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-2">
        <svg width="54" height="58" viewBox="0 0 54 58" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
          <path d="M30 22c-8-6-20-2-20 8 0 8 9 11 14 6 4-4 0-11-6-9-7 2-9 12-2 18 5 4 13 4 18 1" />
          <path d="M18 14c8-8 22-8 30-1" />
          <path d="M44 8l4 5-6 2" />
        </svg>
        <span className="whitespace-nowrap">Developer&apos;s corner</span>
      </span>
      <span
        className="block w-20 h-20 origin-top-right transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.35]"
        style={{
          background: "linear-gradient(225deg, #6b6b6b 0%, #3d3d3d 42%, #2b2b2b 50%, transparent 50%)",
          filter: "drop-shadow(-4px 4px 6px rgba(0,0,0,0.45))",
        }}
      />
    </Link>
  )
}
