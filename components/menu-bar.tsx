"use client"

import { useState, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { Wifi, Battery, BatteryCharging, Bluetooth, Moon, Radio, Search, Sun, Volume2, VolumeX } from "lucide-react"
import NotificationCenter from "@/components/desktop/notification-center"
import { newSticky, openApp, toggleSpotlight } from "@/lib/os"

interface MenuBarProps {
  appName: string
  onToggleWidgets: () => void
  areWidgetsVisible: boolean
}

type ActiveMenu = "apple" | "file" | "edit" | "view" | "go" | "help" | "control-center" | "notifications" | null

export default function MenuBar({ appName, onToggleWidgets, areWidgetsVisible }: MenuBarProps) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null)
  const [isDark, setIsDark] = useState(false)
  const [volume, setVolume] = useState(0)
  const [brightness, setBrightness] = useState(100)
  const [battery, setBattery] = useState<{ level: number; charging: boolean }>({ level: 100, charging: true })
  const menuBarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"))
  }, [])

  // Real battery where the browser exposes it (Chromium); a charged laptop otherwise.
  useEffect(() => {
    type BatteryManager = EventTarget & { level: number; charging: boolean }
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> }
    let manager: BatteryManager | null = null
    const sync = () => manager && setBattery({ level: Math.round(manager.level * 100), charging: manager.charging })
    nav.getBattery?.().then((m) => {
      manager = m
      sync()
      m.addEventListener("levelchange", sync)
      m.addEventListener("chargingchange", sync)
    }).catch(() => {})
    return () => {
      manager?.removeEventListener("levelchange", sync)
      manager?.removeEventListener("chargingchange", sync)
    }
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setActiveMenu(null)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const formattedTime = currentTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
  // macOS-style date: "Fri Sep 28" (no comma)
  const weekday = currentTime.toLocaleDateString("en-US", { weekday: "short" })
  const month = currentTime.toLocaleDateString("en-US", { month: "short" })
  const day = currentTime.getDate()
  const formattedDate = `${weekday} ${month} ${day}`

  const toggleTheme = () => {
    const newDark = !isDark
    setIsDark(newDark)
    document.documentElement.classList.toggle("dark", newDark)
    localStorage.setItem("theme", newDark ? "dark" : "light")
  }

  const MenuButton = ({ id, label }: { id: ActiveMenu; label: string | React.ReactNode }) => (
    <button
      className={`px-2 py-0.5 rounded-[4px] text-[13px] transition-colors ${
        activeMenu === id
          ? "bg-white/25 text-white"
          : "hover:bg-white/15 text-white"
      }`}
      onMouseDown={(e) => {
        e.stopPropagation()
        setActiveMenu(activeMenu === id ? null : id)
      }}
      onMouseEnter={() => {
        if (activeMenu !== null) setActiveMenu(id)
      }}
    >
      {label}
    </button>
  )

  const Dropdown = ({ children }: { children: React.ReactNode }) => (
    <div className="absolute top-[25px] left-0 dropdown-enter z-50">
      <div className="bg-white/85 dark:bg-[#2a2a2c]/90 backdrop-blur-2xl border border-black/15 dark:border-white/15 rounded-lg shadow-xl w-[220px] py-[4px] px-[4px]">
        {children}
      </div>
    </div>
  )

  const MenuItem = ({ label, shortcut, disabled, onClick }: { label: string; shortcut?: string; disabled?: boolean; onClick?: () => void }) => (
    <button
      className={`w-full text-left px-3 py-[5px] text-[13px] rounded-[4px] flex items-center justify-between transition-colors ${
        disabled ? "text-gray-400 dark:text-gray-600 cursor-default" : "hover:bg-blue-500 hover:text-white group"
      }`}
      onClick={() => { if (!disabled && onClick) { onClick(); setActiveMenu(null) } }}
      disabled={disabled}
    >
      <span>{label}</span>
      {shortcut && <span className={`text-[11px] ml-6 ${disabled ? "text-gray-300 dark:text-gray-700" : "text-gray-400 group-hover:text-white/70"}`}>{shortcut}</span>}
    </button>
  )

  const Separator = () => <div className="my-[3px] mx-3 border-t border-black/8 dark:border-white/10" />

  return (
    <div
      ref={menuBarRef}
      className="absolute top-0 inset-x-0 h-[26px] bg-white/[0.04] [text-shadow:0_0_6px_rgba(0,0,0,0.25)] flex items-center justify-between px-4 z-50 shrink-0 select-none"
    >
      {/* Left */}
      <div className="flex items-center gap-1">
        {/* Apple Menu */}
        <div className="relative">
          <MenuButton
            id="apple"
            label={
              <svg className="w-[14px] h-[14px] fill-current text-white" viewBox="0 0 16 16">
                <path d="M11.182.008C11.148-.03 9.923.023 8.857 1.18c-1.066 1.156-.902 2.482-.878 2.516.024.034 1.52.087 2.475-1.258.955-1.345.762-2.391.728-2.43zm3.314 11.733c-.048-.096-2.325-1.234-2.113-3.422.212-2.189 1.675-2.789 1.698-2.854.023-.065-.597-.79-1.254-1.157a3.692 3.692 0 0 0-1.563-.434c-.108-.003-.483-.095-1.254.116-.508.139-1.653.589-1.968.607-.316.018-1.256-.522-2.267-.665-.647-.125-1.333.131-1.824.328-.49.196-1.422.754-2.074 2.237-.652 1.482-.311 3.83-.067 4.56.244.729.625 1.924 1.273 2.796.576.984 1.34 1.667 1.659 1.899.319.232 1.219.386 1.843.067.502-.308 1.408-.485 1.766-.472.357.013 1.061.154 1.782.539.571.197 1.111.115 1.652-.105.541-.221 1.324-1.059 2.238-2.758.347-.79.505-1.217.473-1.282z" />
              </svg>
            }
          />
          {activeMenu === "apple" && (
            <Dropdown>
              <MenuItem label="About This Mac" onClick={() => openApp("settings", "about")} />
              <Separator />
              <MenuItem label="System Settings…" onClick={() => openApp("settings")} />
              <Separator />
              <MenuItem label="Restart…" onClick={() => window.location.reload()} />
            </Dropdown>
          )}
        </div>

        <span className="text-[13px] font-bold text-white ml-2 mr-1 max-w-[260px] truncate">{appName}</span>

        <div className="hidden md:flex items-center gap-0.5">
          <div className="relative">
            <MenuButton id="file" label="File" />
            {activeMenu === "file" && (
              <Dropdown>
                <MenuItem label="New Finder Window" onClick={() => openApp("finder")} />
                <MenuItem label="New Sticky Note" onClick={newSticky} />
                <Separator />
                <MenuItem label="Spotlight Search" shortcut="⌃Space" onClick={toggleSpotlight} />
              </Dropdown>
            )}
          </div>

          <div className="relative">
            <MenuButton id="edit" label="Edit" />
            {activeMenu === "edit" && (
              <Dropdown>
                <MenuItem label="Undo" shortcut="⌘Z" disabled />
                <MenuItem label="Redo" shortcut="⌘⇧Z" disabled />
                <Separator />
                <MenuItem label="Cut" shortcut="⌘X" disabled />
                <MenuItem label="Copy" shortcut="⌘C" disabled />
                <MenuItem label="Paste" shortcut="⌘V" disabled />
                <MenuItem label="Select All" shortcut="⌘A" disabled />
              </Dropdown>
            )}
          </div>

          <div className="relative">
            <MenuButton id="view" label="View" />
            {activeMenu === "view" && (
              <Dropdown>
                <MenuItem label={areWidgetsVisible ? "Hide Widgets" : "Show Widgets"} onClick={onToggleWidgets} />
                <Separator />
                <MenuItem label="Enter Full Screen" shortcut="⌃⌘F" disabled />
              </Dropdown>
            )}
          </div>

          <div className="relative">
            <MenuButton id="go" label="Go" />
            {activeMenu === "go" && (
              <Dropdown>
                <MenuItem label="Home" shortcut="⇧⌘H" onClick={() => { window.location.href = "/" }} />
                <MenuItem label="Projects" onClick={() => { window.location.href = "/projects" }} />
                <MenuItem label="Blogs" onClick={() => { window.location.href = "/blogs" }} />
              </Dropdown>
            )}
          </div>

          <div className="relative">
            <MenuButton id="help" label="Help" />
            {activeMenu === "help" && (
              <Dropdown>
                <MenuItem label="Portfolio Help" disabled />
                <Separator />
                <MenuItem label="View on GitHub" onClick={() => window.open("https://github.com/Abhishek764", "_blank")} />
              </Dropdown>
            )}
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3.5 text-white">
          <span className="hidden sm:flex items-center gap-1 text-[12px] tabular-nums">
            {battery.level}%
            {battery.charging
              ? <BatteryCharging size={19} strokeWidth={1.6} className="text-[#30d158]" aria-label="Charging" />
              : <Battery size={19} strokeWidth={1.6} aria-label="Battery" />}
          </span>
          <button className="hover:bg-white/15 rounded p-0.5" onClick={() => setVolume((v) => (v === 0 ? 50 : 0))} aria-label="Toggle sound">
            {volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <Wifi size={15} aria-label="Wi-Fi connected" />
          <button className="hover:bg-white/15 rounded p-0.5" onClick={toggleSpotlight} aria-label="Spotlight Search">
            <Search size={14} />
          </button>
        </div>

        {/* Control Center */}
        <div className="relative">
          <button
            className={`p-0.5 rounded transition-colors ${
              activeMenu === "control-center" ? "bg-white/25" : "hover:bg-white/15"
            }`}
            onClick={() => setActiveMenu(activeMenu === "control-center" ? null : "control-center")}
            aria-label="Control Center"
          >
            <svg width="16" height="14" viewBox="0 0 16 14" fill="none" stroke="currentColor" strokeWidth="1.4" className="text-white">
              <rect x="1" y="1" width="14" height="5" rx="2.5" />
              <circle cx="12.5" cy="3.5" r="1.3" fill="currentColor" stroke="none" />
              <rect x="1" y="8" width="14" height="5" rx="2.5" />
              <circle cx="3.5" cy="10.5" r="1.3" fill="currentColor" stroke="none" />
            </svg>
          </button>
          {activeMenu === "control-center" && (
            <div className="absolute top-[25px] -right-[130px] dropdown-enter z-50 [text-shadow:none]">
              <div className="widget-glass !rounded-2xl !bg-[rgba(96,56,84,0.6)] w-[300px] p-2.5 space-y-2.5 text-white">
                <div className="grid grid-cols-[1fr_92px] gap-2.5">
                  <div className="rounded-xl bg-white/10 p-2.5 space-y-2.5">
                    {[
                      { icon: <Wifi size={14} />, label: "Wi-Fi", sub: "Home" },
                      { icon: <Bluetooth size={14} />, label: "Bluetooth", sub: "On" },
                      { icon: <Radio size={14} />, label: "AirDrop", sub: "Contacts Only" },
                    ].map((t) => (
                      <div key={t.label} className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-[#0a84ff] flex items-center justify-center">{t.icon}</span>
                        <span className="leading-tight">
                          <span className="block text-[12px] font-semibold">{t.label}</span>
                          <span className="block text-[10px] text-white/65">{t.sub}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={toggleTheme}
                    className="rounded-xl bg-white/10 hover:bg-white/15 flex flex-col items-center justify-center gap-2 transition-colors"
                    aria-label={isDark ? "Switch to light appearance" : "Switch to dark appearance"}
                  >
                    <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      {isDark ? <Moon size={15} /> : <Sun size={15} />}
                    </span>
                    <span className="text-[11px] text-white/80">{isDark ? "Dark" : "Light"}</span>
                  </button>
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <p className="text-[12px] font-semibold mb-1.5">Display</p>
                  <input type="range" min={40} max={100} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="cc-slider" aria-label="Display brightness" />
                </div>
                <div className="rounded-xl bg-white/10 p-2.5">
                  <p className="text-[12px] font-semibold mb-1.5">Sound</p>
                  <input type="range" min={0} max={100} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="cc-slider" aria-label="Volume" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Portalled: inside the menu bar its z-index would only count within the bar's stacking context */}
        {brightness < 100 &&
          createPortal(
            <div className="fixed inset-0 z-[9998] pointer-events-none bg-black" style={{ opacity: (100 - brightness) / 100 }} />,
            document.body,
          )}

        <button
          className={`text-[13px] text-white tabular-nums flex gap-2 rounded px-1.5 py-0.5 transition-colors ${activeMenu === "notifications" ? "bg-white/25" : "hover:bg-white/15"}`}
          onClick={() => setActiveMenu(activeMenu === "notifications" ? null : "notifications")}
          aria-label="Notification Center"
          aria-expanded={activeMenu === "notifications"}
        >
          <span>{formattedDate}</span>
          <span>{formattedTime}</span>
        </button>
        {activeMenu === "notifications" && <NotificationCenter onClose={() => setActiveMenu(null)} />}
      </div>
    </div>
  )
}
