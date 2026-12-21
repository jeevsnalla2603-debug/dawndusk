"use client"

import { usePostmortemStore } from '@/store/postmortem'
import { Download } from "lucide-react"
import { structuredToMarkdown } from "@/lib/utils"
import type { PostmortemStructured, IncidentInput } from "@/lib/types"

interface Props {
  structured: PostmortemStructured
  incident: IncidentInput
}

export default function ExportButton({ structured, incident }: Props) {
  const notesOnly = usePostmortemStore(state => state.notesOnly)
  function handleExport() {
    const header = [
      `# Postmortem: ${incident.service} — ${incident.severity}`,
      `**Detected:** ${incident.detectedAt} | **Resolved:** ${incident.resolvedAt} | **Duration:** ${structured.impact.duration}`,
      notesOnly ? '> Notes draft · confirm impact and cause before sharing.' : '> AI-assisted draft · verify against source evidence.',
      '', '',
    ].join("\n")

    const body = structuredToMarkdown(structured)
    const content = header + body

    const blob = new Blob([content], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    const service = incident.service.replace(/[^a-zA-Z0-9._-]+/g, '-').slice(0, 70)
    a.download = `postmortem-${service}-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1e1e2e] bg-[#111118] hover:bg-[#16161f] hover:border-[#2e2e3e] text-sm text-[#e4e4f0] transition-all duration-200"
    >
      <Download className="w-4 h-4 text-[#6b6b80]" />
      Export .md
    </button>
  )
}
