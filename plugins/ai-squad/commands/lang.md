---
description: Change AI-Squad language (pl / en / uk)
argument-hint: "pl | en | uk"
allowed-tools: Bash(mkdir:*), Bash(printf:*), Bash(cat:*)
---

Set the AI-Squad language to `$1`.

- If `$1` is one of `pl`, `en`, `uk`: run `mkdir -p ~/.claude/ai-squad && printf '%s' '$1' > ~/.claude/ai-squad/lang`, then confirm in that language with one short line, e.g. `◈ AI·SQUAD ▸ język: polski` / `◈ AI·SQUAD ▸ language: English` / `◈ AI·SQUAD ▸ мова: українська`.
- Otherwise: show the current language (`cat ~/.claude/ai-squad/lang 2>/dev/null || echo pl`) and the usage `/ai-squad:lang pl|en|uk`.
