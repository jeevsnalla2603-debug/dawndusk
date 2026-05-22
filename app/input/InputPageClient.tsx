"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import IncidentForm from "@/components/input/IncidentForm"

export default function InputPageClient() {
  const searchParams = useSearchParams()
  const isDemo = searchParams.get("demo") === "true"

  return (
    <div className="min-h-screen">
      <nav className="border-b border-[#1e1e2e] px-4 py-4">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-[#6b6b80] hover:text-[#e4e4f0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </div>
      </nav>
      <IncidentForm preloadDemo={isDemo} />
    </div>
  )
}
