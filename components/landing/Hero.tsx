"use client"

import Link from "next/link"
import { Zap, FileText, ArrowRight } from "lucide-react"

export default function Hero() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-4 py-16 min-h-screen relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#7c6af7]/5 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-3xl w-full text-center space-y-8">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#1e1e2e] bg-[#111118] text-xs text-[#6b6b80]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#7c6af7] animate-pulse" />
          Powered by Claude claude-sonnet-4-6
        </div>

        {/* Headline */}
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight leading-tight">
            Incident chaos →{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7c6af7] to-[#a78bfa]">
              structured postmortem
            </span>
          </h1>
          <p className="text-xl text-[#6b6b80] max-w-2xl mx-auto leading-relaxed">
            Paste your on-call notes, Slack thread, and log excerpts. Get a
            professional, blameless postmortem with a parsed timeline, contributing
            factors, and action items — in seconds.
          </p>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/input?demo=true"
            className="group flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#7c6af7] hover:bg-[#6b59e6] text-white font-medium transition-all duration-200 hover:shadow-lg hover:shadow-[#7c6af7]/25"
          >
            <Zap className="w-4 h-4" />
            Try with sample incident
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <Link
            href="/input"
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#1e1e2e] bg-[#111118] hover:bg-[#16161f] hover:border-[#2e2e3e] text-[#e4e4f0] font-medium transition-all duration-200"
          >
            <FileText className="w-4 h-4 text-[#6b6b80]" />
            Start from scratch
          </Link>
        </div>

        {/* Social proof / context */}
        <p className="text-sm text-[#6b6b80]">
          No signup. No data stored.{" "}
          <span className="text-[#e4e4f0]/40 mx-2">·</span>
          Works without an API key in demo mode.
        </p>
      </div>

      {/* Feature grid */}
      <div className="relative z-10 mt-24 max-w-4xl w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
        {features.map((f) => (
          <div
            key={f.title}
            className="p-5 rounded-xl border border-[#1e1e2e] bg-[#111118] space-y-2"
          >
            <div className="text-[#7c6af7]">{f.icon}</div>
            <h3 className="font-medium text-sm text-[#e4e4f0]">{f.title}</h3>
            <p className="text-xs text-[#6b6b80] leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </main>
  )
}

const features = [
  {
    icon: <Zap className="w-5 h-5" />,
    title: "Timeline parsing",
    desc: "Messy on-call notes become a clean, chronological timeline with normalized timestamps.",
  },
  {
    icon: <FileText className="w-5 h-5" />,
    title: "Blameless by default",
    desc: "Contributing factors framed as systems and processes, not individuals. SRE-grade output.",
  },
  {
    icon: <ArrowRight className="w-5 h-5" />,
    title: "Ask follow-up questions",
    desc: "\"What monitoring would have caught this earlier?\" — answers auto-append to the right section.",
  },
]
