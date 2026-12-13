import { Github, Globe, Star } from "lucide-react"
import type { Project } from "@/lib/portfolio"

async function starCount(githubUrl?: string): Promise<number | null> {
  const repo = githubUrl?.match(/github\.com\/([^/]+\/[^/]+)/)?.[1]
  if (!repo) return null
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 60 * 60 * 24 },
    })
    if (!res.ok) return null
    const json: unknown = await res.json()
    const stars = (json as { stargazers_count?: unknown }).stargazers_count
    return typeof stars === "number" ? stars : null
  } catch {
    return null
  }
}

/** Project card with a generated cover; the cover eases in on hover. */
export default async function ProjectTile({ project }: { project: Project }) {
  const count = await starCount(project.githubUrl)
  const stars = count ? count : null
  const [from, to] = project.cover
  const link = "rounded p-0.5 text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 transition-[border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600">
      <div className="relative h-[140px] overflow-hidden" aria-hidden="true">
        <div
          className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          style={{ background: `radial-gradient(120% 90% at 85% 10%, ${from}, transparent 60%), linear-gradient(160deg, ${to}, #0a0a0a)` }}
        >
          <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:22px_22px]" />
          <p className="absolute bottom-3 left-4 right-4 text-[26px] font-semibold leading-[1.05] tracking-tight text-white/90">
            {project.title}
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[17px] font-semibold leading-snug">{project.title}</h3>
          <div className="flex shrink-0 items-center gap-1.5">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={link} aria-label={`${project.title} live site`}>
                <Globe size={17} />
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={link} aria-label={`${project.title} on GitHub`}>
                <Github size={17} />
              </a>
            )}
          </div>
        </div>
        <p className="mt-1.5 flex-1 text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-400">{project.summary}</p>
        <div className="mt-4 flex items-center justify-between gap-3 text-[12px] text-neutral-500">
          <div className="flex items-center gap-2">
            {project.liveUrl && (
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live
              </span>
            )}
            {project.liveUrl && stars !== null && <span>·</span>}
            {stars !== null && (
              <span className="flex items-center gap-1">
                <Star size={12} className="fill-current" /> {stars}
              </span>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-1">
            {project.stack.slice(0, 3).map((t) => (
              <span key={t} className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 dark:bg-neutral-900 dark:text-neutral-400">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
