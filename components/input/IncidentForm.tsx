"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from 'next/navigation'
import { formatDuration } from '@/lib/utils'
import { Loader2, Zap } from "lucide-react"
import SamplePicker from "./SamplePicker"
import { usePostmortemStore } from "@/store/postmortem"
import { useGenerate } from "@/hooks/useGenerate"
import type { IncidentInput, SampleIncident } from "@/lib/types"
import samplesData from "@/data/sample-incidents.json"

const samples = samplesData as SampleIncident[]

const EMPTY_FORM: IncidentInput = {
  service: "",
  severity: "SEV2",
  detectedAt: "",
  resolvedAt: "",
  duration: "",
  timelineBlob: "",
  slackThread: "",
  logExcerpt: "",
}

interface Props {
  preloadDemo?: boolean
}

export default function IncidentForm({ preloadDemo }: Props) {
  const params = useSearchParams()
  const selected = Number(params.get('sample'))
  const [form, setForm] = useState<IncidentInput>(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const { setIncident } = usePostmortemStore()
  const { generate } = useGenerate()

  useEffect(() => {
    if (preloadDemo && samples.length > 0) {
      loadSample(samples[selected] ?? samples[0])
    }
  }, [preloadDemo, selected])

  function loadSample(sample: SampleIncident) {
    setForm({
      service: sample.metadata.service,
      severity: sample.metadata.severity as IncidentInput["severity"],
      detectedAt: sample.metadata.detectedAt,
      resolvedAt: sample.metadata.resolvedAt,
      duration: sample.metadata.duration,
      timelineBlob: sample.timelineBlob,
      slackThread: sample.slackThread,
      logExcerpt: sample.logExcerpt,
    })
  }

  function set(key: keyof IncidentInput, value: string) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    setSubmitting(true)
    const input = { ...form, service: form.service.trim(), duration }
    setIncident(input)
    try { await generate(input) } finally { setSubmitting(false) }
  }

  const utc = (value: string) => value.trim().replace(/ UTC$/, '').replace(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)$/, '$1T$2Z')
  const duration = form.detectedAt && form.resolvedAt ? formatDuration(utc(form.detectedAt), utc(form.resolvedAt)) : ''
  const isValid = duration !== 'unknown' && form.service.trim() && form.timelineBlob.trim()

  return (
    <div className="max-w-3xl mx-auto w-full px-4 py-12 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">New postmortem</h1>
        <p className="text-[#a1a1b3] text-sm">
          Fill in what you have. Timeline notes are required; everything else
          improves quality.
        </p>
      </div>

      <p className="text-sm text-violet-200 rounded-xl border border-violet-400/20 p-4">Use redacted notes. Without a server key, the draft uses timeline entries only. With a key, notes, logs and Slack text go to Claude for synthesis.</p>
      {/* Sample picker */}
      <SamplePicker samples={samples} onSelect={loadSample} />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Metadata row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="col-span-2 sm:col-span-1 space-y-1.5">
            <label className="text-xs text-[#a1a1b3] font-medium uppercase tracking-wider">
              Service *
            </label>
            <input
              type="text"
              value={form.service}
              onChange={(e) => set("service", e.target.value)}
              placeholder="checkout-api"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#1e1e2e] bg-[#111118] text-[#e4e4f0] placeholder-[#a1a1b3]/50 focus:outline-none focus:border-[#7c6af7] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1b3] font-medium uppercase tracking-wider">
              Severity
            </label>
            <select
              value={form.severity}
              onChange={(e) => set("severity", e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#1e1e2e] bg-[#111118] text-[#e4e4f0] focus:outline-none focus:border-[#7c6af7] transition-colors"
            >
              <option>SEV1</option>
              <option>SEV2</option>
              <option>SEV3</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1b3] font-medium uppercase tracking-wider">
              Detected (UTC)
            </label>
            <input
              type="text"
              value={form.detectedAt}
              onChange={(e) => set("detectedAt", e.target.value)}
              placeholder="2024-03-14 02:17"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#1e1e2e] bg-[#111118] text-[#e4e4f0] placeholder-[#a1a1b3]/50 focus:outline-none focus:border-[#7c6af7] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs text-[#a1a1b3] font-medium uppercase tracking-wider">
              Resolved (UTC)
            </label>
            <input
              type="text"
              value={form.resolvedAt}
              onChange={(e) => set("resolvedAt", e.target.value)}
              placeholder="2024-03-14 04:51"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#1e1e2e] bg-[#111118] text-[#e4e4f0] placeholder-[#a1a1b3]/50 focus:outline-none focus:border-[#7c6af7] transition-colors"
            />
          </div>
        </div>

        {/* Text areas */}
        {textAreas.map(({ key, label, placeholder, required, rows }) => (
          <div key={key} className="space-y-1.5">
            <label className="text-xs text-[#a1a1b3] font-medium uppercase tracking-wider">
              {label} {required && <span className="text-[#7c6af7]">*</span>}
            </label>
            <textarea
              value={form[key as keyof IncidentInput]}
              onChange={(e) => set(key as keyof IncidentInput, e.target.value)}
              placeholder={placeholder}
              rows={rows}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#1e1e2e] bg-[#111118] text-[#e4e4f0] placeholder-[#a1a1b3]/40 focus:outline-none focus:border-[#7c6af7] transition-colors resize-y font-mono leading-relaxed"
            />
          </div>
        ))}

        {duration && <p role="status" className="text-sm text-violet-200">{duration === 'unknown' ? 'Check the UTC timestamps. Resolution must be at or after detection.' : 'Incident duration · ' + duration}</p>}
        <button
          type="submit"
          disabled={!isValid || submitting}
          className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-lg bg-[#7c6af7] hover:bg-[#6b59e6] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium transition-all duration-200"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating postmortem…
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              Generate postmortem
            </>
          )}
        </button>
      </form>
    </div>
  )
}

const textAreas = [
  {
    key: "timelineBlob",
    label: "On-call timeline notes",
    placeholder:
      "02:17 - pagerduty fires, checkout-api p99 >8s\n02:21 - describe pod shows OOMKilled...",
    required: true,
    rows: 8,
  },
  {
    key: "slackThread",
    label: "Slack thread",
    placeholder:
      "[02:19] sarah.chen: ack'd, looking\n[02:22] sarah.chen: 6 pods OOMKilled...",
    required: false,
    rows: 6,
  },
  {
    key: "logExcerpt",
    label: "Log excerpt",
    placeholder:
      "2024-03-14T02:15:44Z checkout-api [ERROR] OOMKilled\n2024-03-14T02:16:12Z kube-scheduler...",
    required: false,
    rows: 6,
  },
]
