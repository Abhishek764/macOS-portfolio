import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PostHeader, TableOfContents } from "@/components/site/post-chrome"
import { formatDate, getPost, getPosts } from "@/lib/blogs"

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const post = getPost((await params).slug)
  return post ? { title: post.title, description: post.summary } : {}
}

export default async function PostPage({ params }: { params: Params }) {
  const post = getPost((await params).slug)
  if (!post) notFound()

  return (
    <>
      <PostHeader />
      <TableOfContents items={post.toc} />
      <article className="mt-12">
        {post.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover} alt="" className="mb-10 w-full rounded-lg" />
        )}
        <h1 className="text-[40px] font-bold leading-[1.1] tracking-tight sm:text-[48px]">{post.title}</h1>
        {post.summary && <p className="mt-6 text-[18px] leading-relaxed text-neutral-600 dark:text-neutral-400">{post.summary}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-2 text-[13px] text-neutral-500">
          {post.tags.map((t) => (
            <span key={t} className="rounded-full border border-neutral-300 px-3 py-0.5 dark:border-neutral-700">{t}</span>
          ))}
          <span className="ml-auto">{formatDate(post.date)}</span>
        </div>
        <div className="post-body mt-10" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
    </>
  )
}
