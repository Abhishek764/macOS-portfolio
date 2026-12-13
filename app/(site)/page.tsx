import NavPill from "@/components/site/nav-pill"
import ProfileHeader from "@/components/site/profile-header"
import Intro from "@/components/site/intro"
import ContributionGraph from "@/components/site/contribution-graph"
import ProjectTile from "@/components/site/project-tile"
import ViewAll from "@/components/site/view-all"
import { projects } from "@/lib/portfolio"

export default function Home() {
  return (
    <>
      <NavPill />
      <div className="mt-10">
        <ProfileHeader />
      </div>
      <section className="mt-12">
        <Intro />
      </section>
      <section className="mt-12">
        <ContributionGraph />
      </section>
      <section className="mt-16">
        <h2 className="text-2xl">Projects</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {projects.filter((p) => p.featured).slice(0, 4).map((p) => <ProjectTile key={p.slug} project={p} />)}
        </div>
        <ViewAll href="/projects" />
      </section>
    </>
  )
}
