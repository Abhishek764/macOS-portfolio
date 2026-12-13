"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import type React from "react"
import { Award, FileText, Gamepad2, Image as ImageIcon, Mail, Music, User } from "lucide-react"
import MenuBar from "@/components/menu-bar"
import PhotoGallery from "@/components/photo-gallery"
import Certifications from "@/components/certifications"

import WindowManager from "@/components/desktop/window-manager"
import FolderIcon from "@/components/desktop/folder-icon"
import Spotlight from "@/components/desktop/spotlight"
import StickyNotes from "@/components/desktop/sticky-notes"
import Dock from "@/components/desktop/dock"
import WidgetsContainer from "@/components/desktop/widgets-container"
import ContextMenu from "@/components/desktop/context-menu"
import AboutContent from "@/components/portfolio/about-content"
import ResumeContent from "@/components/portfolio/resume-content"
import ContactContent from "@/components/portfolio/contact-content"
import AppIcon from "@/components/apps/app-icons"
import { APPS } from "@/components/apps/registry"

import { useWindows } from "@/hooks/use-windows"
import { useWidgets } from "@/hooks/use-widgets"
import { useNotifications } from "@/hooks/use-notifications"
import { useWallpaper } from "@/hooks/use-wallpaper"
import { DOCK_APPS, OPEN_APP_EVENT, SET_WALLPAPER_EVENT, openApp, type AppId, type DocumentId, type OpenAppDetail, type Wallpaper } from "@/lib/os"

interface WindowSpec {
  title: string
  icon: React.ReactNode
  content: React.ReactNode
  size: { width: number; height: number }
  unified: boolean
}

const DESKTOP_FOLDERS = [
  { id: "games", label: "Games", glyph: Gamepad2 },
  { id: "music", label: "Music", glyph: Music },
] as const

const isDockApp = (id: AppId): id is (typeof DOCK_APPS)[number] => (DOCK_APPS as readonly string[]).includes(id)

export default function Desktop() {
  const { showNotification } = useNotifications()
  const { wallpaper, handleSetWallpaper, resetWallpaper } = useWallpaper(showNotification)
  const { windows, openWindow, closeWindow, minimizeWindow, setActiveWindow, updateWindowPosition, updateWindowSize } = useWindows()
  const { widgets, areWidgetsVisible, updateWidgetPosition, toggleWidgetVisibility, toggleAllWidgets } = useWidgets()

  const desktopRef = useRef<HTMLDivElement>(null)
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null)

  // Deselect desktop icons when clicking anywhere that isn't one
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest("[data-desktop-icon]")) setSelectedIcon(null)
    }
    document.addEventListener("mousedown", handleMouseDown)
    return () => document.removeEventListener("mousedown", handleMouseDown)
  }, [])

  const documentWindow = useCallback((id: DocumentId): WindowSpec => {
    const small = (Glyph: typeof User) => <Glyph size={15} />
    switch (id) {
      case "about":
        return { title: "About Me", icon: small(User), content: <AboutContent onContact={() => openApp("contact")} />, size: { width: 800, height: 520 }, unified: false }
      case "resume":
        return { title: "Resume", icon: small(FileText), content: <ResumeContent onNotify={showNotification} />, size: { width: 800, height: 600 }, unified: false }
      case "contact":
        return { title: "Contact", icon: small(Mail), content: <ContactContent />, size: { width: 560, height: 520 }, unified: false }
      case "photos":
        return { title: "Photos", icon: small(ImageIcon), content: <PhotoGallery onSetWallpaper={handleSetWallpaper} />, size: { width: 900, height: 600 }, unified: false }
      case "certifications":
        return { title: "Certifications", icon: small(Award), content: <Certifications />, size: { width: 900, height: 600 }, unified: false }
    }
  }, [showNotification, handleSetWallpaper])

  // Every window opens through openApp(), from the Dock, Finder, Spotlight or Terminal alike.
  useEffect(() => {
    const handleOpen = (e: Event) => {
      const { id, arg } = (e as CustomEvent<OpenAppDetail>).detail
      let spec: WindowSpec
      if (isDockApp(id)) {
        const app = APPS[id]
        spec = {
          title: app.title,
          icon: <span className="block h-4 w-4"><AppIcon id={id} /></span>,
          content: <app.Component arg={arg} />,
          size: app.size,
          unified: app.unified,
        }
      } else {
        spec = documentWindow(id)
      }
      const width = Math.min(spec.size.width, window.innerWidth - 40)
      const height = Math.min(spec.size.height, window.innerHeight - 140)
      const position = { x: Math.max(20, (window.innerWidth - width) / 2), y: Math.max(16, (window.innerHeight - 26 - height) / 2 - 30) }
      openWindow(id, spec.title, spec.icon, spec.content, position, { width, height }, spec.unified)
    }
    const handleWallpaper = (e: Event) => {
      const w = (e as CustomEvent<Wallpaper>).detail
      handleSetWallpaper(w.src)
      try { localStorage.setItem("wallpaperTitle", w.title) } catch {}
    }
    window.addEventListener(OPEN_APP_EVENT, handleOpen)
    window.addEventListener(SET_WALLPAPER_EVENT, handleWallpaper)
    return () => {
      window.removeEventListener(OPEN_APP_EVENT, handleOpen)
      window.removeEventListener(SET_WALLPAPER_EVENT, handleWallpaper)
    }
  }, [openWindow, documentWindow, handleSetWallpaper])

  return (
    <div
      className="h-screen w-screen overflow-hidden bg-black text-gray-900 dark:text-white relative"
      ref={desktopRef}
    >
      {/* Wallpaper — fills the entire screen, including behind the menu bar */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${wallpaper})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      {/* Menu bar — translucent overlay floating on the wallpaper */}
      <MenuBar
        appName={windows.find((w) => w.isActive && !w.minimized)?.title ?? "Finder"}
        onToggleWidgets={toggleAllWidgets}
        areWidgetsVisible={areWidgetsVisible}
      />

      {/* Desktop area (windows, widgets, icons) — below the menu bar */}
      <div className="absolute inset-x-0 top-[26px] bottom-0 overflow-hidden">
        {/* Desktop icons */}
        <div className="absolute top-4 right-3 z-[5] flex flex-col items-center gap-4 select-none pointer-events-none">
          {DESKTOP_FOLDERS.map((icon) => (
            <button
              key={icon.id}
              data-desktop-icon
              className="pointer-events-auto flex flex-col items-center gap-1 p-1 w-[84px]"
              onClick={() => setSelectedIcon(icon.id)}
              onDoubleClick={() => openApp(icon.id)}
              onKeyDown={(e) => { if (e.key === "Enter") openApp(icon.id) }}
            >
              <span className={`rounded-md p-1 ${selectedIcon === icon.id ? "bg-black/20" : ""}`}>
                <FolderIcon glyph={icon.glyph} />
              </span>
              <span className={`text-[12px] text-white font-medium px-1.5 rounded desktop-icon-label ${selectedIcon === icon.id ? "bg-[#0a64d8]" : ""}`}>
                {icon.label}
              </span>
            </button>
          ))}
        </div>

        {/* Widgets */}
        <WidgetsContainer
          widgets={widgets}
          areWidgetsVisible={areWidgetsVisible}
          updateWidgetPosition={updateWidgetPosition}
          toggleWidgetVisibility={toggleWidgetVisibility}
          desktopRef={desktopRef}
        />

        {/* Desktop context menu */}
        <ContextMenu
          openTerminalWindow={() => openApp("terminal")}
          toggleAllWidgets={toggleAllWidgets}
          openWallpaperSettingsWindow={() => openApp("settings")}
          resetWallpaper={resetWallpaper}
          areWidgetsVisible={areWidgetsVisible}
          wallpaper={wallpaper}
        />

        {/* Windows */}
        <WindowManager
          windows={windows}
          onClose={closeWindow}
          onMinimize={minimizeWindow}
          onFocus={setActiveWindow}
          onDrag={updateWindowPosition}
          onResize={updateWindowSize}
        />
      </div>

      <StickyNotes />
      <Spotlight />

      {/* macOS style dock */}
      <Dock windows={windows} onOpen={openApp} />
    </div>
  )
}
