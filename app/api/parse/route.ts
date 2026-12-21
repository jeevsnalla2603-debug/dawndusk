import { NextRequest } from "next/server"
import { getAnthropicClient, isMockMode, MODEL } from "@/lib/anthropic"
import { buildParsePrompt } from "@/lib/prompts"
import { parseReport } from '@/lib/report'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const markdown = body?.markdown
  if (typeof markdown !== 'string' || !markdown.trim() || markdown.length > 100_000) {
    return Response.json({ error: 'Provide a nonempty draft of up to 100,000 characters.' }, { status: 400 })
  }
  if (isMockMode()) return Response.json({ error: 'Use the notes draft returned by generation.' }, { status: 409 })

  const client = getAnthropicClient()
  if (!client) {
    return Response.json(
      { error: "ANTHROPIC_API_KEY is not set." },
      { status: 500 }
    )
  }

  const prompt = buildParsePrompt(markdown)

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  })

  const text = response.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('')
  try {
    return Response.json(parseReport(text))
  } catch {
    return Response.json({ error: 'The generated report failed validation.' }, { status: 502 })
  }
}
