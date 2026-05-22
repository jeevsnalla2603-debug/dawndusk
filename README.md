# Postmortem Copilot

> Turn raw incident chaos into a structured, blameless postmortem — in seconds.

**Stack:** Next.js 14 · TypeScript · Tailwind CSS · Anthropic Claude · Vercel

---

## Demo

<!-- TODO: replace with a screen recording gif of the demo flow -->
*Run `npm run dev` and try it yourself in under 30 seconds (see Quickstart below).*

---

## The Problem

You just resolved a SEV1 at 4am. You have:

- A Slack thread with 40 messages, half of them debugging dead ends
- 200 lines of on-call notes that start as timestamps and devolve into fragments
- A log excerpt you pasted somewhere

Now write a postmortem. Timeline with normalized timestamps. Contributing factors, blameless. Action items with owners and priorities. Due by standup.

**Postmortem Copilot turns that raw mess into a structured draft in under 30 seconds.** You get a real visual timeline, section-by-section editing, follow-up questions answered by Claude, and a clean Markdown export.

---

## Quickstart (demo mode — no API key needed)

```bash
git clone https://github.com/yourusername/postmortem-copilot
cd postmortem-copilot
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **"Try with sample incident"**.

A realistic checkout-api memory exhaustion incident streams through and renders as a structured postmortem. No API key, no signup, no config.

---

## Real Setup (with your API key)

1. Get an API key at [console.anthropic.com](https://console.anthropic.com/)
2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Add your key:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```
4. `npm run dev`

The app behaves identically in both modes — the only difference is real Claude output vs the pre-baked mock.

---

## Deploy to Vercel

1. Fork this repo
2. Import to [vercel.com/new](https://vercel.com/new)
3. Set `ANTHROPIC_API_KEY` in Project → Settings → Environment Variables
4. Deploy

The app runs entirely on Vercel serverless functions — no database, no additional infra.

---

## Sample Output

Here's what Postmortem Copilot generates from the included `checkout-api` sample incident:

```
## TL;DR

Approximately 12,000 users were unable to complete checkout on checkout-api for 2 hours and
34 minutes due to a pod eviction cascade triggered by a memory leak in a newly deployed New
Relic agent. The issue was resolved by rolling back the agent version and manually
rescheduling pods to nodes with available headroom.

## Timeline

[02:17 UTC] PagerDuty fired: checkout-api p99 latency >8s, error rate 34%
[02:19 UTC] On-call engineer acknowledged alert and began investigation
[02:21 UTC] Found 6 of 12 pods in CrashLoopBackOff with OOMKilled status
[02:26 UTC] Identified MemoryPressure=True on node01 and node03
[02:38 UTC] Infra confirmed cluster autoscaler stuck since 01:00 due to spot interruption
[02:44 UTC] Manually cordoned node01, rescheduled pods to node02 and node04
[02:51 UTC] Root cause identified: New Relic agent v3.4.1 native memory leak
[02:54 UTC] Rolled back New Relic agent to v3.2.0 via helm upgrade
[03:01 UTC] All 12 pods healthy, error rate <0.5%, memory stable
[04:51 UTC] Incident declared resolved after sustained monitoring

## Contributing Factors

1. New Relic agent v3.4.1 contained a known native memory leak under high connection churn,
   shipped to production the same day the bug was reported upstream.
2. Container memory limits (512Mi) were not sized with headroom for native memory usage from
   third-party instrumentation agents.
3. Cluster autoscaler was silently stuck for over an hour following a spot instance
   interruption, with no alerting on autoscaler health.

## Action Items

- [ ] [P0] Add PagerDuty alert on cluster-autoscaler failure-to-scale events — @infra-oncall
- [ ] [P0] Add native memory alert rule to checkout-api Prometheus (>400Mi for 5m) — @sarah.chen
- [ ] [P1] Add pre-deploy CI check: query upstream GitHub issues for "memory leak" before
      merging agent version bumps — @platform-team
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
│  Landing → Input Form → [Zustand Store] → Output Screen     │
│                              │                              │
│            Phase 1: streaming text display                  │
│            Phase 2: structured section editor               │
└──────────────────────────────┼──────────────────────────────┘
                               │ fetch()
┌──────────────────────────────▼──────────────────────────────┐
│                    Next.js API Routes                        │
│                                                             │
│  POST /api/generate  →  streams raw markdown from Claude    │
│  POST /api/parse     →  silent JSON extraction call         │
│  POST /api/followup  →  {answer, section, rationale}        │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│              Anthropic API (claude-sonnet-4-6)               │
│                                                             │
│  Synthesis prompt → structured postmortem markdown          │
│  Parse prompt     → JSON extraction from markdown           │
│  Follow-up prompt → targeted answer + section routing       │
└─────────────────────────────────────────────────────────────┘
```

**Why two API calls?** Claude's JSON mode disables streaming. The two-phase approach gives you both: the typewriter experience during generation, and clean structured data for the section editor. The ~1s parse delay is a conscious UX tradeoff — documented in [`lib/prompts.ts`](lib/prompts.ts).

**Why Zustand?** No server-side session, no URL params bloat, no prop-drilling across Next.js App Router pages. The store is the single source of truth for incident input + postmortem state.

**Why no database?** The core value is synthesis, not storage. Teams already have postmortems in Confluence, Notion, or git. Export to Markdown and paste it there. Zero ops burden.

---

## Design Decisions and Tradeoffs

**[`lib/prompts.ts`](lib/prompts.ts) is the most important file in this project.** Prompt quality determines output quality far more than any UI decision. Every design choice is commented inline:

- Explicit section headers in the synthesis prompt (so Phase 2 parsing is reliable)
- `"Start directly with ## TL;DR"` prevents preamble that makes streaming feel broken for the first few seconds
- Systems-thinking framing ("contributing factors", not "root cause") produces SRE-grade output
- Fixed action item format `[PRIORITY] description — Owner: @handle` so the editor parses cleanly

**Demo mode is first-class.** The mock responses are real, high-quality postmortems written by hand for realistic incidents. Reviewers see actual output quality, not Lorem Ipsum placeholders.

**No auth.** The API key is server-side only (Next.js API routes never expose it to the browser). For team deployment, add auth in front of the app at the proxy/Vercel layer.

---

## What I'd Build Next

**Integrations:**
- PagerDuty / Opsgenie: auto-pull incident timeline from alert history
- Slack bot: `/postmortem` command pulls the last N messages from the incident channel
- GitHub: create action item issues directly from the postmortem editor

**Quality:**
- Fine-tune on your team's past postmortems for house style matching
- RAG over historical postmortems: "We had a similar autoscaler issue in March — here's the action item that fixed it"

**Workflow:**
- Export directly to Confluence / Notion / Google Docs
- Linear/Jira integration for action item creation with assignee
- Scheduled nudge if P0 action items have been open for >7 days

---

## About This Project

Built to demonstrate:

- **Prompt engineering with real stakes** — not wrapping an API, but designing prompts that produce domain-appropriate, structured, professional output
- **Streaming UX architecture** — two-phase generation (stream → parse) to give both the cinematic feel and structured editing without compromise
- **Domain credibility** — sample incidents, prompt framing, and output sections reflect real SRE practice
- **FDE-style thinking** — the tool is designed to be adopted by a team in a day: form-based input, no infra, Markdown export to existing tools

*Built by an SRE who has written real postmortems at 2am.*
