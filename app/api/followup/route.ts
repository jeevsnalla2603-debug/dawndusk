import { NextRequest } from "next/server"
import { getAnthropicClient, isMockMode, MODEL } from "@/lib/anthropic"
import { buildFollowUpPrompt } from "@/lib/prompts"
import type { IncidentInput, FollowUpResponse } from "@/lib/types"

export async function POST(req: NextRequest) {
  const {
    question,
    originalMarkdown,
    incident,
  }: { question: string; originalMarkdown: string; incident: IncidentInput } =
    (await req.json().catch(() => null)) ?? {}

  if (typeof question !== 'string' || !question.trim() || question.length > 2000 ||
      typeof originalMarkdown !== 'string' || !originalMarkdown.trim() || !incident?.service) {
    return Response.json({ error: 'Provide a question and an incident draft.' }, { status: 400 })
  }

  if (isMockMode()) {
    return Response.json({ error: 'Follow-up questions require live mode.' }, { status: 409 })
  }

  const client = getAnthropicClient()
  if (!client) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not set." },
      { status: 502 }
    )
  }

  const prompt = buildFollowUpPrompt(question, originalMarkdown, incident) + "\nUse only tldr, contributingFactors, wentWell or didntGoWell for section. Return valid JSON."

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [{ role: "user", content: prompt }],
  })

  const text = response.content[0].type === "text" ? response.content[0].text : ""

  try {
    const result: FollowUpResponse = JSON.parse(text)
    if (!['tldr', 'contributingFactors', 'wentWell', 'didntGoWell'].includes(result.section) ||
        typeof result.answer !== 'string' || !result.answer.trim() || typeof result.rationale !== 'string') {
      throw new Error('Invalid follow-up')
    }
    return Response.json(result)
  } catch {
    return Response.json(
      { error: "Failed to parse follow-up response." },
      { status: 500 }
    )
  }
}
