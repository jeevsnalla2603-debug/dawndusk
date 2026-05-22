"use client"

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

  if (!structured || !incident) return null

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
          <p className="text-sm text-[#6b6b80]">
            {incident.detectedAt} → {incident.resolvedAt}
            {incident.duration && (
              <span className="text-[#e4e4f0]/40 mx-2">·</span>
            )}
            {incident.duration && (
              <span className="text-[#e4e4f0]/70">{incident.duration}</span>
            )}
          </p>
        </div>
        <ExportButton structured={structured} incident={incident} />
      </div>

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
        <dl className="space-y-3">
          {[
            ["Affected", structured.impact.affected],
            ["Duration", structured.impact.duration],
            ["Services", structured.impact.services.join(", ")],
            ["Business impact", structured.impact.business],
          ].map(([label, value]) => (
            <div key={label} className="grid grid-cols-[120px_1fr] gap-4">
              <dt className="text-xs text-[#6b6b80] font-medium pt-0.5">{label}</dt>
              <dd className="text-sm text-[#e4e4f0] leading-relaxed">{value}</dd>
            </div>
          ))}
        </dl>
      </SectionBlock>

      {/* Contributing Factors */}
      <SectionBlock title="Contributing Factors">
        <ol className="space-y-3 list-none">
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
        <SectionBlock title="What Went Well">
          <ul className="space-y-2.5">
            {(structured.wentWell as string[]).map((item, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="text-emerald-500 mt-0.5 shrink-0">✓</span>
                <span className="text-sm text-[#e4e4f0] leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </SectionBlock>

        <SectionBlock title="What Didn't Go Well">
          <ul className="space-y-2.5">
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
      <FollowUpInput />
    </div>
  )
}
