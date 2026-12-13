import Image from "next/image"
import SiteControls from "@/components/site/site-controls"
import { profile } from "@/lib/portfolio"

export default function ProfileHeader() {
  return (
    <header className="flex items-center gap-4">
      <div className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl border border-neutral-200 p-1 dark:border-neutral-800">
        <Image src={profile.avatar} alt={profile.name} width={160} height={160} priority className="h-full w-full rounded-lg object-cover" />
      </div>
      <div className="flex-1">
        <h1 className="text-2xl leading-tight">{profile.name}</h1>
        <p className="mt-0.5 text-sm font-medium text-neutral-600 dark:text-neutral-300">{profile.role}</p>
      </div>
      <SiteControls />
    </header>
  )
}
