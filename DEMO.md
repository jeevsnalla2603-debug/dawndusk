# Interview walkthrough · DawnDusk

**Opening**

> When an incident ends, the evidence is scattered across notes, Slack and logs. I built DawnDusk so the engineer can turn that evidence into a reviewable draft, see what is still unknown and leave the review with named owners.

Use Node.js 24, run `npm ci` and `npm run dev`, and open [the app](http://localhost:3000). Leave `ANTHROPIC_API_KEY` unset for the deterministic walkthrough. Use only synthetic data.

## Three-minute demonstration

| Time | Show | Explain |
| --- | --- | --- |
| 0:00 | Switch from checkout to **auth-service**. | The preview changes because it reads the selected fixture. Each scenario carries its own service and timestamps. |
| 0:25 | Click **Use this incident**. Change the resolution time to before detection, then restore it to 2024-05-08 11:55 UTC. | The form catches a reversed time. With detection at 09:44 UTC, the corrected duration is 2h 11m. |
| 0:55 | Generate the postmortem. Point to the notes-mode label. | This path extracts the supplied timeline. It uses no model and leaves unsupported impact claims unconfirmed. |
| 1:20 | Open **Compare the draft with source notes** and search `09:44`. | The original line is available beside the draft. A matching timestamp is a lead for the reviewer, not proof of causation. |
| 1:45 | Open **Edit confirmed impact**. Assign an action to `@on-call` and add a follow-up such as “Cover token refresh latency in the next load test.” | Review counts follow edits. A human chooses the work and the owner. |
| 2:20 | Choose **Export .md** and inspect the action list. | The handoff comes from the edited report. Export before refreshing because the browser keeps this draft in memory. |

## If the interviewer asks about AI

With a server key, the first call streams a readable Markdown draft. A second call converts it into structured sections. The parser checks the fields before passing them to the editor. Follow-up answers can be added to text sections. A failed parse leaves the original draft available for manual recovery.

**Why two calls?** The first makes progress visible. The second provides structured fields for editing. The trade-off is an extra call, cost and another failure point. I would compare this with a single schema-constrained response using the same incidents.

**What does the test suite prove?** It verifies date arithmetic, extraction across the three fixtures and rejection of malformed report fields. Chrome also exercises the built app. None of those tests establishes that a model correctly identified root cause.

**How would you measure value?** Compare time to a reviewed draft, unsupported claims per report, timeline omissions and action ownership against a manual baseline. I would use a redacted evaluation set and a second reviewer for disputed claims.

**What comes next?** Redaction before model calls, access controls, per-team budgets and a review history. For a related project that uses past incidents to train responders, show [Runbook Reverse Engineer](https://github.com/jeevsnalla2603-debug/runbook-reverse-engineer). The two demos are independent.
