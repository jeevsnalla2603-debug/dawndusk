# Demo Script — Postmortem Copilot

> For FDE interviews, portfolio walkthroughs, or showing the project to a hiring team.
> Total runtime: ~5 minutes. No API key needed.

---

## Setup (before you start)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a browser. Have this file open on the side.

---

## Step-by-Step Demo

### Step 1 — Landing Page (~30 seconds)

**What to show:** The landing page.

**What to say:**
> "This is Postmortem Copilot. The pitch is simple — after a 2am incident you have a Slack thread, some messy on-call notes, and a log excerpt. Writing the postmortem from that is a 45-minute task. This tool does it in under 30 seconds."

> "Two paths: try it instantly with a pre-baked incident, or paste your own data. I'm going to click 'Try with sample incident' so you can see a realistic output right away."

**Click:** "Try with sample incident"

---

### Step 2 — Input Screen (~60 seconds)

**What to show:** The form pre-populated with the checkout-api incident.

**What to say:**
> "This is the input screen. It's loaded with a real-feeling incident — a Kubernetes memory exhaustion cascade on a checkout service. SEV1, detected at 2:17am, resolved at 4:51am."

**Scroll through the three text areas and say:**
> "These three fields are the raw material. The timeline notes are exactly what an on-call engineer types into Slack at 2am — terse, lowercase, occasional typos. The Slack thread is a real debugging back-and-forth. The log excerpt has the actual Kubernetes events and OOMKilled entries."

> "The tool accepts whatever format you have. You don't need to clean it up first — that's the point."

**Click:** "Generate postmortem"

---

### Step 3 — Streaming Phase (~30 seconds)

**What to show:** The postmortem streaming in real time.

**What to say:**
> "Watch this — it's streaming directly from Claude. You can see it writing the postmortem section by section: TL;DR first, then the parsed timeline, then impact, contributing factors, and action items."

> "The model is claude-sonnet-4-6. The synthesis prompt is the most engineered part of this project — it explicitly specifies section headers, timestamp formats, and blameless framing so the output is consistent enough to parse into a structured editor after streaming completes."

*Wait for streaming to finish.*

> "Now it's running a second silent API call to extract the structured data for editing."

---

### Step 4 — Output Screen / Editor (~90 seconds)

**What to show:** The structured postmortem editor.

**Scroll to the Timeline section and say:**
> "This is the part I'm most proud of. The timeline isn't a bulleted list — it's a proper visual component. Every timestamp is normalized to UTC, every event is pulled from the raw notes and Slack thread. On a real postmortem this is the section that takes the most manual work."

**Scroll to Contributing Factors and say:**
> "Notice the framing: 'contributing factors', not 'root cause'. This is intentional — blameless postmortems use systems thinking. The prompt explicitly instructs the model not to assign blame to individuals, only to systems, processes, and configurations."

**Scroll to Action Items and say:**
> "Action items have priority badges — P0, P1, P2 — and owners. They're checkable. You can mark them done as the team works through them. Everything here is inline-editable — click the Edit button on any section."

**Click Edit on TL;DR, make a small change, click Save.**

> "Every section is editable directly in the browser. No round-trip to the server — it's local state."

---

### Step 5 — Follow-up Question (~60 seconds)

**What to show:** The follow-up input at the bottom.

**Click one of the suggestion chips:**
> "What monitoring would have caught this earlier?"

*Wait for response.*

**What to say:**
> "This is the follow-up feature. You can ask Claude any question about the incident — it sees the original generated postmortem plus the raw incident data — and it appends the answer to the right section automatically. Watch the section badge: it says 'Appended to Contributing Factors' with a one-sentence rationale for why."

> "Claude decides which section the answer belongs in. That's a design choice — it feels more like a collaborator than a form."

---

### Step 6 — Export (~20 seconds)

**Click "Export .md"**

**What to say:**
> "One-click Markdown export. The file is named with the service name and date. Teams paste this into Confluence, Notion, or commit it to a postmortems repo. No lock-in."

---

## Expected Questions and Answers

---

**Q: How does it handle messy or incomplete input?**

> The synthesis prompt is designed to be tolerant. It says "parse and normalize every timestamp" — so even if the on-call notes say "~2:20ish" it will produce a reasonable entry. If data is missing entirely (no Slack thread, for example), the output just has less detail in those sections. It degrades gracefully rather than failing. The timeline blob is the only required field.

---

**Q: What model is this using, and why?**

> Claude Sonnet 4.6 via the Anthropic API. Sonnet hits the right balance of quality and cost for this use case — the synthesis prompt is about 800 tokens, and the output is ~1,500 tokens. Opus would produce marginally better output but at 5x the cost and latency. For a tool used after every incident, cost matters.

---

**Q: Why two API calls instead of one structured output call?**

> JSON mode in the Anthropic API disables streaming. I wanted the typewriter effect during generation — it makes the tool feel fast and lets you start reading before it finishes. So Phase 1 streams raw markdown, Phase 2 is a silent extraction call that parses it into structured sections for the editor. The delay before edit mode unlocks is about 1 second. That's a deliberate tradeoff documented in `lib/prompts.ts`.

---

**Q: What happens without an API key?**

> The app runs in demo mode automatically — no env var check on the frontend, no error page. The mock response is a real high-quality postmortem I wrote by hand for the checkout-api incident. Reviewers see actual output quality, not placeholder text. The streaming animation still plays, so the UX is identical.

---

**Q: How would a team actually adopt this?**

> Day 1: deploy to Vercel, set the API key, share the URL. Input is a form — no training needed. Day 2: bookmark it in the incident channel. Day 3: add the Vercel URL to the on-call runbook as "write the postmortem here." That's the whole adoption path. The Markdown export drops into whatever doc tool the team already uses — no new system of record.

---

**Q: What would you add next?**

> Three things, in priority order. First, a PagerDuty integration — pull the incident timeline automatically from the alert history so the on-call engineer doesn't have to paste it. Second, a Slack bot: `/postmortem` in the incident channel grabs the last N messages and pre-fills the form. Third, RAG over past postmortems — "we had a similar autoscaler issue in March, here's the action item that fixed it." That last one is where the real compounding value is for a team that uses it consistently.

---

**Q: Why not store postmortems in a database?**

> Intentional. Teams already have a postmortems system — Confluence, Notion, a git repo. Adding another system of record creates adoption friction. The tool's job is synthesis, not storage. Export to Markdown and commit it where it already belongs. It also means zero ops burden: the whole thing runs on Vercel serverless with no database.

---

**Q: The contributing factors framing — is that automatic?**

> Yes, it's in the prompt. The synthesis prompt explicitly says "no blame, contributing factors not root cause, systems thinking." I worked this out from reading a lot of real postmortems — the difference between "the engineer deployed bad config" and "the deployment pipeline lacked a validation step that would have caught this" is the difference between a useful postmortem and a blame document. The model follows the framing reliably when you're explicit about it.

---

**Q: Could this be used for security incidents, not just SRE?**

> The core pattern — messy notes + LLM synthesis → structured document — generalizes. You'd change the prompt: different sections, different framing ("indicators of compromise" instead of "contributing factors"), different action item vocabulary. The architecture is the same. The prompt is the only customer-specific part, which is exactly the kind of config-driven design you'd want for an FDE selling to multiple teams.

---

## If You Have Extra Time

- Load one of the other two sample incidents from the dropdown (Ansible scope creep, connection pool slow-burn) to show variation in failure classes
- Show `lib/prompts.ts` in the editor — the inline comments explain every design decision
- Show the mobile layout (resize the browser) — it's responsive

---

## What Not to Do

- Don't apologize for the mock mode — it's a feature, not a limitation
- Don't say "it's just a wrapper around Claude" — the prompts, the two-phase architecture, and the domain-specific framing are the work
- Don't demo without the dev server running first
