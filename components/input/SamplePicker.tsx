"use client"

import { ChevronDown } from "lucide-react"
import type { SampleIncident } from "@/lib/types"

interface Props {
  samples: SampleIncident[]
  onSelect: (incident: SampleIncident) => void
}

export default function SamplePicker({ samples, onSelect }: Props) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-[#6b6b80]">Load sample:</span>
      <div className="relative">
        <select
          defaultValue=""
          onChange={(e) => {
            const sample = samples.find((s) => s.id === e.target.value)
            if (sample) onSelect(sample)
          }}
          className="appearance-none pl-3 pr-8 py-2 text-sm rounded-lg border border-[#1e1e2e] bg-[#111118] text-[#e4e4f0] hover:border-[#2e2e3e] focus:outline-none focus:border-[#7c6af7] transition-colors cursor-pointer"
        >
          <option value="" disabled>
            Choose an incident…
          </option>
          {samples.map((s) => (
            <option key={s.id} value={s.id}>
              {s.metadata.severity} · {s.name}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b6b80] pointer-events-none" />
      </div>
    </div>
  )
}
