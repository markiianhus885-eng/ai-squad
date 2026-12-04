---
description: Set AI-Squad language — pl / en / uk / auto
argument-hint: "pl | en | uk | auto"
allowed-tools: Bash(${CLAUDE_PLUGIN_ROOT}/scripts/squad-lang:*)
---

Requested: `$ARGUMENTS`
Current: !`"${CLAUDE_PLUGIN_ROOT}/scripts/squad-lang" get`

- If the requested value is exactly `pl`, `en`, `uk` or `auto`: run `"${CLAUDE_PLUGIN_ROOT}/scripts/squad-lang" set <value>` with Bash, then print one line in that language:
  - pl: `◈ AI·SQUAD ▸ język: polski`
  - en: `◈ AI·SQUAD ▸ language: English`
  - uk: `◈ AI·SQUAD ▸ мова: українська`
  - auto: `◈ AI·SQUAD ▸ language: auto (follows each task)`
- Otherwise do not run anything; print the current value and the usage: `◈ AI·SQUAD ▸ /ai-squad:lang pl | en | uk | auto`.
