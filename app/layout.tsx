import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import Providers from "./providers"
import { profile } from "@/lib/portfolio"

const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");document.documentElement.classList.toggle("dark",t?t!=="light":!matchMedia("(prefers-color-scheme: light)").matches)}catch(e){}`

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: `${profile.name} · ${profile.role}`, template: `%s · ${profile.name}` },
  description: `Portfolio of ${profile.name}, ${profile.role}. Projects, writing, and a macOS-style desktop at /os.`,
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
  icons: {
    icon: "/icons/jin.jpg",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint; with none saved, follow the OS. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
