import test from 'node:test'
import assert from 'node:assert/strict'
import samples from '../data/sample-incidents.json' with { type: 'json' }
import { draftFromNotes, parseReport } from '../lib/report.ts'

for (const sample of samples) {
  test('preserves the source for ' + sample.metadata.service, () => {
    const draft = draftFromNotes({ ...sample, ...sample.metadata })
    assert.deepEqual(draft.impact.services, [sample.metadata.service])
    assert.equal(draft.impact.duration, sample.metadata.duration)
    assert.equal(draft.timeline.length, sample.timelineBlob.trim().split('\n').filter(Boolean).length)
    assert.ok(sample.timelineBlob.includes(draft.timeline[0].event))
    assert.deepEqual(parseReport(JSON.stringify(draft)), draft)
  })
}
const base = { service: 'queue', severity: 'SEV2', duration: '', timelineBlob: '01:05 - lag rising\nManual review' }
const report = draftFromNotes(base)
test('keeps untimed observations and marks missing impact', () => {
  assert.equal(report.timeline[0].time, '01:05')
  assert.equal(report.timeline[1].time, 'Unstamped')
  assert.equal(report.impact.affected, 'Unconfirmed')
  assert.throws(() => draftFromNotes({ ...base, timelineBlob: ' ' }))
})
test('accepts fenced JSON and defaults missing completion flags', () => {
  const draft = structuredClone(report)
  delete draft.actionItems[0].completed
  assert.deepEqual(parseReport('```json\n' + JSON.stringify(draft) + '\n```'), report)
})
for (const [key, value] of Object.entries({ timeline: [], actionItems: ['oops'], impact: {}, tldr: null, wentWell: [42] })) {
  test('rejects malformed ' + key, () => assert.throws(() => parseReport(JSON.stringify({ ...report, [key]: value }))))
}
