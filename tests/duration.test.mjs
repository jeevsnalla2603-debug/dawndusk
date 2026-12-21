// Node 22.18+  |  node --test tests/duration.test.mjs
import test from "node:test"
import assert from "node:assert/strict"
import { formatDuration } from "../lib/utils.ts"

const start = "2026-12-20T23:30:00Z"
for (const [name, from, to, expected] of [
  ["missing start", "", start, "unknown"],
  ["invalid end", start, "invalid", "unknown"],
  ["reversed times", start, "2026-12-20T23:29:00Z", "unknown"],
  ["same instant", start, start, "0h 0m"],
  ["crosses midnight", start, "2026-12-21T00:45:59Z", "1h 15m"],
  ["different offsets", start, "2026-12-20T19:00:00-05:00", "0h 30m"],
  ["over a day", start, "2026-12-22T00:30:00Z", "25h 0m"],
]) {
  test(name, () => assert.equal(formatDuration(from, to), expected))
}
