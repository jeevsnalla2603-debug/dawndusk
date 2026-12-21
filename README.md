# DawnDusk · Postmortem Copilot

[![Verify](https://github.com/jeevsnalla2603-debug/dawndusk/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/jeevsnalla2603-debug/dawndusk/actions/workflows/verify.yml) · [Interview walkthrough](DEMO.md) · [Runbook Reverse Engineer](https://github.com/jeevsnalla2603-debug/runbook-reverse-engineer)

Turn on-call notes into an editable incident review. Check the timeline against the source material, confirm customer impact, assign owners and download a Markdown report.

## Run it locally

Use Node.js 24 and npm. The default walkthrough needs no API key.

```bash
git clone https://github.com/jeevsnalla2603-debug/dawndusk.git
cd dawndusk
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To run both projects together, start the second with `npm run dev -- --port 3001` and open [localhost:3001](http://localhost:3001).

## Try it in two minutes

1. Select **auth-service** on the landing page. The preview shows the first, middle and last entries from the actual sample notes.
2. Choose **Use this incident**, inspect detection and resolution times, then generate a postmortem.
3. Open **Compare the draft with source notes** and search `09:44`. Check the line against the report before accepting the summary.
4. Edit confirmed impact, assign an owner and add a follow-up. Watch the review counts change, then choose **Export .md**.

## Two paths to the same editor

```mermaid
flowchart TD
    A[Notes and incident metadata] --> B{Server key present?}
    B -->|No| C[Extract timestamped lines]
    B -->|Yes| D[Stream Claude draft]
    D --> E[Parse and validate report]
    E -->|Invalid| F[Error with recovery options]
    C --> G[Editable report]
    E -->|Valid| G
    G --> H[Source comparison and owner review]
    H --> I[Markdown export]
```

| Behavior | Notes mode | Claude mode |
| --- | --- | --- |
| Timeline | Preserves input order and labels untimed lines | Synthesized from incident context |
| Draft | First observation, supplied metadata and suggested review tasks | Streamed Markdown, then a structured report |
| Slack and logs | Searchable evidence for the reviewer | Included in the synthesis prompt and searchable |
| Follow-up | Manual action editing | Model questions plus manual editing |

[Report handling](lib/report.ts) keeps the deterministic path separate from the model parser. The parser checks section types, timestamps as text, action priorities and ownership fields. An omitted completion flag defaults to false. Valid structure does not prove factual correctness.

[The editor](components/output/PostmortemEditor.tsx) derives open work and missing owners from current state. Impact review checks whether fields have been filled in. Reviewers remain responsible for verifying those values. Search results are matched source lines, not generated citations.

Drafts live in browser memory. Export before refreshing or starting another incident. The three [sample incidents](data/sample-incidents.json) cover checkout, background processing and authentication. Notes mode still sends the form to the app server.

## Verification

```bash
npm test
npm run typecheck
npm run build
```

`npm run verify` runs all three. [GitHub Actions](.github/workflows/verify.yml) also starts the production server and runs [a Chrome walkthrough](tests/walkthrough.mjs) on pull requests and pushes to `main`.

The tests exercise all three samples, malformed model responses, missing fields, invalid dates, time zones and incidents crossing midnight. The browser test selects a non-default sample, generates a report, searches its evidence and edits actions.

## Live mode and boundaries

To enable Claude, put `ANTHROPIC_API_KEY` in `.env.local` and restart the server. Model requests can incur charges. The model ID lives in [lib/anthropic.ts](lib/anthropic.ts). Use synthetic or redacted inputs. Live requests send incident content to the model provider. Keep the key server-side and out of source control.

The automated demo uses no model credentials. It checks application behavior, not the factual quality of model answers. Before exposing a paid endpoint publicly, add authentication, rate limits, and a budget. Review outputs with an incident owner before acting on them.

---

Built by **Jeevitha Nallabothula** · [GitHub](https://github.com/jeevsnalla2603-debug)
