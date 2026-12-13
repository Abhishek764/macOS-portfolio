import type React from "react"
import { Github, Linkedin, Mail } from "lucide-react"
import { profile } from "@/lib/portfolio"

function Chip({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  const external = href.startsWith("http")
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center gap-1.5 rounded-md border border-neutral-300 px-2.5 py-1 align-middle text-[12px] font-semibold text-neutral-900 transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-neutral-100 active:translate-y-0 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-900"
    >
      {icon}
      {children}
    </a>
  )
}

export default function Intro() {
  const strong = "font-medium text-neutral-900 dark:text-white"
  return (
    <div className="space-y-5 text-[15px] text-neutral-500 dark:text-neutral-400">
      <p>
        <span className={strong}>hi, i&apos;m {profile.shortName.toLowerCase()}</span>, a full-stack &amp; devops engineer from india.
      </p>
      <p className="flex flex-wrap items-center gap-2">
        <span>i build web apps and the infrastructure they run on,</span>
        <span className={strong}>open source too</span>
        <Chip href={profile.socials.github} icon={<Github size={13} />}>GitHub</Chip>
      </p>
      <p className="flex flex-wrap items-center gap-2">
        <span>have a role or project in mind?</span>
        <span className={strong}>let&apos;s talk</span>
        <Chip href={profile.socials.linkedin} icon={<Linkedin size={13} />}>LinkedIn</Chip>
        <span className="text-[13px] text-neutral-400 dark:text-neutral-500">or</span>
        <Chip href={`mailto:${profile.email}`} icon={<Mail size={13} />}>Email me</Chip>
      </p>
    </div>
  )
}
