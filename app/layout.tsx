import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Postmortem Copilot — Turn incident chaos into structured postmortems",
  description:
    "Paste your on-call notes, Slack thread, and log snippets. Get a professional, blameless postmortem in seconds — powered by Claude.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#0a0a0f] text-[#e4e4f0]">
        {children}
      </body>
    </html>
  )
}
