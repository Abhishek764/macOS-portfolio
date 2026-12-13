import { Mail } from "lucide-react"
import { profile } from "@/lib/portfolio"

const PROMPTS = [
  { color: "text-sky-500", title: "Hiring for full-stack or DevOps?", body: "I'm open to roles where I ship product and own the infrastructure behind it." },
  { color: "text-emerald-500", title: "Need a pipeline or platform built?", body: "CI/CD, Kubernetes, Terraform: I can help you get it running and keep it running." },
  { color: "text-orange-500", title: "Just want to say hi?", body: "My inbox is always open." },
]

export default function Contact() {
  return (
    <section className="mt-24 grid overflow-hidden rounded-sm sm:grid-cols-2">
      <div className="bg-neutral-100 p-6 sm:p-7 dark:bg-neutral-900">
        <p className="text-[12px] text-neutral-500">Start here</p>
        <h2 className="mt-1 text-[30px] font-semibold leading-[1.15] tracking-tight">Got a role, a project or an idea? Let&apos;s talk it through.</h2>
        <div className="mt-10 space-y-7">
          {PROMPTS.map((p) => (
            <div key={p.title}>
              <p className={`text-[15px] font-semibold ${p.color}`}>{p.title}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-400">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
        <span className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 animate-[spin_12s_linear_infinite] rounded-full border border-dashed border-neutral-400 motion-reduce:animate-none dark:border-neutral-600" />
          <Mail size={20} className="text-neutral-600 dark:text-neutral-300" />
        </span>
        <p className="mt-6 text-[17px] font-semibold">Ready to talk?</p>
        <p className="mt-3 max-w-[240px] text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-400">
          Send a note about what you&apos;re building and I&apos;ll get back to you.
        </p>
        <a
          href={`mailto:${profile.email}`}
          className="mt-8 inline-flex items-center gap-2 rounded-md border border-neutral-300 px-4 py-2 text-[14px] font-medium transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          <Mail size={15} /> Email me
        </a>
        <hr className="my-8 w-full max-w-[200px] border-neutral-200 dark:border-neutral-800" />
        <blockquote className="max-w-[240px] text-[13px] text-neutral-500">
          &ldquo;Simplicity is prerequisite for reliability.&rdquo;
          <footer className="mt-1 text-[12px]">Edsger W. Dijkstra</footer>
        </blockquote>
      </div>
    </section>
  )
}
