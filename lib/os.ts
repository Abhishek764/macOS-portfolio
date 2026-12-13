/** Apps the desktop can open. Each one renders in a single window whose id is the app id. */
export type AppId = "finder" | "safari" | "terminal" | "settings" | "textedit" | "calendar" | "music" | "games"

export const OPEN_APP_EVENT = "os:open-app"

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
