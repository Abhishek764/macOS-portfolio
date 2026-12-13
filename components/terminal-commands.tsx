import type { ReactNode } from "react"
import repos from "@/lib/github-repos.json"
import { profile, projects } from "@/lib/portfolio"
import { DOCK_APPS, openApp, type AppId, type DocumentId } from "@/lib/os"

interface Repo {
  name: string
  description: string
  language: string | null
  url: string
  homepage?: string | null
  pushedAt: string
}

const allRepos = (repos as Repo[]).slice().sort((a, b) => b.pushedAt.localeCompare(a.pushedAt))

const DOCUMENT_IDS: DocumentId[] = ["about", "resume", "contact", "photos", "certifications"]
export const OPENABLE: AppId[] = [...DOCK_APPS, ...DOCUMENT_IDS]
export const REPO_NAMES = allRepos.map((r) => r.name)

const HELP: [string, string][] = [
  ["help", "show this list"],
  ["about", "who I am"],
  ["projects", "my GitHub repositories"],
  ["skills", "technical skills"],
  ["contact", "email and social links"],
  ["resume", "resume variants"],
  ["certifications", "my certifications"],
  ["open <app>", "open an app or document"],
  ["repo <name>", "open a repository in Safari"],
  ["ls", "list Applications, Documents, Projects"],
  ["whoami", "print the current user"],
  ["neofetch", "about this desktop"],
  ["gallery", "open Photos"],
  ["wallpaper", "open System Settings"],
  ["history", "show command history"],
  ["pwd", "print working directory"],
  ["date", "print the date and time"],
  ["echo <text>", "print text"],
  ["clear", "clear the screen (Ctrl+L)"],
]

export const COMMAND_NAMES = [...new Set(HELP.map(([c]) => c.split(" ")[0]))].sort()

const APP_NAMES: Record<string, string> = {
  finder: "Finder", safari: "Safari", terminal: "Terminal", settings: "System Settings",
  textedit: "TextEdit", calendar: "Calendar", music: "Music", games: "Games",
}

const DOC_NAMES: Record<DocumentId, string> = {
  about: "About Me.txt", resume: "Resume.pdf", contact: "Contact", photos: "Photos", certifications: "Certifications",
}

const dim = "text-white/50"
const link = "text-sky-400 underline underline-offset-2"

function Heading({ children }: { children: ReactNode }) {
  return <p className="text-emerald-400">{children}</p>
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <span className="text-sky-400">{title}</span>
      <p className="pl-4 text-white/80">{items.join("   ")}</p>
    </div>
  )
}

function oneLine(text: string) {
  const first = text.split(/(?<=[.!?])\s/)[0]
  return first.length > 96 ? `${first.slice(0, 93)}...` : first
}

function openRepo(name: string): ReactNode {
  const q = name.toLowerCase()
  const repo = allRepos.find((r) => r.name.toLowerCase() === q) ?? allRepos.find((r) => r.name.toLowerCase().startsWith(q))
  if (!repo) return <p className="text-red-400">repo: no repository named "{name}". Run projects to list them.</p>
  openApp("safari", repo.homepage || repo.url)
  return <p className={dim}>opening {repo.name} in Safari...</p>
}

function openTarget(target: string): ReactNode {
  const id = OPENABLE.find((a) => a === target.toLowerCase())
  if (!id) return <p className="text-red-400">open: unknown app "{target}". Try: {OPENABLE.join(", ")}</p>
  openApp(id)
  return <p className={dim}>opening {id}...</p>
}

/** Returns the output for a command, or null when the name is unknown. "clear" is handled by the terminal. */
export function runCommand(name: string, args: string[], history: string[]): ReactNode | null {
  switch (name) {
    case "help":
      return (
        <div className="grid grid-cols-[max-content_1fr] gap-x-6">
          {HELP.map(([cmd, desc]) => (
            <div key={cmd} className="contents">
              <span className="text-amber-300">{cmd}</span>
              <span className="text-white/70">{desc}</span>
            </div>
          ))}
        </div>
      )

    case "about":
      return (
        <div className="space-y-1">
          <Heading>{profile.name} - {profile.role}</Heading>
          <p>DevOps engineer and full-stack developer working with AWS, Kubernetes, CI/CD, GitOps and AI-powered applications.</p>
          <p>Open-source contributor to Open Library (Internet Archive), 2 merged PRs.</p>
          <p className={dim}>B.Tech CSE, Lovely Professional University (2020-2025), CGPA 7.1 | {profile.location.label}</p>
        </div>
      )

    case "projects":
      return (
        <div className="space-y-1">
          <Heading>{allRepos.length} repositories on github.com/{profile.githubUser}</Heading>
          {allRepos.map((r) => (
            <div key={r.name}>
              <span className="text-sky-400">{r.name}</span> <span className="text-amber-300">{r.language ?? "-"}</span>
              <p className="pl-4 text-white/60">{r.description ? oneLine(r.description) : "no description"}</p>
            </div>
          ))}
          <p className={dim}>run repo &lt;name&gt; to open one in Safari</p>
        </div>
      )

    case "skills":
      return (
        <div className="grid grid-cols-[max-content_1fr] gap-x-6">
          {[
            ["Languages", "C++, JavaScript, Python, Java, Bash"],
            ["Frameworks", "Next.js, React, Node.js, FastAPI, Express, Tailwind, LangChain"],
            ["DevOps & Cloud", "Docker, Kubernetes (EKS), Helm, ArgoCD, Jenkins, Terraform, AWS"],
            ["Security", "SonarQube, Trivy, KMS, IAM, Prometheus, Grafana, Git"],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <span className="text-sky-400">{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      )

    case "contact":
      return (
        <div className="space-y-0.5">
          <p>email    <a href={`mailto:${profile.email}`} className={link}>{profile.email}</a></p>
          {Object.entries(profile.socials).map(([k, url]) => (
            <p key={k}>{k.padEnd(8)} <a href={url} target="_blank" rel="noopener noreferrer" className={link}>{url.replace("https://", "")}</a></p>
          ))}
        </div>
      )

    case "resume":
      return (
        <div className="space-y-0.5">
          <p>Full-Stack: Next.js, FastAPI, AWS, AI/ML, open source</p>
          <p>DevOps: Terraform, EKS, Jenkins, ArgoCD, GitOps, SonarQube</p>
          <p className={dim}>run open resume to download either one</p>
        </div>
      )

    case "certifications":
      return (
        <div className="space-y-0.5">
          <p>Cloud Computing <span className={dim}>NPTEL, Sept-Nov 2024</span></p>
          <p>Full Stack Development using MERN <span className={dim}>CipherSchools, June-July 2024</span></p>
          <p>Data Structures And Algorithms <span className={dim}>Udemy (Abdul Bari), Feb-May 2024</span></p>
          <p className={dim}>run open certifications to view them</p>
        </div>
      )

    case "open":
      return args[0] ? openTarget(args[0]) : <p className="text-red-400">usage: open &lt;app&gt;   ({OPENABLE.join(", ")})</p>

    case "repo":
      return args[0] ? openRepo(args[0]) : <p className="text-red-400">usage: repo &lt;name&gt;</p>

    case "gallery":
      openApp("photos")
      return <p className={dim}>opening Photos...</p>

    case "wallpaper":
      openApp("settings")
      return <p className={dim}>opening System Settings...</p>

    case "whoami":
      return <p>{profile.name.toLowerCase()} <span className={dim}>- {profile.role}</span></p>

    case "ls":
      return (
        <div className="space-y-1">
          <Section title="Applications" items={DOCK_APPS.map((a) => APP_NAMES[a] ?? a)} />
          <Section title="Documents" items={DOCUMENT_IDS.map((d) => DOC_NAMES[d])} />
          <Section title="Projects" items={projects.filter((p) => p.featured).map((p) => p.title)} />
        </div>
      )

    case "history":
      return (
        <div>
          {history.map((h, i) => (
            <p key={i}><span className={dim}>{String(i + 1).padStart(4)}  </span>{h}</p>
          ))}
        </div>
      )

    case "neofetch":
      return (
        <div className="grid grid-cols-[max-content_1fr] gap-x-4">
          <span className="col-span-2 text-emerald-400">{profile.shortName.toLowerCase()}@Portfolio</span>
          {[
            ["OS", "macOS Portfolio (web)"],
            ["Built with", "Next.js 15, React 18, Tailwind"],
            ["Shell", "Terminal.app"],
            ["Location", profile.location.label],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <span className="text-amber-300">{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      )

    case "pwd":
      return <p>/Users/{profile.shortName.toLowerCase()}/Portfolio</p>

    case "date":
      return <p>{new Date().toString()}</p>

    case "echo":
      return <p>{args.join(" ")}</p>

    default:
      return null
  }
}
