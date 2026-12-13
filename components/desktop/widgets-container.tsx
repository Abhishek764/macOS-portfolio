"use client"

import type React from "react"
import ClockWidget from "@/components/widgets/clock"
import CalendarWidget from "@/components/widgets/calendar"
import WeatherWidget from "@/components/widgets/weather"
import type { WidgetData, WidgetId } from "@/hooks/use-widgets"

const WIDGETS: Record<WidgetId, React.ComponentType<{ onClose: () => void }>> = {
  clock: ClockWidget,
  calendar: CalendarWidget,
  weather: WeatherWidget,
}

interface WidgetsContainerProps {
  widgets: WidgetData[]
  areWidgetsVisible: boolean
  updateWidgetPosition: (id: WidgetId, position: { x: number; y: number }) => void
  toggleWidgetVisibility: (id: WidgetId) => void
  desktopRef: React.RefObject<HTMLDivElement | null>
}

export default function WidgetsContainer({
  widgets,
  areWidgetsVisible,
  updateWidgetPosition,
  toggleWidgetVisibility,
  desktopRef,
}: WidgetsContainerProps) {
  if (!areWidgetsVisible) return null

  return (
    <>
      {widgets.map((widget) => {
        if (!widget.visible) return null
        const Widget = WIDGETS[widget.id]
        return (
          <div
            key={widget.id}
            className="absolute z-10 animate-fade-in"
            style={{
              left: `${widget.position.x}px`,
              top: `${widget.position.y}px`,
              touchAction: "none",
            }}
            onMouseDown={(e) => {
              const target = e.target as HTMLElement
              if (target !== e.currentTarget && !target.closest(".widget-drag-handle")) return
              const startX = e.clientX
              const startY = e.clientY
              const { x: startLeft, y: startTop } = widget.position
              const { width, height } = e.currentTarget.getBoundingClientRect()

              const handleMouseMove = (moveEvent: MouseEvent) => {
                let newX = startLeft + moveEvent.clientX - startX
                let newY = startTop + moveEvent.clientY - startY
                const desktopRect = desktopRef.current?.getBoundingClientRect()
                if (desktopRect) {
                  newX = Math.max(0, Math.min(newX, desktopRect.width - width))
                  newY = Math.max(0, Math.min(newY, desktopRect.height - height))
                }
                updateWidgetPosition(widget.id, { x: newX, y: newY })
              }

              const handleMouseUp = () => {
                document.removeEventListener("mousemove", handleMouseMove)
                document.removeEventListener("mouseup", handleMouseUp)
              }

              document.addEventListener("mousemove", handleMouseMove)
              document.addEventListener("mouseup", handleMouseUp)
            }}
          >
            <Widget onClose={() => toggleWidgetVisibility(widget.id)} />
          </div>
        )
      })}
    </>
  )
}
