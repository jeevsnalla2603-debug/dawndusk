export interface IncidentInput {
  service: string
  severity: "SEV1" | "SEV2" | "SEV3"
  detectedAt: string
  resolvedAt: string
  duration: string
  timelineBlob: string
  slackThread: string
  logExcerpt: string
}

export interface TimelineEvent {
  time: string
  event: string
}

export interface ActionItem {
  priority: "P0" | "P1" | "P2"
  description: string
  owner: string
  completed: boolean
}

export interface PostmortemStructured {
  tldr: string
  timeline: TimelineEvent[]
  impact: {
    affected: string
    duration: string
    services: string[]
    business: string
  }
  contributingFactors: string[]
  wentWell: string[]
  didntGoWell: string[]
  actionItems: ActionItem[]
}

export type PostmortemSection =
  | "tldr"
  | "timeline"
  | "impact"
  | "contributingFactors"
  | "wentWell"
  | "didntGoWell"
  | "actionItems"

export type GenerationPhase = "idle" | "streaming" | "parsing" | "ready" | "error"

export interface FollowUpResponse {
  answer: string
  section: PostmortemSection
  rationale: string
}

export interface SampleIncident {
  id: string
  name: string
  metadata: {
    service: string
    severity: string
    detectedAt: string
    resolvedAt: string
    duration: string
  }
  timelineBlob: string
  slackThread: string
  logExcerpt: string
}
