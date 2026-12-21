import { NextRequest } from "next/server"
import { getAnthropicClient, isMockMode, MODEL } from "@/lib/anthropic"
import { buildSynthesisPrompt } from "@/lib/prompts"
import type { IncidentInput } from "@/lib/types"

import { draftFromNotes } from "@/lib/report"

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const incident: IncidentInput = body?.incident
  if (!incident || ![incident.service, incident.timelineBlob].every(s => typeof s === 'string' && s.trim()) ||
      ![incident.duration, incident.detectedAt, incident.resolvedAt, incident.slackThread, incident.logExcerpt].every(s => typeof s === 'string') ||
      !['SEV1', 'SEV2', 'SEV3'].includes(incident.severity) || JSON.stringify(incident).length > 100_000) {
    return Response.json({ error: 'Check the service, severity and timeline. Limit input to 100,000 characters.' }, { status: 400 })
  }

  if (isMockMode()) {
    return Response.json(draftFromNotes(incident), { headers: { 'X-Draft-Mode': 'notes' } })
  }

  // Live mode: stream from Anthropic
  const client = getAnthropicClient()
  if (!client) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not set. See .env.example." },
      { status: 500 }
    )
  }

  const prompt = buildSynthesisPrompt(incident)

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const anthropicStream = await client.messages.stream({
        model: MODEL,
        max_tokens: 2048,
        messages: [{ role: "user", content: prompt }],
      })

      for await (const chunk of anthropicStream) {
        if (
          chunk.type === "content_block_delta" &&
          chunk.delta.type === "text_delta"
        ) {
          controller.enqueue(encoder.encode(chunk.delta.text))
        }
      }
      controller.close()
    },
  })

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
