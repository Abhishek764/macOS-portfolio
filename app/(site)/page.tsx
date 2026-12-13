import NavPill from "@/components/site/nav-pill"
import ProfileHeader from "@/components/site/profile-header"

export default function Home() {
  return (
    <>
      <NavPill />
      <div className="mt-10">
        <ProfileHeader />
      </div>
    </>
  )
}
