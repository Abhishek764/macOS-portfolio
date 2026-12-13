"use client"

import { useState, useCallback, useEffect } from "react"

export const DEFAULT_WALLPAPER = "/wallpapers/fuji-dawn.jpg"
export const DEFAULT_WALLPAPER_TITLE = "Fuji Dawn"

// Earlier versions stored their default in localStorage; treat it as "no choice made".
const PREVIOUS_DEFAULTS = ["/wallpapers/sequoia-twilight.jpg", "/wallpapers/dusk-peak.svg"]

export function useWallpaper(showNotification: (message: string) => void) {
  const [wallpaper, setWallpaper] = useState<string>(DEFAULT_WALLPAPER)
  const [wallpaperTitle, setWallpaperTitle] = useState<string>(DEFAULT_WALLPAPER_TITLE)

  useEffect(() => {
    try {
      const saved = localStorage.getItem("wallpaper")
      if (saved && !PREVIOUS_DEFAULTS.includes(saved)) {
        setWallpaper(saved)
        setWallpaperTitle(localStorage.getItem("wallpaperTitle") || "Custom")
      }
    } catch (error) {
      console.error("Error loading wallpaper:", error)
    }
  }, [])

  const handleSetWallpaper = useCallback(
    (imageUrl: string) => {
      try {
        setWallpaper(imageUrl)
        localStorage.setItem("wallpaper", imageUrl)
        showNotification("Wallpaper changed successfully!")
      } catch (error) {
        console.error("Failed to set wallpaper:", error)
        showNotification("Failed to set wallpaper. Please try again.")
      }
    },
    [showNotification],
  )

  const resetWallpaper = useCallback(() => {
    try {
      setWallpaper(DEFAULT_WALLPAPER)
      setWallpaperTitle(DEFAULT_WALLPAPER_TITLE)
      localStorage.removeItem("wallpaper")
      localStorage.removeItem("wallpaperTitle")
      showNotification("Wallpaper reset to default")
    } catch (error) {
      console.error("Failed to reset wallpaper:", error)
      showNotification("Failed to reset wallpaper. Please try again.")
    }
  }, [showNotification])

  return {
    wallpaper,
    wallpaperTitle,
    handleSetWallpaper,
    resetWallpaper,
  }
}
