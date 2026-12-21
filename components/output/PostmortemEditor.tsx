"use client"

import { useState } from "react"
import { usePostmortemStore } from "@/store/postmortem"
import SectionBlock from "./SectionBlock"
import TimelineViz from "./TimelineViz"
import ActionItemsEditor from "./ActionItemsEditor"
import FollowUpInput from "./FollowUpInput"
import ExportButton from "./ExportButton"
import { severityColor } from "@/lib/utils"
import type { ActionItem } from "@/lib/types"

export default function PostmortemEditor() {
  const { structured, incident, updateSection } = usePostmortemStore()

  const [query, setQuery] = useState('')
  const notesOnly = usePostmortemStore(state => state.notesOnly)
  if (!structured || !incident) return null

  const open = structured.actionItems.filter(item => !item.completed)
  const unassigned = open.filter(item => !item.owner.trim() || /^(?:unassigned|tbd|unknown)$/i.test(item.owner.trim())).length
  const known = (s: string) => Boolean(s.trim()) && !/^(?:unconfirmed|unknown|tbd|n\/a)$/i.test(s.trim())
  const checks: [string, boolean][] = [
    ['Customer and business impact', known(structured.impact.affected) && known(structured.impact.business)],
    ['Recovery duration', known(structured.impact.duration)],
    ['Owners for open work', structured.actionItems.length > 0 && unassigned === 0],
  ]
  const matches = [['Timeline', incident.timelineBlob], ['Slack', incident.slackThread], ['Logs', incident.logExcerpt]]
    .flatMap(([name, text]) => text.split(/\r?\n/).map((line, i) => ({ id: name + ' · ' + (i + 1), line })))
    .filter(row => row.line.trim() && row.line.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <div className="max-w-3xl mx-auto w-full px-4 py-12 space-y-10">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-mono font-semibold px-2 py-1 rounded border ${severityColor(
                incident.severity
              )}`}
            >
              {incident.severity}
            </span>
            <h1 className="text-xl font-bold text-[#e4e4f0]">{incident.service}</h1>
          </div>
          <p className="text-sm text-[#a1a1b3]">
            {incident.detectedAt} → {incident.resolvedAt}
            {structured.impact.duration && (
              <span className="text-[#e4e4f0]/40 mx-2">·</span>
            )}
            {incident.duration && (
              <span className="text-[#e4e4f0]/70">{structured.impact.duration}</span>
            )}
          </p>
        </div>
        <ExportButton structured={structured} incident={incident} />
      </div>

      <section aria-label="Review before sharing" className="rounded-2xl border border-violet-400/25 bg-violet-400/5 p-5 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="font-semibold">Review before sharing</h2>
          <span className="rounded-full border border-violet-400/30 px-3 py-1 text-xs text-violet-200">{notesOnly ? 'Notes draft · no model call' : 'AI draft · verify claims'}</span>
        </div>
        <div className="grid grid-cols-3 gap-3" aria-live="polite">
          {[[structured.timeline.length, 'Events'], [open.length, 'Open actions'], [unassigned, 'Need owners']].map(([value, label]) => (
            <div key={label} className="rounded-xl bg-[#101018] p-3 border border-white/10">
              <div className="text-2xl font-semibold tabular-nums">{value}</div><div className="text-xs text-zinc-300">{label}</div>
            </div>
          ))}
        </div>
        <div className="text-sm space-y-2 text-zinc-200">
          {checks.map(([label, ok]) => <div key={label} className="flex justify-between gap-2"><span>{label}</span><span className={ok ? 'text-emerald-300' : 'text-amber-300'}>{ok ? 'Recorded' : 'Review'}</span></div>)}
        </div>
        <details>
          <summary className="cursor-pointer text-violet-200 text-sm font-medium">Compare the draft with source notes</summary>
          <p className="text-xs text-zinc-300 mt-4">A matching time helps locate a source. It does not confirm the cause or the impact.</p>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search a timestamp, service or error" aria-label="Search original evidence" className="mt-3 w-full bg-[#0a0a0f] border border-white/20 rounded-lg p-3 text-sm" />
          <div className="max-h-72 overflow-auto mt-3 divide-y divide-white/10">
            {matches.length === 0 && <p className="text-sm">No matching source lines.</p>}
            {matches.map(row => <div className="py-3" key={row.id}><div className="text-violet-300 text-xs mb-1">{row.id}</div><div className="text-xs font-mono break-words whitespace-pre-wrap">{row.line}</div></div>)}
          </div>
        </details>
      </section>

      {/* TL;DR */}
      <SectionBlock
        title="TL;DR"
        editableText={structured.tldr}
        onSave={(v) => updateSection("tldr", v)}
      >
        <p className="text-sm text-[#e4e4f0] leading-relaxed">{structured.tldr}</p>
      </SectionBlock>

      {/* Timeline */}
      <SectionBlock title="Timeline">
        <TimelineViz events={structured.timeline} />
      </SectionBlock>

      {/* Impact */}
      <SectionBlock title="Impact">
        <details className="mb-4">
          <summary className="text-violet-300 text-sm cursor-pointer">Edit confirmed impact</summary>
          {(['affected', 'business', 'duration'] as const).map(field => <label key={field} className="block text-sm mt-3 capitalize">{field}
            <input className="mt-1 w-full p-2 rounded border border-white/20 bg-black/30" value={structured.impact[field]} onChange={e => updateSection('impact', { ...structured.impact, [field]: e.target.value })} />
          </label>)}
        </details>
        <dl className="space-y-3">
          {[
            ["Affected", structured.impact.affected],
            ["Duration", structured.impact.duration],
            ["Services", structured.impact.services.join(", ")],
            ["Business impact", structured.impact.business],
          ].map(([label, value]) => (
            <div key={label} className="grid grid-cols-[120px_1fr] gap-4">
              <dt className="text-xs text-[#a1a1b3] font-medium pt-0.5">{label}</dt>
              <dd className="text-sm text-[#e4e4f0] leading-relaxed">{value}</dd>
            </div>
          ))}
        </dl>
      </SectionBlock>

      {/* Contributing Factors */}
      <SectionBlock title="Contributing Factors" editableText={structured.contributingFactors.join('\n')} onSave={value => updateSection('contributingFactors', value.split('\n').map(item => item.trim()).filter(Boolean))}>
        <ol className="space-y-3 list-none">
          {structured.contributingFactors.length === 0 && <li className="text-sm text-zinc-400">Add a verified observation with Edit, one entry per line.</li>}
            {(structured.contributingFactors as string[]).map((factor, i) => (
            <li key={i} className="flex gap-3">
              <span className="text-xs font-mono text-[#7c6af7] mt-0.5 shrink-0 w-5 text-right">
                {i + 1}.
              </span>
              <span className="text-sm text-[#e4e4f0] leading-relaxed">{factor}</span>
            </li>
          ))}
        </ol>
      </SectionBlock>

      {/* What Went Well / Didn't */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <SectionBlock title="What Went Well" editableText={structured.wentWell.join('\n')} onSave={value => updateSection('wentWell', value.split('\n').map(item => item.trim()).filter(Boolean))}>
          <ul className="space-y-2.5">
            {structured.wentWell.length === 0 && <li className="text-sm text-zinc-400">Add a verified observation with Edit, one entry per line.</li>}
            {(structured.wentWell as string[]).map((item, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
                <span className="text-sm text-[#e4e4f0] leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </SectionBlock>

        <SectionBlock title="What Didn't Go Well" editableText={structured.didntGoWell.join('\n')} onSave={value => updateSection('didntGoWell', value.split('\n').map(item => item.trim()).filter(Boolean))}>
          <ul className="space-y-2.5">
            {structured.didntGoWell.length === 0 && <li className="text-sm text-zinc-400">Add a verified observation with Edit, one entry per line.</li>}
            {(structured.didntGoWell as string[]).map((item, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="text-red-400 mt-0.5 shrink-0">✗</span>
                <span className="text-sm text-[#e4e4f0] leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </SectionBlock>
      </div>

      {/* Action Items */}
      <SectionBlock title="Action Items">
        <ActionItemsEditor
          items={structured.actionItems as ActionItem[]}
          onChange={(items) => updateSection("actionItems", items)}
        />
      </SectionBlock>

      {/* Follow-up */}
      {!notesOnly && <FollowUpInput />}
    </div>
  )
}
