"use client"

import { Clock } from "lucide-react"
import type { TimelineEvent } from "@/lib/types"

interface Props {
  events: TimelineEvent[]
}

export default function TimelineViz({ events }: Props) {
  if (!events.length) return null

  return (
    <div className="relative pl-8">
      {/* Vertical connector line */}
      <div className="absolute left-3 top-3 bottom-3 w-px bg-gradient-to-b from-[#7c6af7] via-[#7c6af7]/40 to-transparent" />

      <div className="space-y-0">
        {events.map((event, i) => (
          <div key={i} className="relative flex gap-4 pb-6 last:pb-0">
            {/* Node */}
            <div className="absolute -left-5 mt-1 flex items-center justify-center">
              <div
                className={`w-2.5 h-2.5 rounded-full border-2 transition-colors ${
                  i === 0
                    ? "border-[#7c6af7] bg-[#7c6af7]"
                    : i === events.length - 1
                    ? "border-emerald-500 bg-emerald-500"
                    : "border-[#7c6af7]/60 bg-[#0a0a0f]"
                }`}
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="flex items-center gap-1.5 text-xs font-mono text-[#7c6af7] shrink-0">
                  <Clock className="w-3 h-3" />
                  {event.time}
                </span>
                <span className="text-sm text-[#e4e4f0] leading-snug">
                  {event.event}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
