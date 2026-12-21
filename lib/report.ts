import type { IncidentInput, PostmortemStructured } from './types'

function list(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === 'string')
}

export function parseReport(text: string): PostmortemStructured {
  const source = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  const report = JSON.parse(source) as Partial<PostmortemStructured>
  const impact = report?.impact
  if (!report || typeof report.tldr !== 'string' || !report.tldr.trim() ||
      !impact || !list(impact.services) || !list([impact.duration, impact.business, impact.affected]) ||
      !list(report.contributingFactors) || !list(report.wentWell) || !list(report.didntGoWell) ||
      !Array.isArray(report.timeline) || !report.timeline.length ||
      !report.timeline.every(row => row && list([row.time, row.event]) && row.event.trim()) ||
      !Array.isArray(report.actionItems) || !report.actionItems.every(item => item &&
        ['P0', 'P1', 'P2'].includes(item.priority) && list([item.description, item.owner]) &&
        (item.completed === undefined || typeof item.completed === 'boolean'))) {
    throw new Error('The draft is missing required report fields.')
  }
  return { ...report, actionItems: report.actionItems.map(item => ({ ...item, completed: item.completed ?? false })) } as PostmortemStructured
}

// Without a model, keep the operator's wording. Never infer a cause or impact.
export function draftFromNotes(input: IncidentInput): PostmortemStructured {
  const timeline = input.timelineBlob.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
    const match = line.match(/^\[?((?:\d{4}-\d\d-\d\d[T ])?\d{1,2}:\d\d(?::\d\d)?(?:\.\d+)?(?:Z| UTC|[+-]\d\d:\d\d)?)\]?\s*(?:[-–—:]\s*)?(.+)$/)
    return match ? { time: match[1], event: match[2] } : { time: 'Unstamped', event: line }
  })
  if (!timeline.length || !input.service.trim()) throw new Error('Enter a service and timeline notes.')
  const duration = input.duration.trim() || 'Unconfirmed'
  return {
    tldr: [input.severity, input.service, timeline[0].event].join(' · '),
    timeline,
    impact: { services: [input.service], affected: 'Unconfirmed', business: 'Unconfirmed', duration },
    contributingFactors: ['Root cause requires review against the original evidence.'],
    wentWell: [], didntGoWell: [],
    actionItems: [
      { priority: 'P0', description: 'Confirm the recovery signal and customer impact.', owner: 'Unassigned', completed: false },
      { priority: 'P1', description: 'Review the timeline and document the failure mechanism.', owner: 'Unassigned', completed: false },
    ],
  }
}
