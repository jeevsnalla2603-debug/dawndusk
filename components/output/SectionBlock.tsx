"use client"

import { useState } from "react"
import { Pencil, Check, X } from "lucide-react"

interface Props {
  title: string
  children: React.ReactNode
  // For editable plain-text sections (tldr, impact.business, etc.)
  editableText?: string
  onSave?: (value: string) => void
}

export default function SectionBlock({ title, children, editableText, onSave }: Props) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(editableText ?? "")

  function save() {
    onSave?.(draft)
    setEditing(false)
  }

  function cancel() {
    setDraft(editableText ?? "")
    setEditing(false)
  }

  return (
    <section className="space-y-4 fade-up">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-[#6b6b80]">
          {title}
        </h2>
        {onSave && !editing && (
          <button
            onClick={() => {
              setDraft(editableText ?? "")
              setEditing(true)
            }}
            className="flex items-center gap-1 text-xs text-[#6b6b80] hover:text-[#7c6af7] transition-colors"
          >
            <Pencil className="w-3 h-3" />
            Edit
          </button>
        )}
        {editing && (
          <div className="flex gap-2">
            <button
              onClick={save}
              className="flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Check className="w-3 h-3" />
              Save
            </button>
            <button
              onClick={cancel}
              className="flex items-center gap-1 text-xs text-[#6b6b80] hover:text-red-400 transition-colors"
            >
              <X className="w-3 h-3" />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-[#1e1e2e] bg-[#111118] p-5">
        {editing ? (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
            rows={6}
            className="w-full bg-transparent text-sm text-[#e4e4f0] leading-relaxed resize-y focus:outline-none"
          />
        ) : (
          children
        )}
      </div>
    </section>
  )
}
