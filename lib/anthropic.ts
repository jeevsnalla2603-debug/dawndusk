import Anthropic from "@anthropic-ai/sdk"

export const MODEL = "claude-sonnet-4-6"

// Returns null when the key is missing — callers check this and use mock data.
export function getAnthropicClient(): Anthropic | null {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return null
  return new Anthropic({ apiKey: key })
}

export function isMockMode(): boolean {
  return !process.env.ANTHROPIC_API_KEY
}
