import type { Metadata, Viewport } from "next"
import { Geist } from "next/font/google"
import type { ReactNode } from "react"
import { SITE_NAME } from "@/lib/site"
import "./globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const about = "Turn your resume, LinkedIn and GitHub into a portfolio website you can download."

export const metadata: Metadata = {
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: about,
  openGraph: { type: "website", siteName: SITE_NAME, title: SITE_NAME, description: about },
}
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" }

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={geist.variable}><body>{children}</body></html>
}
