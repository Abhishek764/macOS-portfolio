"use client"

import { useEffect, useRef, useState } from "react"
import { Moon, Sun, Volume2, VolumeX } from "lucide-react"

const SOUND_KEY = "site-sound"

const store = {
  get: (key: string) => { try { return localStorage.getItem(key) } catch { return null } },
  set: (key: string, value: string) => { try { localStorage.setItem(key, value) } catch { /* storage unavailable */ } },
}

/** Sound and theme toggles. With sound on, clicking a link or button plays a soft tick. */
export default function SiteControls() {
  const [soundOn, setSoundOn] = useState(false)
  const [isDark, setIsDark] = useState(true)
  const audio = useRef<AudioContext | null>(null)

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"))
    setSoundOn(store.get(SOUND_KEY) === "on")
  }, [])

  useEffect(() => () => { audio.current?.close() }, [])

  useEffect(() => {
    if (!soundOn) return
    const tick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("a, button")) return
      audio.current ??= new AudioContext()
      const ctx = audio.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = 1400
      gain.gain.setValueAtTime(0.04, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05)
      osc.connect(gain).connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.05)
    }
    document.addEventListener("click", tick)
    return () => document.removeEventListener("click", tick)
  }, [soundOn])

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    store.set(SOUND_KEY, next ? "on" : "off")
  }

  const toggleTheme = () => {
    const next = !isDark
    setIsDark(next)
    document.documentElement.classList.toggle("dark", next)
    store.set("theme", next ? "dark" : "light")
  }

  const button = "relative flex h-7 w-7 items-center justify-center rounded-full text-neutral-500 transition-[background-color,color,transform] active:scale-90 disabled:pointer-events-none disabled:opacity-35 hover:bg-neutral-200 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-700 dark:hover:text-white"

  return (
    <div className="flex items-center gap-0.5 rounded-full bg-neutral-100 p-1 dark:bg-neutral-800/80">
      <button className={button} onClick={toggleSound} aria-label={soundOn ? "Mute click sounds" : "Unmute click sounds"}>
        {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
      </button>
      <button className={button} onClick={toggleTheme} aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}>
        <Sun size={14} className={`absolute transition-[transform,opacity] duration-500 ${isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`} />
        <Moon size={14} className={`absolute transition-[transform,opacity] duration-500 ${isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
      </button>
    </div>
  )
}
