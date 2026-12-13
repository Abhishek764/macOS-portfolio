import type React from "react"
import type { Metadata } from "next"
import "./globals.css"
import Providers from "./providers"

const THEME_SCRIPT = `try{document.documentElement.classList.toggle("dark",localStorage.getItem("theme")!=="light")}catch(e){}`

export const metadata: Metadata = {
  title: "abhi.dev",
  description: "Developer portfolio with macOS-style interface",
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
        {/* Apply the saved theme before first paint; dark is the default. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
