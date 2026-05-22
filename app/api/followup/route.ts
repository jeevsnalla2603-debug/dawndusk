import { NextRequest } from "next/server"
import { getAnthropicClient, isMockMode, MODEL } from "@/lib/anthropic"
import { buildFollowUpPrompt } from "@/lib/prompts"
import type { IncidentInput, FollowUpResponse } from "@/lib/types"

const MOCK_FOLLOWUP: FollowUpResponse = {
  answer:
    "A Prometheus alert on cluster-autoscaler `cluster_autoscaler_failed_scale_ups_total` would have fired within minutes of the 01:00 spot interruption — over an hour before the memory pressure cascade began. The native memory panel was already in Grafana; adding an alert threshold of >400Mi for 5 minutes on checkout-api pods would have triggered at 02:14, three minutes before PagerDuty fired, giving the on-call engineer a head start on root cause identification.",
  section: "contributingFactors",
  rationale:
    "The answer identifies two specific monitoring gaps that directly contributed to the delayed detection and response, fitting naturally into Contributing Factors.",
}

export async function POST(req: NextRequest) {
  const {
    question,
    originalMarkdown,
    incident,
  }: { question: string; originalMarkdown: string; incident: IncidentInput } =
    await req.json()

  if (isMockMode()) {
    await new Promise((r) => setTimeout(r, 1200))
    return Response.json(MOCK_FOLLOWUP)
  }

  const client = getAnthropicClient()
  if (!client) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not set." },
      { status: 500 }
    )
  }

  const prompt = buildFollowUpPrompt(question, originalMarkdown, incident)

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [{ role: "user", content: prompt }],
  })

  const text = response.content[0].type === "text" ? response.content[0].text : ""

  try {
    const result: FollowUpResponse = JSON.parse(text)
    return Response.json(result)
  } catch {
    return Response.json(
      { error: "Failed to parse follow-up response.", raw: text },
      { status: 500 }
    )
  }
}
