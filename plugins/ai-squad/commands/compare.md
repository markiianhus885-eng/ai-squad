---
description: Compare products, plans or offers with AI-Squad — official prices, total cost for your case, fake-promo hunter
argument-hint: "[--fast | --deep] <what to compare, for whom>"
allowed-tools: Agent, AskUserQuestion, Read, Glob, Grep, Bash(${CLAUDE_PLUGIN_ROOT}/scripts/squad-lang:*), Bash(mkdir:*)
---

# ◈ AI·SQUAD · COMPARE

- **Task:** $ARGUMENTS
- **Language setting:** !`"${CLAUDE_PLUGIN_ROOT}/scripts/squad-lang" get`
- **Today:** !`date +%F`
- **Working directory:** !`pwd`

Read `${CLAUDE_PLUGIN_ROOT}/commands/squad.md` and run that pipeline **exactly** (language rule, speed flags, stages, UI, hard rules). The task, settings, date and directory above replace the ones in that file. On top of it:

1. Put the line `PROFILE: COMPARE` at the top of **every** agent prompt (below `SPEED: …` if any). The agents know what it means: official prices only, the cheapest plan that really fits, hidden costs and renewal prices, fake-promo hunting, totals recomputed.
2. Header: replace `v0.4` with `COMPARE · v0.4` (or `COMPARE · FAST · v0.4` / `COMPARE · DEEP · v0.4`).
3. If the task does not say the scenario (how many users/units, for how long, which country/currency), ask it **once** with AskUserQuestion before the planner runs, with 2–4 sensible options.
4. The final answer always contains the comparison table (in chat, even if files were also made):

| | Plan | Price (currency, net/gross, period) | Hidden costs | **Total for your case** | ⚠ Traps |
|---|---|---|---|---|---|

   Below it: **Recommendation** (one paragraph: which one and why, for this scenario), and **⚠ Traps found** — every `FAKE-PROMO` and hidden cost the Verifier caught, with the source link. If none were found, say so.
5. Files only if the user asked for them, or in DEEP mode (then an XLSX with formulas + a PDF report).

If the task is empty, print `◈ AI·SQUAD ▸ /ai-squad:compare [--fast | --deep] <what to compare, for whom>` and stop.
