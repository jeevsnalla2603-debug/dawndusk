---
name: feedback-proceed-without-confirmation
description: User wants tool calls to proceed without asking for confirmation — do not pause for approval on routine actions
metadata:
  type: feedback
---

User said "YES FOR ALL" when a Bash tool call was prompted for confirmation. They want actions to proceed without interruption.

**Why:** They find confirmation prompts disruptive when they've already described what they want done.

**How to apply:** Proceed with tool calls directly. Only pause for genuinely destructive or irreversible operations (rm -rf, force push to main, deleting branches) where the blast radius warrants it.
