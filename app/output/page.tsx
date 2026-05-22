"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, AlertCircle } from "lucide-react"
import { usePostmortemStore } from "@/store/postmortem"
import StreamingView from "@/components/output/StreamingView"
import PostmortemEditor from "@/components/output/PostmortemEditor"

export default function OutputPage() {
  const router = useRouter()
  const { phase, streamingText, error, incident } = usePostmortemStore()

  // If no incident in store (e.g. direct navigation), redirect to input
  useEffect(() => {
    if (phase === "idle" && !incident) {
      router.replace("/input")
    }
  }, [phase, incident, router])

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-[#1e1e2e] px-4 py-4 sticky top-0 bg-[#0a0a0f]/95 backdrop-blur z-10">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link
            href="/input"
            className="inline-flex items-center gap-1.5 text-sm text-[#6b6b80] hover:text-[#e4e4f0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            New incident
          </Link>
          {phase === "ready" && (
            <span className="text-xs text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Ready to edit
            </span>
          )}
        </div>
      </nav>

      {/* Error state */}
      {phase === "error" && error && (
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="flex items-start gap-3 p-4 rounded-xl border border-red-500/30 bg-red-500/10">
            <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-red-400">Generation failed</p>
              <p className="text-sm text-[#6b6b80]">{error}</p>
              <p className="text-xs text-[#6b6b80] mt-2">
                Missing API key?{" "}
                <span className="font-mono text-[#e4e4f0]/60">ANTHROPIC_API_KEY</span>{" "}
                is not set. See{" "}
                <span className="font-mono text-[#e4e4f0]/60">.env.example</span>.
                Without a key, demo mode uses mocked responses automatically.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Streaming phase */}
      {(phase === "streaming" || phase === "parsing") && (
        <StreamingView
          text={streamingText}
          phase={phase}
        />
      )}

      {/* Ready: structured editor */}
      {phase === "ready" && <PostmortemEditor />}
    </div>
  )
}
