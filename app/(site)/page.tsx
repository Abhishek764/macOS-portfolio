import NavPill from "@/components/site/nav-pill"
import ProfileHeader from "@/components/site/profile-header"
import Intro from "@/components/site/intro"
import ContributionGraph from "@/components/site/contribution-graph"
import ProjectTile from "@/components/site/project-tile"
import ViewAll from "@/components/site/view-all"
import { projects } from "@/lib/portfolio"
import BlogTile from "@/components/site/blog-tile"
import { getPosts } from "@/lib/blogs"
import TechStack from "@/components/site/tech-stack"
import Contact from "@/components/site/contact"

export default function Home() {
  const posts = getPosts().slice(0, 2)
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
      {posts.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl">Blogs</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {posts.map((p) => <BlogTile key={p.slug} post={p} />)}
          </div>
          <ViewAll href="/blogs" />
        </section>
      )}
      <TechStack />
      <Contact />
    </>
  )
}
