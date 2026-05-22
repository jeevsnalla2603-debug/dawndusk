import { NextRequest } from "next/server"
import { getAnthropicClient, isMockMode, MODEL } from "@/lib/anthropic"
import { buildParsePrompt } from "@/lib/prompts"
import type { PostmortemStructured } from "@/lib/types"

// Pre-parsed mock that matches MOCK_POSTMORTEM in /api/generate
const MOCK_STRUCTURED: PostmortemStructured = {
  tldr: "Approximately 12,000 users were unable to complete checkout on checkout-api for 2 hours and 34 minutes due to a pod eviction cascade triggered by a memory leak in a newly deployed New Relic agent. The issue was resolved by rolling back the agent version and manually rescheduling pods to nodes with available headroom.",
  timeline: [
    { time: "02:17 UTC", event: "PagerDuty fired: checkout-api p99 latency >8s, error rate 34%" },
    { time: "02:19 UTC", event: "On-call engineer acknowledged and began investigation" },
    { time: "02:21 UTC", event: "Found 6 of 12 pods in CrashLoopBackOff with OOMKilled status" },
    { time: "02:26 UTC", event: "Identified MemoryPressure=True on node01 and node03" },
    { time: "02:31 UTC", event: "Rolling restart attempted but new pods immediately OOMKilled" },
    { time: "02:35 UTC", event: "Infra team paged for node capacity assistance" },
    { time: "02:38 UTC", event: "Infra confirmed cluster autoscaler stuck since 01:00 due to spot interruption" },
    { time: "02:44 UTC", event: "Manually cordoned node01, rescheduled pods to node02 and node04" },
    { time: "02:48 UTC", event: "Four pods healthy, error rate dropped to 14%" },
    { time: "02:51 UTC", event: "Root cause identified: New Relic agent v3.4.1 native memory leak" },
    { time: "02:54 UTC", event: "Rolled back New Relic agent to v3.2.0 via helm upgrade" },
    { time: "03:01 UTC", event: "All 12 pods healthy, error rate <0.5%, memory stable" },
    { time: "04:51 UTC", event: "Incident declared resolved after sustained monitoring" },
  ],
  impact: {
    affected: "~12,000 users unable to complete checkout transactions",
    duration: "2h 34m",
    services: ["checkout-api", "payment-processor"],
    business: "Estimated 340 incomplete transactions during peak evening traffic; potential SLA breach for enterprise customers",
  },
  contributingFactors: [
    "New Relic agent v3.4.1 contained a known native memory leak under high connection churn, shipped to production the same day the bug was reported upstream.",
    "Container memory limits (512Mi) were not sized with headroom for native memory usage from third-party instrumentation agents.",
    "Cluster autoscaler was silently stuck for over an hour following a spot instance interruption, with no alerting on autoscaler health.",
    "The third-party dependency update process did not include a check for open issues on the upstream repository before shipping.",
    "The Prometheus panel tracking native memory usage was present but not included in any alert rule or on-call runbook.",
  ],
  wentWell: [
    "On-call engineer identified MemoryPressure events quickly using kubectl describe and correlated with Grafana",
    "Manual pod rescheduling was executed confidently without waiting for autoscaler recovery",
    "Root cause (New Relic agent version) was identified within 34 minutes of alert firing",
    "Rollback via helm upgrade was clean and immediately effective",
    "Slack communication was clear throughout, with regular updates on error rate and recovery progress",
  ],
  didntGoWell: [
    "No alerting existed on the cluster autoscaler health or spot interruption events",
    "The native memory Grafana panel had been visible for 11+ hours before the incident without triggering any investigation",
    "Third-party agent v3.4.1 was shipped to production on the same day a native memory leak was reported in the upstream issue tracker",
    "Container memory limits did not account for JVM native memory usage from instrumentation agents",
    "No runbook existed for the pod eviction cascade + autoscaler stuck failure mode",
  ],
  actionItems: [
    { priority: "P0", description: "Add PagerDuty alert on cluster-autoscaler failure-to-scale events", owner: "@infra-oncall", completed: false },
    { priority: "P0", description: "Add native memory usage alert rule to checkout-api Prometheus (threshold: >400Mi for 5m)", owner: "@sarah.chen", completed: false },
    { priority: "P1", description: "Add pre-deploy check to CI pipeline: query upstream GitHub issues for 'memory leak' or 'crash' before merging agent version bumps", owner: "@platform-team", completed: false },
    { priority: "P1", description: "Review container memory limits across all JVM services to ensure headroom for native allocations", owner: "@infra-oncall", completed: false },
    { priority: "P2", description: "Add 'autoscaler status' to the standard incident runbook checklist for checkout-api degradation", owner: "@sre-team", completed: false },
    { priority: "P2", description: "Document native memory characteristics of New Relic agent versions in the internal runbook", owner: "@sarah.chen", completed: false },
  ],
}

export async function POST(req: NextRequest) {
  const { markdown }: { markdown: string } = await req.json()

  if (isMockMode()) {
    // Small delay to simulate the second API call
    await new Promise((r) => setTimeout(r, 800))
    return Response.json(MOCK_STRUCTURED)
  }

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

  const text = response.content[0].type === "text" ? response.content[0].text : ""

  try {
    const structured: PostmortemStructured = JSON.parse(text)
    // Ensure completed field exists on all action items
    structured.actionItems = structured.actionItems.map((item) => ({
      ...item,
      completed: item.completed ?? false,
    }))
    return Response.json(structured)
  } catch {
    return Response.json(
      { error: "Failed to parse structured postmortem from model response.", raw: text },
      { status: 500 }
    )
  }
}
