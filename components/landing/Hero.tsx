"use client"

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, GitBranch } from 'lucide-react'
import samples from '@/data/sample-incidents.json'
import { draftFromNotes } from '@/lib/report'
import type { IncidentInput } from '@/lib/types'

export default function Hero() {
  const [index, choose] = useState(0)
  const sample = samples[index]
  const { metadata } = sample
  const preview = draftFromNotes({ ...metadata, severity: metadata.severity as IncidentInput['severity'], timelineBlob: sample.timelineBlob, logExcerpt: sample.logExcerpt, slackThread: sample.slackThread })
  const rows = preview.timeline
  return (
    <main className="min-h-screen bg-[#0a0a10] text-zinc-100">
      <nav className="max-w-6xl mx-auto px-5 sm:px-9 flex items-center justify-between py-7 border-b border-white/10">
        <span className="flex items-center gap-3 font-semibold tracking-tight"><span aria-hidden="true" className="rounded-full w-6 h-6 bg-gradient-to-b from-amber-200 via-rose-400 to-violet-600" />DawnDusk</span>
        <a href="https://github.com/jeevsnalla2603-debug/dawndusk" className="inline-flex gap-2 text-sm items-center text-zinc-300 hover:text-white"><GitBranch size={16} /> Source code</a>
      </nav>
      <div className="max-w-6xl mx-auto px-5 sm:px-9 py-12 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <section>
          <p className="text-xs tracking-[0.18em] uppercase text-violet-300 font-mono mb-6">Incident review / Postmortem Copilot</p>
          <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.08]">The incident is over.<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-rose-300 to-violet-400">What changes next?</span></h1>
          <p className="text-lg leading-8 text-zinc-300 mt-6 max-w-lg">Turn on-call notes into a timeline, compare the draft with logs and Slack, then assign follow-up work before sharing the report.</p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link href={'/input?demo=true&sample=' + index} className="rounded-lg bg-violet-300 text-zinc-950 font-semibold text-sm py-3 px-5 flex items-center gap-2 hover:bg-violet-200">Use this incident <ArrowRight size={16} /></Link>
            <Link href="/input" className="rounded-lg border border-white/20 font-medium text-sm py-3 px-5 hover:bg-white/5">Start with notes</Link>
          </div>
          <p className="mt-5 text-sm text-zinc-400">No key required for notes mode. Configure Claude on the server for AI synthesis and follow-up questions.</p>
        </section>
        <section aria-label="Sample incident preview" className="rounded-2xl border border-white/15 bg-[#13131e] p-5 sm:p-7 shadow-2xl shadow-violet-950/30 min-w-0">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-4"><span>CHOOSE A SCENARIO</span><span>0{index + 1} / 0{samples.length}</span></div>
          <div className="flex flex-wrap gap-2 mb-7">{samples.map((item, i) => <button key={item.id} onClick={() => choose(i)} aria-pressed={index === i} className="rounded-md border text-xs font-medium px-3 py-2 border-white/15 text-zinc-300 aria-pressed:text-violet-200 aria-pressed:bg-violet-400/15 aria-pressed:border-violet-400">{item.metadata.service}</button>)}</div>
          <div aria-live="polite">
            <div className="flex gap-2 items-center"><span className="font-mono text-rose-300 text-xs border border-rose-300/30 rounded px-2 py-1">{metadata.severity}</span><span className="font-semibold">{metadata.service}</span></div>
            <p className="text-sm text-zinc-400 mt-2 mb-6">{metadata.duration} · {rows.length} timeline entries · UTC</p>
            <ol className="space-y-5">
              {[rows[0], rows[Math.floor(rows.length / 2)], rows[rows.length - 1]].map((row, i) => <li key={i} className="grid grid-cols-[4rem_1fr] gap-2 text-sm leading-6"><time className="font-mono text-violet-300">{row.time}</time><span className="break-words text-zinc-200">{row.event}</span></li>)}
            </ol>
            <div className="pt-4 mt-6 border-t border-white/10 text-zinc-400 text-xs">First, middle and final entries from the sample notes</div>
          </div>
        </section>
      </div>
    </main>
  )
}
