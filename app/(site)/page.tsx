import NavPill from "@/components/site/nav-pill"
import ProfileHeader from "@/components/site/profile-header"
import Intro from "@/components/site/intro"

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
    </>
  )
}
