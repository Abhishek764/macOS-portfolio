"use client"

import { useState } from "react"
import { ChevronLeft, Info, Search } from "lucide-react"
import type { AppProps } from "@/lib/os"
import { MinesGame, SerpentGame } from "./games-play"

type GameId = "serpent" | "mines"

const GAMES: { id: GameId; name: string; blurb: string; cover: string; art: React.ReactNode }[] = [
  {
    id: "serpent",
    name: "Serpent",
    blurb: "Eat, grow, and do not touch the walls.",
    cover: "linear-gradient(135deg,#0f3d2e,#1b7a52 55%,#7be495)",
    art: (
      <>
        <span className="absolute left-[12%] top-[58%] h-[14%] w-[46%] rounded-full bg-[#baf5c9]/80" />
        <span className="absolute left-[50%] top-[30%] h-[42%] w-[14%] rounded-full bg-[#baf5c9]/80" />
        <span className="absolute left-[44%] top-[18%] h-[18%] w-[26%] rounded-full bg-[#e9fff0]" />
        <span className="absolute left-[78%] top-[66%] h-[12%] w-[12%] rounded-full bg-[#ff6a3d]" />
      </>
    ),
  },
  {
    id: "mines",
    name: "Mines",
    blurb: "Clear the grid without tripping a mine.",
    cover: "linear-gradient(135deg,#1c2433,#3a4a6b 55%,#8aa2d6)",
    art: (
      <>
        <span className="absolute inset-[14%] grid grid-cols-5 grid-rows-3 gap-1">
          {Array.from({ length: 15 }, (_, i) => (
            <span key={i} className={`rounded-[3px] ${i === 7 ? "bg-[#ff9f43]" : i % 4 === 0 ? "bg-black/25" : "bg-white/30"}`} />
          ))}
        </span>
      </>
    ),
  },
]

function Cover({ game, className }: { game: (typeof GAMES)[number]; className: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: game.cover }} aria-hidden>
      {game.art}
    </div>
  )
}

const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a64d8]"

export default function GamesApp({ arg }: AppProps) {
  const [playing, setPlaying] = useState<GameId | null>(arg === "serpent" || arg === "mines" ? arg : null)
  const [query, setQuery] = useState("")
  const [showInfo, setShowInfo] = useState(false)
  const featured = GAMES[0]
  const shown = GAMES.filter((g) => g.name.toLowerCase().includes(query.trim().toLowerCase()))
  const current = GAMES.find((g) => g.id === playing)

  return (
    <div className="flex h-full flex-col bg-[#1e1e1e] text-[13px] text-white">
      <div data-window-drag className="flex h-[52px] shrink-0 items-center gap-3 border-b border-white/10 bg-[#262626] pl-[78px] pr-3">
        {current && (
          <button onClick={() => setPlaying(null)} aria-label="Back to library" className={`flex items-center gap-0.5 rounded-md px-1.5 py-1 text-white/80 hover:bg-white/10 ${ring}`}>
            <ChevronLeft size={16} aria-hidden /> Library
          </button>
        )}
        <h1 className="text-[13px] font-semibold">{current ? current.name : "Games"}</h1>
        <div className="flex-1" />
        {!current && (
          <label className="relative">
            <Search size={13} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-white/40" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search games"
              className={`h-7 w-36 rounded-md bg-white/10 pl-7 pr-2 text-[13px] placeholder:text-white/40 ${ring}`}
            />
          </label>
        )}
        <button onClick={() => setShowInfo((v) => !v)} aria-label="About these games" aria-pressed={showInfo} className={`rounded-full p-1 text-white/60 hover:text-white ${ring}`}>
          <Info size={16} aria-hidden />
        </button>
      </div>

      {showInfo && (
        <p className="border-b border-white/10 bg-[#2a2a2a] px-5 py-2 text-[12px] text-white/70">
          Two small original games, built for this desktop. Scores and best times stay in this browser.
        </p>
      )}

      {current ? (
        <div className="min-h-0 flex-1 overflow-auto">{current.id === "serpent" ? <SerpentGame /> : <MinesGame />}</div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {!query && (
            <section className="relative h-[250px] overflow-hidden rounded-xl">
              <Cover game={featured} className="absolute inset-0" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">Featured</p>
                  <p className="text-[22px] font-bold leading-tight">{featured.name}</p>
                </div>
                <button onClick={() => setPlaying(featured.id)} className={`rounded-full bg-white px-5 py-1.5 text-[13px] font-semibold text-black hover:bg-white/90 ${ring}`}>
                  Play
                </button>
              </div>
            </section>
          )}
          <h2 className="mb-3 mt-6 text-[15px] font-semibold">All games</h2>
          {shown.length === 0 ? (
            <p className="text-white/50">No games match &ldquo;{query}&rdquo;.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {shown.map((g) => (
                <li key={g.id}>
                  <button onClick={() => setPlaying(g.id)} className={`group block w-full rounded-lg text-left ${ring}`}>
                    <Cover game={g} className="h-[110px] w-full rounded-lg border border-white/10" />
                    <span className="mt-2 block font-medium">{g.name}</span>
                    <span className="block text-[12px] text-white/50">{g.blurb}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
