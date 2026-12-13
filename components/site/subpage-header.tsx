import Link from "next/link"
import { Home } from "lucide-react"
import SiteControls from "@/components/site/site-controls"

/** Header for inner pages: a home button on the left, sound/theme controls on the right. */
export default function SubpageHeader() {
  return (
    <div className="flex items-center justify-between">
      <Link
        href="/"
        aria-label="Home"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-800/80 dark:text-neutral-200 dark:hover:bg-neutral-700"
      >
        <Home size={15} className="fill-current" />
      </Link>
      <SiteControls />
    </div>
  )
}
