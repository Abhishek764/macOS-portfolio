import repos from "@/lib/github-repos.json"
import { projects } from "@/lib/portfolio"
import { DOCK_APPS, openApp, type AppId, type DockAppId } from "@/lib/os"

export type FolderName = "AirDrop" | "Recents" | "Applications" | "Desktop" | "Documents" | "Projects" | "Blogs" | "Mac" | "Trash"

export type ItemIcon =
  | { type: "repo"; label: string }
  | { type: "file"; ext: string }
  | { type: "folder"; glyph: "contact" | "award" | "image" | "gamepad" | "music" | "blog" }
  | { type: "app"; id: DockAppId }

export interface FinderItem {
  id: string
  name: string
  kind: string
  icon: ItemIcon
  modified?: string
  stars?: number
  open: () => void
}

interface Repo {
  name: string
  language: string | null
  stars: number
  url: string
  homepage?: string | null
  pushedAt: string
}

const allRepos = repos as Repo[]
const byRecent = [...allRepos].sort((a, b) => b.pushedAt.localeCompare(a.pushedAt))

const APP_NAMES: Record<DockAppId, string> = {
  finder: "Finder", safari: "Safari", terminal: "Terminal", settings: "System Settings",
  textedit: "TextEdit", calendar: "Calendar", music: "Music", games: "Games",
}

function repoItem(r: Repo): FinderItem {
  return {
    id: `repo:${r.name}`,
    name: r.name,
    kind: "Repository",
    icon: { type: "repo", label: r.language ?? "" },
    modified: r.pushedAt,
    stars: r.stars,
    open: () => openApp("safari", r.homepage || r.url),
  }
}

const appItem = (id: AppId, name: string, kind: string, icon: ItemIcon): FinderItem => ({ id: `app:${id}:${name}`, name, kind, icon, open: () => openApp(id) })

const aboutMe = appItem("about", "About Me.txt", "Plain Text Document", { type: "file", ext: "TXT" })

const featuredUrls = new Set(projects.flatMap((p) => (p.featured && p.githubUrl ? [p.githubUrl.toLowerCase()] : [])))

function featuredItems(): FinderItem[] {
  return projects
    .filter((p) => p.featured)
    .map((p) => {
      const repo = allRepos.find((r) => p.githubUrl && r.url.toLowerCase() === p.githubUrl.toLowerCase())
      const target = p.liveUrl || p.githubUrl
      return {
        id: `project:${p.slug}`,
        name: p.title,
        kind: "Project",
        icon: { type: "repo", label: repo?.language ?? "" } as ItemIcon,
        modified: repo?.pushedAt,
        stars: repo?.stars,
        open: () => target && openApp("safari", target),
      }
    })
}

export function folderItems(folder: FolderName): FinderItem[] {
  switch (folder) {
    case "Projects":
      return allRepos.map(repoItem)
    case "Recents":
      return [...featuredItems(), ...byRecent.filter((r) => !featuredUrls.has(r.url.toLowerCase())).slice(0, 6).map(repoItem), aboutMe]
    case "Documents":
      return [
        aboutMe,
        appItem("resume", "Resume.pdf", "PDF Document", { type: "file", ext: "PDF" }),
        appItem("contact", "Contact", "Folder", { type: "folder", glyph: "contact" }),
        appItem("certifications", "Certifications", "Folder", { type: "folder", glyph: "award" }),
        appItem("photos", "Photos", "Folder", { type: "folder", glyph: "image" }),
      ]
    case "Applications":
      return DOCK_APPS.map((id) => appItem(id, APP_NAMES[id], "Application", { type: "app", id }))
    case "Desktop":
      return [
        appItem("games", "Games", "Folder", { type: "folder", glyph: "gamepad" }),
        appItem("music", "Music", "Folder", { type: "folder", glyph: "music" }),
      ]
    case "Blogs":
      return [{ id: "blogs:all", name: "All posts", kind: "Folder", icon: { type: "folder", glyph: "blog" }, open: () => openApp("safari", "/blogs") }]
    default:
      return []
  }
}

export function normalizeFolder(arg?: string): FolderName {
  const names: FolderName[] = ["AirDrop", "Recents", "Applications", "Desktop", "Documents", "Projects", "Blogs", "Trash"]
  return names.find((n) => n.toLowerCase() === arg?.trim().toLowerCase()) ?? "Recents"
}
