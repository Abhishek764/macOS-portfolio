"use client"

import { useState, useCallback, useEffect } from "react"

export type WidgetId = "clock" | "calendar" | "weather"

export interface WidgetData {
  id: WidgetId
  visible: boolean
  position: { x: number; y: number }
}

const STORAGE_KEY = "widgets-v4"

const DEFAULT_WIDGETS: WidgetData[] = [
  { id: "clock", visible: true, position: { x: 24, y: 22 } },
  { id: "calendar", visible: true, position: { x: 190, y: 22 } },
  { id: "weather", visible: true, position: { x: 24, y: 188 } },
]

const isWidgetId = (id: unknown): id is WidgetId => DEFAULT_WIDGETS.some((w) => w.id === id)

// Keep saved positions for known widgets; anything missing falls back to its default.
function parseSaved(raw: string | null): WidgetData[] {
  if (!raw) return DEFAULT_WIDGETS
  try {
    const saved: unknown = JSON.parse(raw)
    if (!Array.isArray(saved)) return DEFAULT_WIDGETS
    const known = new Map(
      saved
        .filter((w): w is WidgetData => isWidgetId(w?.id) && typeof w?.position?.x === "number" && typeof w?.position?.y === "number")
        .map((w) => [w.id, { id: w.id, visible: w.visible !== false, position: w.position }]),
    )
    return DEFAULT_WIDGETS.map((w) => known.get(w.id) ?? w)
  } catch {
    return DEFAULT_WIDGETS
  }
}

export function useWidgets() {
  const [areWidgetsVisible, setAreWidgetsVisible] = useState(true)
  const [widgets, setWidgets] = useState<WidgetData[]>(DEFAULT_WIDGETS)

  useEffect(() => {
    try {
      const savedVisible = localStorage.getItem("widgets-visible")
      if (savedVisible !== null) setAreWidgetsVisible(savedVisible === "true")
      setWidgets(parseSaved(localStorage.getItem(STORAGE_KEY)))
    } catch (error) {
      console.error("Error loading widget preferences:", error)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets))
    } catch (error) {
      console.error("Error saving widget positions:", error)
    }
  }, [widgets])

  useEffect(() => {
    try {
      localStorage.setItem("widgets-visible", areWidgetsVisible.toString())
    } catch (error) {
      console.error("Error saving widget visibility:", error)
    }
  }, [areWidgetsVisible])

  const updateWidgetPosition = useCallback((id: WidgetId, position: { x: number; y: number }) => {
    setWidgets((prev) => prev.map((widget) => (widget.id === id ? { ...widget, position } : widget)))
  }, [])

  const toggleWidgetVisibility = useCallback((id: WidgetId) => {
    setWidgets((prev) => prev.map((widget) => (widget.id === id ? { ...widget, visible: !widget.visible } : widget)))
  }, [])

  const toggleAllWidgets = useCallback(() => {
    setAreWidgetsVisible((prev) => !prev)
  }, [])

  return {
    widgets,
    areWidgetsVisible,
    updateWidgetPosition,
    toggleWidgetVisibility,
    toggleAllWidgets,
  }
}
