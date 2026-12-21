"use client"

import { useEffect } from "react"
import { useGenerate } from '@/hooks/useGenerate'
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, AlertCircle } from "lucide-react"
import { usePostmortemStore } from "@/store/postmortem"
import StreamingView from "@/components/output/StreamingView"
import PostmortemEditor from "@/components/output/PostmortemEditor"

export default function OutputPage() {
  const router = useRouter()
  const { generate } = useGenerate()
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
            className="inline-flex items-center gap-1.5 text-sm text-[#a1a1b3] hover:text-[#e4e4f0] transition-colors"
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
            <div className="space-y-1 min-w-0 flex-1">
              <p className="text-sm font-medium text-red-400">Generation failed</p>
              <p className="text-sm text-[#a1a1b3]">{error}</p>
              <p className="text-sm mt-3">Check the incident details or retry. Notes mode works without a model key.</p>
              {streamingText && <details className="pt-4">
                <summary className="cursor-pointer text-violet-200">Recover the unverified draft</summary>
                <p className="my-2 text-sm">This text may be incomplete. Copy it before retrying.</p>
                <textarea aria-label="Unverified draft" readOnly value={streamingText} className="w-full bg-black/40 text-xs font-mono p-3 rounded-lg" rows={10} />
              </details>}
              <button type="button" disabled={!incident} onClick={() => { if (incident) void generate(incident) }} className="mt-4 rounded-lg bg-violet-300 text-zinc-950 py-2 px-4 font-semibold text-sm">Retry with the same notes</button>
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
