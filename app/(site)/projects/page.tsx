import type { Metadata } from "next"
import SubpageHeader from "@/components/site/subpage-header"
import ProjectTile from "@/components/site/project-tile"
import { projects } from "@/lib/portfolio"

export const metadata: Metadata = { title: "Projects" }

export default function ProjectsPage() {
  return (
    <>
      <SubpageHeader />
      <h1 className="mt-24 text-2xl">All Projects</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {projects.map((p) => <ProjectTile key={p.slug} project={p} />)}
      </div>
    </>
  )
}
