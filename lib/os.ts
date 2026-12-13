/** Apps with their own window component, in Dock order. */
export const DOCK_APPS = ["finder", "safari", "terminal", "settings", "textedit", "calendar", "music", "games"] as const
export type DockAppId = (typeof DOCK_APPS)[number]

/** Portfolio documents that open in the desktop's existing windows. */
export type DocumentId = "about" | "resume" | "contact" | "photos" | "certifications"

export type AppId = DockAppId | DocumentId

export const OPEN_APP_EVENT = "os:open-app"
export const SET_WALLPAPER_EVENT = "os:set-wallpaper"
export const SPOTLIGHT_EVENT = "os:spotlight"
export const NEW_STICKY_EVENT = "os:new-sticky"

export const toggleSpotlight = () => window.dispatchEvent(new Event(SPOTLIGHT_EVENT))
export const newSticky = () => window.dispatchEvent(new Event(NEW_STICKY_EVENT))

export interface OpenAppDetail {
  id: AppId
  /** App-specific argument: a URL for Safari, a folder for Finder, a document id for TextEdit. */
  arg?: string
}

/** Opens (or focuses) an app window from anywhere in the desktop tree. */
export function openApp(id: AppId, arg?: string) {
  window.dispatchEvent(new CustomEvent<OpenAppDetail>(OPEN_APP_EVENT, { detail: { id, arg } }))
}

export interface AppProps {
  arg?: string
}

export interface Wallpaper {
  id: string
  title: string
  src: string
}

export const WALLPAPERS: Wallpaper[] = [
  { id: "fuji-dawn", title: "Fuji Dawn", src: "/wallpapers/fuji-dawn.jpg" },
  { id: "fuji-clouds", title: "Fuji Clouds", src: "/wallpapers/fuji-clouds.jpg" },
  { id: "dusk-peak", title: "Dusk Peak", src: "/wallpapers/dusk-peak.svg" },
  { id: "sequoia-twilight", title: "Sequoia Twilight", src: "/wallpapers/sequoia-twilight.jpg" },
  { id: "classic", title: "Classic", src: "/wallpapers/default-wallpaper.jpg" },
]

export function setWallpaper(wallpaper: Wallpaper) {
  window.dispatchEvent(new CustomEvent<Wallpaper>(SET_WALLPAPER_EVENT, { detail: wallpaper }))
}

/** The wallpaper src the desktop currently shows, as last saved. */
export function currentWallpaperSrc(): string | null {
  try {
    return localStorage.getItem("wallpaper")
  } catch {
    return null
  }
}
