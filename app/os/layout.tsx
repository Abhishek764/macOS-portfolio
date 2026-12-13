import type React from "react"
import type { Metadata } from "next"
import "./os.css"

export const metadata: Metadata = { title: "macOS" }

export default function OsLayout({ children }: { children: React.ReactNode }) {
  return children
}
