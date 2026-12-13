import type { Metadata } from "next"
import SubpageHeader from "@/components/site/subpage-header"
import BlogTile from "@/components/site/blog-tile"
import { getPosts } from "@/lib/blogs"

export const metadata: Metadata = { title: "Blogs" }

export default function BlogsPage() {
  const posts = getPosts()
  return (
    <>
      <SubpageHeader />
      <h1 className="mt-24 text-2xl">My Blogs</h1>
      {posts.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {posts.map((p) => <BlogTile key={p.slug} post={p} />)}
        </div>
      ) : (
        <p className="mt-8 rounded-xl border border-dashed border-neutral-300 p-8 text-center text-[14px] text-neutral-500 dark:border-neutral-800">
          No posts yet. Writing is on the way.
        </p>
      )}
    </>
  )
}
