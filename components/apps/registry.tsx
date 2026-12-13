import dynamic from "next/dynamic"
import type { ComponentType } from "react"
import type { AppProps, DockAppId } from "@/lib/os"

export interface AppSpec {
  title: string
  size: { width: number; height: number }
  /** The app draws its own toolbar with the traffic lights inside it. */
  unified: boolean
  Component: ComponentType<AppProps>
}

const load = (loader: () => Promise<{ default: ComponentType<AppProps> }>) => dynamic(loader, { ssr: false })

export const APPS: Record<DockAppId, AppSpec> = {
  finder: { title: "Finder", size: { width: 900, height: 520 }, unified: true, Component: load(() => import("./finder")) },
  safari: { title: "Safari", size: { width: 980, height: 620 }, unified: true, Component: load(() => import("./safari")) },
  terminal: { title: "Terminal", size: { width: 720, height: 460 }, unified: false, Component: load(() => import("@/components/terminal")) },
  settings: { title: "System Settings", size: { width: 780, height: 540 }, unified: true, Component: load(() => import("./settings")) },
  textedit: { title: "TextEdit", size: { width: 760, height: 520 }, unified: true, Component: load(() => import("./textedit")) },
  calendar: { title: "Calendar", size: { width: 900, height: 600 }, unified: true, Component: load(() => import("./calendar")) },
  music: { title: "Music", size: { width: 900, height: 600 }, unified: true, Component: load(() => import("./music")) },
  games: { title: "Games", size: { width: 900, height: 600 }, unified: true, Component: load(() => import("./games")) },
}
