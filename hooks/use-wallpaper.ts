"use client"

import { useState, useCallback, useEffect } from "react"

export const DEFAULT_WALLPAPER = "/wallpapers/dusk-peak.svg"
export const DEFAULT_WALLPAPER_TITLE = "Dusk Peak"

// Earlier versions stored their default in localStorage; treat it as "no choice made".
const PREVIOUS_DEFAULT = "/wallpapers/sequoia-twilight.jpg"

export function useWallpaper(showNotification: (message: string) => void) {
  const [wallpaper, setWallpaper] = useState<string>(DEFAULT_WALLPAPER)
  const [wallpaperTitle, setWallpaperTitle] = useState<string>(DEFAULT_WALLPAPER_TITLE)

  useEffect(() => {
    try {
      const saved = localStorage.getItem("wallpaper")
      if (saved && saved !== PREVIOUS_DEFAULT) {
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
