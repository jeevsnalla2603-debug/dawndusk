"use client"

import { useState } from "react"
import { SendHorizonal, Loader2, Sparkles } from "lucide-react"
import { useFollowUp } from "@/hooks/useFollowUp"
import type { FollowUpResponse } from "@/lib/types"

const SECTION_LABELS: Record<string, string> = {
  tldr: "TL;DR",
  timeline: "Timeline",
  impact: "Impact",
  contributingFactors: "Contributing Factors",
  wentWell: "What Went Well",
  didntGoWell: "What Didn't Go Well",
  actionItems: "Action Items",
}

const SUGGESTIONS = [
  "What monitoring would have caught this earlier?",
  "What runbook changes would speed up future response?",
  "Are there similar failure modes in adjacent services?",
]

export default function FollowUpInput() {
  const [question, setQuestion] = useState("")
  const [result, setResult] = useState<FollowUpResponse | null>(null)
  const { ask, loading } = useFollowUp()

  async function handleSubmit(q: string) {
    if (!q.trim() || loading) return
    setQuestion(q)
    const res = await ask(q)
    if (res) setResult(res)
  }

  return (
    <section className="space-y-4 fade-up">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-[#6b6b80]">
        Ask a follow-up
      </h2>

      <div className="rounded-xl border border-[#1e1e2e] bg-[#111118] p-5 space-y-4">
        {/* Suggestions */}
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => handleSubmit(s)}
              disabled={loading}
              className="text-xs px-3 py-1.5 rounded-full border border-[#1e1e2e] bg-[#0a0a0f] text-[#6b6b80] hover:border-[#7c6af7]/50 hover:text-[#e4e4f0] transition-all disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit(question)}
            placeholder="Ask anything about this incident…"
            disabled={loading}
            className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-[#1e1e2e] bg-[#0a0a0f] text-[#e4e4f0] placeholder-[#6b6b80]/50 focus:outline-none focus:border-[#7c6af7] transition-colors disabled:opacity-40"
          />
          <button
            onClick={() => handleSubmit(question)}
            disabled={!question.trim() || loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#7c6af7] hover:bg-[#6b59e6] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <SendHorizonal className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-[#7c6af7]/10 border border-[#7c6af7]/20">
            <Sparkles className="w-4 h-4 text-[#7c6af7] mt-0.5 shrink-0" />
            <div className="space-y-2">
              <p className="text-sm text-[#e4e4f0] leading-relaxed">{result.answer}</p>
              <p className="text-xs text-[#6b6b80]">
                Appended to{" "}
                <span className="text-[#7c6af7]">
                  {SECTION_LABELS[result.section] ?? result.section}
                </span>{" "}
                — {result.rationale}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
