"use client"

import { create } from "zustand"
import type {
  IncidentInput,
  PostmortemStructured,
  PostmortemSection,
  GenerationPhase,
} from "@/lib/types"

interface PostmortemStore {
  notesOnly: boolean
  // Incident input
  incident: IncidentInput | null
  setIncident: (incident: IncidentInput) => void

  // Generation state
  phase: GenerationPhase
  setPhase: (phase: GenerationPhase) => void

  streamingText: string
  appendStreamingText: (chunk: string) => void
  clearStreamingText: () => void

  rawMarkdown: string
  setRawMarkdown: (md: string) => void

  structured: PostmortemStructured | null
  setStructured: (pm: PostmortemStructured) => void

  error: string | null
  setError: (err: string | null) => void

  // Section mutation (inline editing + follow-up append)
  updateSection: (section: PostmortemSection, value: unknown) => void
  appendToSection: (section: PostmortemSection, text: string) => void

  reset: () => void
}

const initialState = {
  notesOnly: false,
  incident: null,
  phase: "idle" as GenerationPhase,
  streamingText: "",
  rawMarkdown: "",
  structured: null,
  error: null,
}

export const usePostmortemStore = create<PostmortemStore>((set) => ({
  ...initialState,

  setIncident: (incident) => set({ ...initialState, incident }),
  setPhase: (phase) => set({ phase }),

  appendStreamingText: (chunk) =>
    set((s) => ({ streamingText: s.streamingText + chunk })),
  clearStreamingText: () => set({ streamingText: "" }),

  setRawMarkdown: (rawMarkdown) => set({ rawMarkdown }),
  setStructured: (structured) => set({ structured }),
  setError: (error) => set({ error }),

  updateSection: (section, value) =>
    set((s) => {
      if (!s.structured) return {}
      return { structured: { ...s.structured, [section]: value } }
    }),

  appendToSection: (section, text) =>
    set((s) => {
      if (!s.structured) return {}
      if (section === 'timeline' || section === 'actionItems' || section === 'impact') return {}
      const current = s.structured[section]
      let updated: unknown

      if (Array.isArray(current)) {
        updated = [...current, text]
      } else if (typeof current === "string") {
        updated = current + "\n\n" + text
      } else {
        updated = current
      }

      return { structured: { ...s.structured, [section]: updated } }
    }),

  reset: () => set(initialState),
}))
