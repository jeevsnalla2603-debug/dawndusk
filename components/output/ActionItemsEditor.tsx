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

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-mono font-medium px-1.5 py-0.5 rounded ${priorityColor(
                          item.priority
                        )}`}
                      >
                        {item.priority}
                      </span>
                      <span
                        className={`text-sm leading-snug ${
                          item.completed ? "line-through text-[#6b6b80]" : "text-[#e4e4f0]"
                        }`}
                      >
                        {item.description}
                      </span>
                    </div>
                    <p className="text-xs text-[#6b6b80]">Owner: {item.owner}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
