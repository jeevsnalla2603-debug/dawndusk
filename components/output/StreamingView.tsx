"use client"

import { useEffect, useRef } from "react"
import { Loader2 } from "lucide-react"

interface Props {
  text: string
  phase: "streaming" | "parsing"
}

export default function StreamingView({ text, phase }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [text])

  return (
    <div className="max-w-3xl mx-auto w-full px-4 py-12">
      {/* Status bar */}
      <div className="flex items-center gap-2 mb-6 text-sm text-[#6b6b80]">
        <Loader2 className="w-4 h-4 animate-spin text-[#7c6af7]" />
        {phase === "streaming" ? (
          <span>Writing postmortem…</span>
        ) : (
          <span>Structuring sections for editing…</span>
        )}
      </div>

      {/* Streaming text display */}
      <div className="rounded-xl border border-[#1e1e2e] bg-[#111118] p-6">
        <pre className="font-mono text-sm text-[#e4e4f0] leading-relaxed whitespace-pre-wrap break-words">
          {text}
          {phase === "streaming" && (
            <span className="inline-block w-2 h-4 bg-[#7c6af7] ml-0.5 cursor-blink" />
          )}
        </pre>
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
