import { useId } from "react"
import type { LucideIcon } from "lucide-react"

/** macOS-style blue folder with an embossed glyph on the front flap. */
export default function FolderIcon({ glyph: Glyph, size = 64 }: { glyph: LucideIcon; size?: number | "fill" }) {
  const gradientId = useId()
  return (
    <div className="relative drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]" style={size === "fill" ? { width: "100%", aspectRatio: "5 / 4" } : { width: size, height: size * 0.8 }}>
      <svg viewBox="0 0 64 51" className="absolute inset-0 w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7cc8f8" />
            <stop offset="1" stopColor="#4aa6ec" />
          </linearGradient>
        </defs>
        <path d="M2 6a4 4 0 0 1 4-4h16l5 5h31a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z" fill="#3d93d9" />
        <rect x="2" y="12" width="60" height="37" rx="4" fill={`url(#${gradientId})`} />
        <rect x="2" y="12" width="60" height="1" fill="white" opacity="0.5" />
      </svg>
      <Glyph
        className="absolute left-1/2 -translate-x-1/2 text-[#2f7fc4]"
        style={size === "fill" ? { top: "41%", width: "36%", height: "45%" } : { top: size * 0.33, width: size * 0.36, height: size * 0.36 }}
        strokeWidth={2.2}
      />
    </div>
  )
}
