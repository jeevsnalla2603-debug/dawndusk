import { NextRequest } from "next/server"
import { getAnthropicClient, isMockMode, MODEL } from "@/lib/anthropic"
import { buildSynthesisPrompt } from "@/lib/prompts"
import type { IncidentInput } from "@/lib/types"

// Mock response for demo mode (no API key)
const MOCK_POSTMORTEM = `## TL;DR

Approximately 12,000 users were unable to complete checkout on checkout-api for 2 hours and 34 minutes due to a pod eviction cascade triggered by a memory leak in a newly deployed New Relic agent. The issue was resolved by rolling back the agent version and manually rescheduling pods to nodes with available headroom.

## Timeline

[02:17 UTC] PagerDuty fired: checkout-api p99 latency >8s, error rate 34%
[02:19 UTC] On-call engineer acknowledged alert and began investigation
[02:21 UTC] Found 6 of 12 pods in CrashLoopBackOff with OOMKilled status
[02:26 UTC] Identified MemoryPressure=True on node01 and node03
[02:31 UTC] Rolling restart attempted but new pods immediately OOMKilled
[02:35 UTC] Infra team paged for node capacity assistance
[02:38 UTC] Infra confirmed cluster autoscaler stuck since 01:00 due to spot interruption
[02:44 UTC] Manually cordoned node01 and rescheduled pods to node02 and node04
[02:48 UTC] Four pods healthy, error rate dropped to 14%
[02:51 UTC] Root cause identified: New Relic agent v3.4.1 native memory leak
[02:54 UTC] Rolled back New Relic agent to v3.2.0 via helm upgrade
[03:01 UTC] All 12 pods healthy, error rate <0.5%, memory stable
[04:51 UTC] Incident declared resolved after sustained monitoring

## Impact

- **Affected:** ~12,000 users unable to complete checkout transactions
- **Duration:** 2h 34m
- **Services:** checkout-api, downstream payment-processor
- **Business impact:** Estimated 340 incomplete transactions during peak evening traffic; potential SLA breach for enterprise customers

## Contributing Factors

1. New Relic agent v3.4.1 contained a known native memory leak under high connection churn, shipped to production the same day the bug was reported upstream.
2. Container memory limits (512Mi) were not sized with headroom for native memory usage from third-party instrumentation agents.
3. Cluster autoscaler was silently stuck for over an hour following a spot instance interruption, with no alerting on autoscaler health.
4. The third-party dependency update process did not include a check for open issues on the upstream repository before shipping.
5. The Prometheus panel tracking native memory usage was present but not included in any alert rule or on-call runbook.

## What Went Well

- On-call engineer identified MemoryPressure events quickly using kubectl describe and correlated with Grafana
- Manual pod rescheduling was executed confidently without waiting for autoscaler recovery
- Root cause (New Relic agent version) was identified within 34 minutes of alert firing
- Rollback via helm upgrade was clean and immediately effective
- Slack communication was clear throughout, with regular updates on error rate and recovery progress

## What Didn't Go Well

- No alerting existed on the cluster autoscaler health or spot interruption events
- The native memory Grafana panel had been visible for 11+ hours before the incident without triggering any investigation
- Third-party agent v3.4.1 was shipped to production on the same day a native memory leak was reported in the upstream issue tracker
- Container memory limits did not account for JVM native memory usage from instrumentation agents
- No runbook existed for the "pod eviction cascade + autoscaler stuck" failure mode

## Action Items

- [ ] **[P0]** Add PagerDuty alert on cluster-autoscaler failure-to-scale events — Owner: @infra-oncall
- [ ] **[P0]** Add native memory usage alert rule to checkout-api Prometheus (threshold: >400Mi for 5m) — Owner: @sarah.chen
- [ ] **[P1]** Add pre-deploy check to CI pipeline: query upstream GitHub issues for "memory leak" or "crash" before merging agent version bumps — Owner: @platform-team
- [ ] **[P1]** Review container memory limits across all JVM services to ensure headroom for native allocations — Owner: @infra-oncall
- [ ] **[P2]** Add "autoscaler status" to the standard incident runbook checklist for checkout-api degradation — Owner: @sre-team
- [ ] **[P2]** Document the native memory characteristics of New Relic agent versions in the internal runbook — Owner: @sarah.chen`

export async function POST(req: NextRequest) {
  const { incident }: { incident: IncidentInput } = await req.json()

  // Demo mode: stream mock response with artificial delay
  if (isMockMode()) {
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        const words = MOCK_POSTMORTEM.split(" ")
        for (const word of words) {
          controller.enqueue(encoder.encode(word + " "))
          await new Promise((r) => setTimeout(r, 12))
        }
        controller.close()
      },
    })
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    })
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
