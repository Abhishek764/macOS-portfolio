"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Disc3, Home, ListMusic, Mic2, Music2, Pause, Play, Plus, Radio, Search, Shuffle, SkipBack, SkipForward, Volume2, Clock, ListVideo, PlayCircle, PictureInPicture2 } from "lucide-react"
import type { AppProps } from "@/lib/os"
import { profile } from "@/lib/portfolio"

type Song = { id: string; title: string; artist: string }
type View = "home" | "radio" | "recent" | "artists" | "albums" | "songs" | "playlists"

const SONGS_KEY = "os:music:songs"
const INTRO_KEY = "os:music:intro"
// Each seed was checked to allow embedded playback (YouTube error 150 means the owner blocks embedding).
const SEED: Song[] = [
  { id: "4xDzrJKXOOY", title: "synthwave radio", artist: "Lofi Girl" },
  { id: "K4DyBUG242c", title: "On & On (feat. Daniel Levi)", artist: "Cartoon, Jéja" },
  { id: "J2X5mJ3HDYE", title: "Invincible", artist: "DEAF KEV" },
  { id: "jK2aIUmmdP4", title: "My Heart", artist: "Different Heaven & EH!DE" },
]

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

// Live streams have no hqdefault frame; YouTube answers with a 120px placeholder instead of a 404.
const fallBackToLiveThumb = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget
  if (img.naturalWidth <= 120 && !img.src.includes("_live")) img.src = img.src.replace("hqdefault.jpg", "hqdefault_live.jpg")
}

function parseYouTubeId(input: string): string | null {
  const s = input.trim()
  if (/^[\w-]{11}$/.test(s)) return s
  try {
    const u = new URL(s.includes("://") ? s : `https://${s}`)
    const host = u.hostname.replace(/^www\.|^m\./, "")
    let id: string | null = null
    if (host === "youtu.be") id = u.pathname.split("/")[1]
    else if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
      const parts = u.pathname.split("/").filter(Boolean)
      if (parts[0] === "watch") id = u.searchParams.get("v")
      else if (["shorts", "embed", "live", "v"].includes(parts[0])) id = parts[1]
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

function loadSongs(): Song[] {
  try {
    const raw = JSON.parse(localStorage.getItem(SONGS_KEY) || "null")
    if (Array.isArray(raw)) {
      const ok = raw.filter((s): s is Song => s && typeof s.id === "string" && typeof s.title === "string" && typeof s.artist === "string")
      if (ok.length) return ok
    }
  } catch {}
  return SEED
}

let apiPromise: Promise<void> | null = null
function loadYouTubeApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject()
  if (window.YT?.Player) return Promise.resolve()
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        prev?.()
        resolve()
      }
      const s = document.createElement("script")
      s.src = "https://www.youtube.com/iframe_api"
      s.async = true
      s.onerror = () => {
        apiPromise = null
      }
      document.head.appendChild(s)
    })
  }
  return apiPromise
}

declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, opts: unknown) => YTPlayer; PlayerState: { PLAYING: number; PAUSED: number; ENDED: number } }
    onYouTubeIframeAPIReady?: () => void
  }
}
type YTPlayer = {
  loadVideoById(id: string): void
  playVideo(): void
  pauseVideo(): void
  stopVideo(): void
  destroy(): void
  seekTo(s: number, allow: boolean): void
  setVolume(v: number): void
  getCurrentTime(): number
  getDuration(): number
}

const fmt = (s: number) => (Number.isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00")
const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]"

export default function MusicApp({ arg }: AppProps) {
  const [songs, setSongs] = useState<Song[]>(SEED)
  const [hydrated, setHydrated] = useState(false)
  const [view, setView] = useState<View>("recent")
  const [query, setQuery] = useState("")
  const [intro, setIntro] = useState(false)
  const [adding, setAdding] = useState(false)
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [volume, setVolume] = useState(80)
  const [time, setTime] = useState({ pos: 0, dur: 0 })
  const [error, setError] = useState(false)
  const playerRef = useRef<YTPlayer | null>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const pendingRef = useRef<string | null>(null)
  const nextRef = useRef<(dir: 1 | -1) => void>(() => {})

  useEffect(() => {
    setSongs(loadSongs())
    setHydrated(true)
    try {
      setIntro(!localStorage.getItem(INTRO_KEY))
    } catch {}
  }, [])
  useEffect(() => {
    if (hydrated) try { localStorage.setItem(SONGS_KEY, JSON.stringify(songs)) } catch {}
  }, [songs, hydrated])
  useEffect(() => {
    if (arg) setQuery(arg)
  }, [arg])

  const current = songs.find((s) => s.id === currentId) ?? null

  useEffect(() => {
    let dead = false
    const host = hostRef.current
    loadYouTubeApi().then(() => {
      if (dead || !host || !window.YT) return
      const el = document.createElement("div")
      host.appendChild(el)
      playerRef.current = new window.YT.Player(el, {
        width: 1,
        height: 1,
        videoId: pendingRef.current ?? undefined,
        playerVars: { autoplay: 1, controls: 0, playsinline: 1, origin: window.location.origin },
        events: {
          onReady: (e: { target: YTPlayer }) => {
            e.target.setVolume(volumeRef.current)
            if (pendingRef.current) e.target.playVideo()
          },
          onStateChange: (e: { data: number }) => {
            const st = window.YT!.PlayerState
            setPlaying(e.data === st.PLAYING)
            if (e.data === st.ENDED) nextRef.current(1)
          },
          onError: () => { if (pendingRef.current) setError(true) },
        },
      })
    }).catch(() => setError(true))
    return () => {
      dead = true
      try { playerRef.current?.stopVideo(); playerRef.current?.destroy() } catch {}
      playerRef.current = null
    }
  }, [])

  const volumeRef = useRef(volume)
  volumeRef.current = volume

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => {
      const p = playerRef.current
      if (p?.getCurrentTime) setTime({ pos: p.getCurrentTime(), dur: p.getDuration() })
    }, 500)
    return () => clearInterval(t)
  }, [playing])

  const play = useCallback((id: string) => {
    setError(false)
    setCurrentId(id)
    setTime({ pos: 0, dur: 0 })
    pendingRef.current = id
    const p = playerRef.current
    if (p?.loadVideoById) p.loadVideoById(id)
  }, [])

  const step = useCallback((dir: 1 | -1) => {
    if (!songs.length) return
    const i = songs.findIndex((s) => s.id === currentId)
    let n: number
    if (shuffle && songs.length > 1) {
      do n = Math.floor(Math.random() * songs.length)
      while (n === i)
    } else n = (i + dir + songs.length) % songs.length
    play(songs[n].id)
  }, [songs, currentId, shuffle, play])
  nextRef.current = step

  const toggle = () => {
    const p = playerRef.current
    if (!current) return songs[0] && play(songs[0].id)
    if (!p) return
    if (playing) p.pauseVideo()
    else p.playVideo()
  }

  const addSong = (s: Song) => {
    setSongs((prev) => [s, ...prev.filter((x) => x.id !== s.id)])
    setAdding(false)
  }
  const dismissIntro = () => {
    try { localStorage.setItem(INTRO_KEY, "1") } catch {}
    setIntro(false)
  }

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? songs.filter((s) => `${s.title} ${s.artist}`.toLowerCase().includes(q)) : songs
  }, [songs, query])
  const artists = useMemo(() => {
    const m = new Map<string, Song[]>()
    shown.forEach((s) => m.set(s.artist, [...(m.get(s.artist) ?? []), s]))
    return [...m.entries()]
  }, [shown])

  const nav: { id: View; label: string; Icon: typeof Home }[] = [
    { id: "home", label: "Home", Icon: Home },
    { id: "radio", label: "Radio", Icon: Radio },
  ]
  const library: typeof nav = [
    { id: "recent", label: "Recently Added", Icon: Clock },
    { id: "artists", label: "Artists", Icon: Mic2 },
    { id: "albums", label: "Albums", Icon: Disc3 },
    { id: "songs", label: "Songs", Icon: Music2 },
  ]
  const titles: Record<View, string> = { home: "Home", radio: "Radio", recent: "Recently Added", artists: "Artists", albums: "Albums", songs: "Songs", playlists: "All Playlists" }

  const NavBtn = ({ id, label, Icon }: (typeof nav)[number]) => (
    <button
      type="button"
      onClick={() => setView(id)}
      aria-current={view === id ? "page" : undefined}
      className={`flex w-full items-center gap-2.5 rounded-md px-2 py-[5px] text-left text-[13px] ${ring} ${view === id ? "bg-white/10 text-[#fa2d48]" : "text-neutral-200 hover:bg-white/5"}`}
    >
      <Icon className={`h-4 w-4 ${view === id ? "text-[#fa2d48]" : "text-[#fa2d48]/80"}`} aria-hidden />
      {label}
    </button>
  )
  const Label = ({ children }: { children: string }) => <div className="px-2 pb-1 pt-4 text-[11px] font-semibold text-neutral-500">{children}</div>

  const Card = ({ s, sub }: { s: Song; sub?: string }) => (
    <button type="button" onClick={() => play(s.id)} aria-label={`Play ${s.title} by ${s.artist}`} className={`group min-w-0 rounded-lg text-left ${ring}`}>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-white/5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumb(s.id)} onLoad={fallBackToLiveThumb} alt="" className="h-full w-full object-cover" loading="lazy" />
        <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
          <PlayCircle className="h-10 w-10 text-white" aria-hidden />
        </span>
      </div>
      <div className="mt-2 truncate text-[13px] text-neutral-100">{s.title}</div>
      <div className="truncate text-xs text-neutral-500">{sub ?? s.artist}</div>
    </button>
  )

  const Row = ({ s, i }: { s: Song; i: number }) => (
    <button
      type="button"
      onClick={() => play(s.id)}
      aria-label={`Play ${s.title} by ${s.artist}`}
      className={`flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left ${ring} ${i % 2 ? "" : "bg-white/[0.03]"} ${s.id === currentId ? "text-[#fa2d48]" : "text-neutral-200 hover:bg-white/10"}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb(s.id)} onLoad={fallBackToLiveThumb} alt="" className="h-9 w-9 rounded object-cover" loading="lazy" />
      <span className="min-w-0 flex-1 truncate text-[13px]">{s.title}</span>
      <span className="w-1/3 truncate text-xs text-neutral-500">{s.artist}</span>
    </button>
  )

  const grid = (items: Song[]) => <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">{items.map((s) => <Card key={s.id} s={s} />)}</div>
  const empty = <p className="py-16 text-center text-[13px] text-neutral-500">No songs here. Use Add Song to add a YouTube link.</p>

  let body: React.ReactNode
  if (!shown.length) body = empty
  else if (view === "songs" || view === "playlists") body = <div>{shown.map((s, i) => <Row key={s.id} s={s} i={i} />)}</div>
  else if (view === "artists" || view === "albums")
    body = (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
        {artists.map(([artist, list]) => (
          <Card key={artist} s={list[0]} sub={view === "albums" ? `${artist} · ${list.length} ${list.length === 1 ? "song" : "songs"}` : `${list.length} ${list.length === 1 ? "song" : "songs"}`} />
        ))}
      </div>
    )
  else if (view === "radio") body = grid(shown.filter((s) => s.id === SEED[0].id).length ? shown.filter((s) => s.id === SEED[0].id) : shown)
  else body = grid(shown)

  return (
    <div className="relative flex h-full bg-[#1e1e1e] text-[13px] text-neutral-100">
      <div ref={hostRef} aria-hidden className="pointer-events-none absolute left-0 top-0 h-px w-px overflow-hidden opacity-0" />

      <aside className="flex w-[210px] shrink-0 flex-col border-r border-white/10 bg-[#2a2a2a]/95 px-3 pb-3 pt-14">
        <label className="relative block">
          <span className="sr-only">Search songs</span>
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className={`w-full rounded-md bg-white/10 py-[5px] pl-7 pr-2 text-[13px] text-neutral-100 placeholder:text-neutral-500 ${ring}`}
          />
        </label>
        <nav aria-label="Music" className="mt-3 flex-1 overflow-y-auto">
          <div className="space-y-px">{nav.map((n) => <NavBtn key={n.id} {...n} />)}</div>
          <Label>Library</Label>
          <div className="space-y-px">{library.map((n) => <NavBtn key={n.id} {...n} />)}</div>
          <Label>Playlists</Label>
          <NavBtn id="playlists" label="All Playlists" Icon={ListMusic} />
        </nav>
        <div className="flex items-center gap-2 px-2 pt-2 text-neutral-300">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-[11px] font-medium">{profile.shortName.charAt(0)}</span>
          {profile.shortName}
        </div>
      </aside>

      <main className="relative flex min-w-0 flex-1 flex-col">
        <div data-window-drag className="flex h-[52px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <h2 className="text-[15px] font-semibold text-neutral-200">{titles[view]}</h2>
          <button type="button" onClick={() => setAdding(true)} className={`flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-medium text-neutral-300 hover:bg-white/10 hover:text-white ${ring}`}>
            <Plus className="h-3.5 w-3.5" aria-hidden /> Add Song
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-28 pt-5">
          {view === "home" && !query && <p className="mb-4 text-xs text-neutral-500">Your library, saved in this browser.</p>}
          {body}
        </div>

        <div className="absolute inset-x-4 bottom-4 flex items-center gap-4 rounded-2xl border border-white/10 bg-[#2c2c2e]/90 px-4 py-2 shadow-xl backdrop-blur-xl">
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle((v) => !v)} className={`rounded p-1.5 ${ring} ${shuffle ? "text-[#fa2d48]" : "text-neutral-400 hover:text-white"}`}><Shuffle className="h-4 w-4" aria-hidden /></button>
            <button type="button" aria-label="Previous" onClick={() => step(-1)} className={`rounded p-1.5 text-neutral-300 hover:text-white ${ring}`}><SkipBack className="h-4 w-4 fill-current" aria-hidden /></button>
            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className={`rounded p-1.5 text-white ${ring}`}>
              {playing ? <Pause className="h-5 w-5 fill-current" aria-hidden /> : <Play className="h-5 w-5 fill-current" aria-hidden />}
            </button>
            <button type="button" aria-label="Next" onClick={() => step(1)} className={`rounded p-1.5 text-neutral-300 hover:text-white ${ring}`}><SkipForward className="h-4 w-4 fill-current" aria-hidden /></button>
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            {current && /* eslint-disable-next-line @next/next/no-img-element */ <img src={thumb(current.id)} onLoad={fallBackToLiveThumb} alt="" className="h-9 w-9 shrink-0 rounded object-cover" />}
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs text-neutral-100">{error ? "Playback unavailable" : current?.title ?? "Not playing"}</div>
              <div className="truncate text-[11px] text-neutral-500">{error ? "Check your connection or the video's embed settings" : current?.artist ?? "Pick a song"}</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="w-8 text-[10px] tabular-nums text-neutral-500">{fmt(time.pos)}</span>
                <input
                  type="range"
                  aria-label="Progress"
                  min={0}
                  max={Math.max(time.dur, 1)}
                  step={1}
                  value={Math.min(time.pos, Math.max(time.dur, 1))}
                  disabled={!time.dur}
                  onChange={(e) => { const v = Number(e.target.value); setTime((t) => ({ ...t, pos: v })); playerRef.current?.seekTo(v, true) }}
                  className={`h-1 flex-1 accent-[#fa2d48] ${ring}`}
                />
                <span className="w-8 text-right text-[10px] tabular-nums text-neutral-500">{time.dur ? fmt(time.dur) : "--:--"}</span>
              </div>
            </div>
          </div>
          <label className="flex items-center gap-1.5 text-neutral-400">
            <Volume2 className="h-4 w-4" aria-hidden />
            <span className="sr-only">Volume</span>
            <input type="range" min={0} max={100} value={volume} onChange={(e) => { const v = Number(e.target.value); setVolume(v); playerRef.current?.setVolume(v) }} className={`h-1 w-20 accent-[#fa2d48] ${ring}`} />
          </label>
        </div>
      </main>

      {adding && <AddSongDialog onCancel={() => setAdding(false)} onAdd={addSong} />}
      {intro && <IntroSheet onStart={dismissIntro} />}
    </div>
  )
}

function AddSongDialog({ onCancel, onAdd }: { onCancel: () => void; onAdd: (s: Song) => void }) {
  const [url, setUrl] = useState("")
  const [title, setTitle] = useState("")
  const [artist, setArtist] = useState("")
  const [err, setErr] = useState("")
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const id = parseYouTubeId(url)
    if (!id) return setErr("That does not look like a YouTube link.")
    if (!title.trim()) return setErr("Give the song a title.")
    onAdd({ id, title: title.trim(), artist: artist.trim() || "Unknown Artist" })
  }
  const field = `w-full rounded-md bg-white/10 px-2.5 py-1.5 text-[13px] text-neutral-100 placeholder:text-neutral-500 ${ring}`
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40" onKeyDown={(e) => e.key === "Escape" && onCancel()}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-label="Add Song" className="w-[340px] space-y-3 rounded-xl border border-white/10 bg-[#2a2a2a] p-5 shadow-2xl">
        <h3 className="text-[15px] font-semibold">Add Song</h3>
        <input autoFocus aria-label="YouTube URL" placeholder="YouTube URL" value={url} onChange={(e) => setUrl(e.target.value)} className={field} />
        <input aria-label="Title" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} className={field} />
        <input aria-label="Artist" placeholder="Artist" value={artist} onChange={(e) => setArtist(e.target.value)} className={field} />
        {err && <p role="alert" className="text-xs text-[#ff6b6b]">{err}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onCancel} className={`rounded-md bg-white/10 px-3 py-1 text-[13px] hover:bg-white/15 ${ring}`}>Cancel</button>
          <button type="submit" className={`rounded-md bg-[#fa2d48] px-3 py-1 text-[13px] font-medium text-white hover:bg-[#e0243d] ${ring}`}>Add</button>
        </div>
      </form>
    </div>
  )
}

function IntroSheet({ onStart }: { onStart: () => void }) {
  const rows = [
    { Icon: ListVideo, title: "Your Library", text: "Songs you add are saved in this browser between visits." },
    { Icon: PictureInPicture2, title: "Floating Player Bar", text: "Play, pause, skip and shuffle from the bar at the bottom." },
    { Icon: Plus, title: "Add Any YouTube Link", text: "Paste a YouTube URL with a title and artist to build your library." },
  ]
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50">
      <div role="dialog" aria-modal="true" aria-label="What's new in Music" className="w-[400px] rounded-2xl border border-white/10 bg-[#2a2a2a] p-6 shadow-2xl">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-b from-[#fb5c74] to-[#fa233b]"><Music2 className="h-7 w-7 text-white" aria-hidden /></span>
        <h3 className="mt-5 text-lg font-semibold">What&apos;s New in Music</h3>
        <ul className="mt-4 space-y-4">
          {rows.map(({ Icon, title, text }) => (
            <li key={title} className="flex gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#fa2d48]" aria-hidden />
              <div><div className="text-[13px] font-semibold">{title}</div><div className="text-xs text-neutral-400">{text}</div></div>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[11px] leading-relaxed text-neutral-500">Playback is provided by YouTube and requires an internet connection. Your library is stored locally in this browser.</p>
        <button type="button" autoFocus onClick={onStart} className={`mt-5 w-full rounded-full bg-[#fa233b] py-2.5 text-[13px] font-semibold text-white hover:bg-[#e0243d] ${ring}`}>Start Listening</button>
      </div>
    </div>
  )
}
