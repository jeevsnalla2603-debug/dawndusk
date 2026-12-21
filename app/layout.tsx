import type { Metadata } from "next"
import "./globals.css"


export const metadata: Metadata = {
  title: "DawnDusk | Incident review",
  description:
    "Turn incident timelines into editable postmortems, review source evidence and assign follow-up work.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-[#0a0a0f] text-[#e4e4f0]">
        {children}
      </body>
    </html>
  )
}
