import type React from "react"
import { Geist, Geist_Mono } from "next/font/google"
import LiveClock from "@/components/site/live-clock"
import DevCorner from "@/components/site/dev-corner"
import SiteFooter from "@/components/site/site-footer"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${geist.variable} ${geistMono.variable} site min-h-screen bg-white text-neutral-900 dark:bg-black dark:text-neutral-50`}>
      <LiveClock />
      <DevCorner />
      <main className="mx-auto w-full max-w-[672px] px-5 pt-24 pb-16 sm:pt-28">
        {children}
        <SiteFooter />
      </main>
    </div>
  )
}
