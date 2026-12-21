"use client"

import { structuredToMarkdown } from "@/lib/utils"
import { useRouter } from "next/navigation"
import { usePostmortemStore } from "@/store/postmortem"
import type { IncidentInput, PostmortemStructured } from "@/lib/types"

export function useGenerate() {
  const router = useRouter()
  const {
    setPhase,
    appendStreamingText,
    clearStreamingText,
    setRawMarkdown,
    setStructured,
    setError,
  } = usePostmortemStore()

  async function generate(incident: IncidentInput) {
    setRawMarkdown("")
    setPhase("streaming")
    clearStreamingText()
    setError(null)
    router.push("/output")

    try {
      // Phase 1: stream raw markdown
      const streamRes = await fetch("/api/generate", {
        signal: AbortSignal.timeout(120000),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ incident }),
      })

      if (!streamRes.ok) throw new Error(`Generate failed: ${streamRes.status}`)

      if (streamRes.headers.get("X-Draft-Mode") === "notes") {
        const draft: PostmortemStructured = await streamRes.json()
        setStructured(draft)
        setRawMarkdown(structuredToMarkdown(draft))
        setPhase("ready")
        return
      }
      if (!streamRes.body) throw new Error("Missing draft stream. Retry generation.")
      const reader = streamRes.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          fullText += chunk
          appendStreamingText(chunk)
        }
      }

      fullText += decoder.decode()
      if (!fullText.trim()) throw new Error("Empty draft. Retry generation.")
      setRawMarkdown(fullText)
      setPhase("parsing")

      // Phase 2: silent JSON parse
      const parseRes = await fetch("/api/parse", {
        signal: AbortSignal.timeout(120000),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markdown: fullText }),
      })

      if (!parseRes.ok) throw new Error(`Parse failed: ${parseRes.status}`)

      const structured: PostmortemStructured = await parseRes.json()
      setStructured(structured)
      setPhase("ready")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error")
      setPhase("error")
    }
  }

  return { generate }
}
