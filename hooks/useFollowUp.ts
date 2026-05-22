"use client"

import { useState } from "react"
import { usePostmortemStore } from "@/store/postmortem"
import type { FollowUpResponse } from "@/lib/types"

export function useFollowUp() {
  const [loading, setLoading] = useState(false)
  const [lastResponse, setLastResponse] = useState<FollowUpResponse | null>(null)
  const { incident, rawMarkdown, appendToSection } = usePostmortemStore()

  async function ask(question: string): Promise<FollowUpResponse | null> {
    if (!incident || !rawMarkdown) return null
    setLoading(true)
    setLastResponse(null)

    try {
      const res = await fetch("/api/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, originalMarkdown: rawMarkdown, incident }),
      })

      if (!res.ok) throw new Error(`Follow-up failed: ${res.status}`)

      const data: FollowUpResponse = await res.json()
      appendToSection(data.section, data.answer)
      setLastResponse(data)
      return data
    } catch (err) {
      console.error("Follow-up error:", err)
      return null
    } finally {
      setLoading(false)
    }
  }

  return { ask, loading, lastResponse }
}
