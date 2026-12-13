export default function SiteFooter() {
  return (
    <footer className="mt-24">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-neutral-400 to-transparent dark:via-neutral-600" />
      <nav className="mt-10 flex justify-center gap-6 text-[13px] text-neutral-500">
        <a href="/sitemap.xml" className="transition-colors hover:text-neutral-900 dark:hover:text-white">Sitemap</a>
        <a href="/rss.xml" className="transition-colors hover:text-neutral-900 dark:hover:text-white">RSS Feed</a>
      </nav>
    </footer>
  )
}
