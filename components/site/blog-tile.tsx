import Link from "next/link"
import { ArrowRight, CalendarDays } from "lucide-react"
import { formatDate, type PostMeta } from "@/lib/blogs"

export default function BlogTile({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 transition-[border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-neutral-400 dark:border-neutral-800 dark:hover:border-neutral-600"
    >
      <div className="relative h-[140px] overflow-hidden bg-neutral-900" aria-hidden="true">
        {post.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover} alt="" className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]" />
        ) : (
          <div className="flex h-full items-end bg-[radial-gradient(120%_90%_at_85%_10%,#3f3f46,transparent_60%),linear-gradient(160deg,#18181b,#0a0a0a)] p-4 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]">
            <span className="font-mono text-[12px] text-neutral-400">/blogs/{post.slug}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-[19px] font-semibold leading-snug">{post.title}</h3>
        <p className="mt-3 line-clamp-3 flex-1 text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-400">{post.summary}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {post.tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">{t}</span>
          ))}
          {post.tags.length > 3 && <span className="rounded bg-neutral-100 px-2 py-0.5 text-[11px] font-medium dark:bg-neutral-900">+{post.tags.length - 3}</span>}
        </div>
        <div className="mt-4 flex items-center justify-between text-[13px] text-neutral-500">
          <span className="flex items-center gap-1.5"><CalendarDays size={13} /> {formatDate(post.date)}</span>
          <span className="flex items-center gap-1 text-neutral-900 dark:text-white">
            Read More <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  )
}
