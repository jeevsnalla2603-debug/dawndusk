// lib/prompts.ts
//
// Three prompts power this app. This is the most important file — prompt quality
// determines output quality far more than any UI decision.
//
// Design philosophy:
// • Exact section headers in the synthesis prompt, because Phase 2 parses by heading.
//   If Claude invents a heading, the parse step produces a null section.
// • "Start directly with ## TL;DR" prevents preamble ("Certainly! Here is…") which
//   makes the first few seconds of streaming look like nothing is happening.
// • Systems-thinking framing ("blameless", "contributing factors not root cause")
//   produces postmortems that sound written by a senior SRE, not a ticket closer.
// • Timeline [HH:MM UTC] format is explicit so Phase 2 can parse events reliably.
// • Action items include PRIORITY and Owner in a fixed pattern so ActionItemsEditor
//   can parse them without regex acrobatics.

import type { IncidentInput } from "./types"

// ─── PROMPT 1: Synthesis (Phase 1 — streaming) ────────────────────────────────
//
// Tradeoff: explicit structure vs. natural flow.
// We choose structure because the output feeds Phase 2 parsing. A postmortem
// that reads slightly more "templated" is worth it for reliable section extraction.

export function buildSynthesisPrompt(incident: IncidentInput): string {
  return `You are a senior SRE writing a blameless postmortem. Synthesize the raw incident data below into a professional document.

Use these exact section headers and formats:

## TL;DR
One or two sentences. Lead with impact ("X users could not Y for Z minutes"), end with how it was resolved.

## Timeline
Each event on its own line: [HH:MM UTC] Description (≤15 words, factual, active voice)
Normalize all timestamps to UTC. Include: first alert, escalations, each mitigation attempt, resolution, all-clear.

## Impact
- **Affected:** <who and estimated scale>
- **Duration:** <HH:MM>
- **Services:** <comma-separated list>
- **Business impact:** <SLA implications, user-facing degradation, or revenue effect>

## Contributing Factors
Numbered list. Each item: one sentence naming a system, process, or configuration layer. No blame.

## What Went Well
- Bullet list. Be specific — what processes, tools, or behaviors worked as designed?

## What Didn't Go Well
- Bullet list. Factual observations about gaps in process, tooling, or detection. No criticism of individuals.

## Action Items
- [ ] **[P0]** Description of action — Owner: @handle-or-team
Use P0 for "prevents recurrence of this exact failure", P1 for "improves detection or response time", P2 for "nice-to-have hygiene".

---

INCIDENT DATA:

Service: ${incident.service}
Severity: ${incident.severity}
Detected: ${incident.detectedAt}
Resolved: ${incident.resolvedAt}
Duration: ${incident.duration}

On-call timeline notes:
${incident.timelineBlob}

Slack thread:
${incident.slackThread}

Log excerpt:
${incident.logExcerpt}

---

Start directly with ## TL;DR. No preamble, no closing note.`
}

// ─── PROMPT 2: Parse (Phase 2 — silent JSON call) ─────────────────────────────
//
// Why a separate call instead of JSON mode in Phase 1:
// JSON mode kills streaming. Two calls lets us have the typewriter UX (Phase 1)
// and structured editable sections (Phase 2). The slight latency before edit mode
// unlocks is acceptable — users are still reading what just streamed.
//
// We pass Claude's own output, not the raw incident data. Claude extracts from
// its own structured prose reliably. "Return ONLY valid JSON, no markdown fences"
// means the route.ts can JSON.parse() directly without stripping ```json wrappers.

export function buildParsePrompt(rawMarkdown: string): string {
  return `Extract the structured data from this postmortem into JSON. Return ONLY valid JSON with no markdown code fences, no explanation.

Schema (use exactly these keys):
{
  "tldr": "string",
  "timeline": [{ "time": "HH:MM UTC", "event": "string" }],
  "impact": {
    "affected": "string",
    "duration": "string",
    "services": ["string"],
    "business": "string"
  },
  "contributingFactors": ["string"],
  "wentWell": ["string"],
  "didntGoWell": ["string"],
  "actionItems": [{ "priority": "P0" | "P1" | "P2", "description": "string", "owner": "string", "completed": false }]
}

POSTMORTEM:
${rawMarkdown}`
}

// ─── PROMPT 3: Follow-up ──────────────────────────────────────────────────────
//
// Context strategy: Claude sees the original generated markdown + raw incident data,
// NOT the user's edits. This keeps the context payload predictable and avoids
// sending the full edited document on every question (which could be large and
// introduces consistency questions if edits diverge from the original data).
//
// Returns { answer, section, rationale } so the UI can show WHY Claude chose
// that section — this builds user trust in the auto-append behavior rather than
// making it feel like a black box.
//
// The section enum exactly matches the Zustand store keys so the store can do
// appendToSection(section, answer) without any key mapping.

export function buildFollowUpPrompt(
  question: string,
  originalMarkdown: string,
  incident: IncidentInput
): string {
  return `You are a senior SRE reviewing a postmortem. A follow-up question has been asked. Answer it and identify where in the postmortem the answer belongs.

ORIGINAL POSTMORTEM:
${originalMarkdown}

ORIGINAL INCIDENT DATA:
Service: ${incident.service}
Timeline notes: ${incident.timelineBlob}
Slack thread: ${incident.slackThread}
Log excerpt: ${incident.logExcerpt}

FOLLOW-UP QUESTION:
${question}

Answer concisely and specifically, citing details from the incident data where relevant. 2-4 sentences is usually right.
Then identify which postmortem section this answer should be appended to.

Return ONLY valid JSON with no markdown fences:
{
  "answer": "string",
  "section": "tldr" | "timeline" | "impact" | "contributingFactors" | "wentWell" | "didntGoWell" | "actionItems",
  "rationale": "One sentence explaining why this section."
}`
}
