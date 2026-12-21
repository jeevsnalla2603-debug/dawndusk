import type { PostmortemStructured } from "./types"

export function formatDuration(detectedAt: string, resolvedAt: string): string {
  try {
    const start = new Date(detectedAt)
    const end = new Date(resolvedAt)
    const diffMs = end.getTime() - start.getTime()
    if (!Number.isFinite(diffMs) || diffMs < 0) return "unknown"
    const hours = Math.floor(diffMs / 3600000)
    const minutes = Math.floor((diffMs % 3600000) / 60000)
    return `${hours}h ${minutes}m`
  } catch {
    return "unknown"
  }
}

export function severityColor(severity: string): string {
  switch (severity) {
    case "SEV1":
      return "text-red-400 border-red-500/50 bg-red-500/10"
    case "SEV2":
      return "text-orange-400 border-orange-500/50 bg-orange-500/10"
    case "SEV3":
      return "text-yellow-400 border-yellow-500/50 bg-yellow-500/10"
    default:
      return "text-zinc-400 border-zinc-600 bg-zinc-800"
  }
}

export function priorityColor(priority: string): string {
  switch (priority) {
    case "P0":
      return "text-red-400 bg-red-500/15 border border-red-500/30"
    case "P1":
      return "text-orange-400 bg-orange-500/15 border border-orange-500/30"
    case "P2":
      return "text-blue-400 bg-blue-500/15 border border-blue-500/30"
    default:
      return "text-zinc-400 bg-zinc-700 border border-zinc-600"
  }
}

export function structuredToMarkdown(pm: PostmortemStructured): string {
  const lines: string[] = []

  lines.push("## TL;DR\n")
  lines.push(pm.tldr)
  lines.push("")

  lines.push("## Timeline\n")
  pm.timeline.forEach(({ time, event }) => {
    lines.push(`[${time}] ${event}`)
  })
  lines.push("")

  lines.push("## Impact\n")
  lines.push(`- **Affected:** ${pm.impact.affected}`)
  lines.push(`- **Duration:** ${pm.impact.duration}`)
  lines.push(`- **Services:** ${pm.impact.services.join(", ")}`)
  lines.push(`- **Business impact:** ${pm.impact.business}`)
  lines.push("")

  lines.push("## Contributing Factors\n")
  pm.contributingFactors.forEach((f, i) => lines.push(`${i + 1}. ${f}`))
  lines.push("")

  lines.push("## What Went Well\n")
  pm.wentWell.forEach((w) => lines.push(`- ${w}`))
  lines.push("")

  lines.push("## What Didn't Go Well\n")
  pm.didntGoWell.forEach((w) => lines.push(`- ${w}`))
  lines.push("")

  lines.push("## Action Items\n")
  pm.actionItems.forEach(({ priority, description, owner, completed }) => {
    const check = completed ? "x" : " "
    lines.push(`- [${check}] **[${priority}]** ${description} — Owner: ${owner}`)
  })

  return lines.join("\n")
}
