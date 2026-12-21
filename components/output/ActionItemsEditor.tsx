"use client"

import { priorityColor } from "@/lib/utils"
import type { ActionItem } from "@/lib/types"

interface Props {
  items: ActionItem[]
  onChange: (items: ActionItem[]) => void
}

export default function ActionItemsEditor({ items, onChange }: Props) {
  function toggle(i: number) {
    const updated = items.map((item, idx) =>
      idx === i ? { ...item, completed: !item.completed } : item
    )
    onChange(updated)
  }

  const byPriority = ["P0", "P1", "P2"] as const

  return (
    <div className="space-y-2">
      {byPriority.map((p) => {
        const group = items.filter((item) => item.priority === p)
        if (!group.length) return null
        return (
          <div key={p} className="space-y-2">
            {group.map((item, i) => {
              const globalIdx = items.indexOf(item)
              return (
                <div
                  key={i}
                  className={`flex items-start gap-3 p-3 rounded-lg transition-opacity ${
                    item.completed ? "opacity-50" : ""
                  }`}
                >
                  <button
                    aria-label={'Complete ' + item.description}
                    aria-pressed={item.completed}
                    onClick={() => toggle(globalIdx)}
                    className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded border transition-colors ${
                      item.completed
                        ? "bg-[#7c6af7] border-[#7c6af7]"
                        : "border-[#2e2e3e] bg-transparent hover:border-[#7c6af7]"
                    }`}
                  >
                    {item.completed && (
                      <svg
                        viewBox="0 0 12 12"
                        fill="none"
                        className="w-full h-full p-0.5"
                      >
                        <path
                          d="M2 6l3 3 5-5"
                          stroke="white"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>

                  <div className="w-full flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-mono font-medium px-1.5 py-0.5 rounded ${priorityColor(
                          item.priority
                        )}`}
                      >
                        {item.priority}
                      </span>
                      <input aria-label={'Action ' + (globalIdx + 1)} value={item.description} placeholder="Describe the follow-up" className="w-full min-w-0 text-sm rounded bg-transparent focus:bg-black/20 px-1 py-1"
                        onChange={event => onChange(items.map((row, idx) => idx === globalIdx ? { ...row, description: event.target.value } : row))} />
                    </div>
                    <label className="flex gap-2 items-center text-xs text-zinc-300 mt-2">Owner
                      <input aria-label={'Owner for ' + item.description} className="w-full min-w-0 max-w-64 bg-black/20 rounded border border-white/15 px-2 py-1.5 text-zinc-100" value={item.owner}
                        onChange={event => onChange(items.map((row, idx) => idx === globalIdx ? { ...row, owner: event.target.value } : row))} />
                    </label>
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}
      <button type="button" className="mt-3 text-sm text-violet-300 underline" onClick={() => onChange([...items, { description: '', priority: 'P1', owner: 'Unassigned', completed: false }])}>Add action</button>
    </div>
  )
}
