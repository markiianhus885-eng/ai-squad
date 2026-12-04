<div align="center">

<img src="assets/banner.svg" alt="AI-Squad" width="100%"/>

**A squad of four AI agents that plans, researches, fact-checks, executes — and fact-checks again.**

`Claude Code plugin` · `MIT` · 🇬🇧 English · [🇵🇱 Polski](README.pl.md) · [🇺🇦 Українська](README.uk.md)

</div>

---

## Why

A single AI answers fast — and sometimes confidently invents things. **AI-Squad** puts an adversarial **Verifier** between the research and you, and again between the finished deliverable and you.

```mermaid
flowchart LR
    U([Your task]) --> P[◈ Planner]
    P --> R[◉ Researcher]
    R --> V1{◬ Verifier}
    V1 -- FAIL --> R
    V1 -- PASS --> E[▣ Executor]
    E --> V2{◬ Final check}
    V2 -- FAIL --> E
    V2 -- PASS --> C{{You confirm}}
    C --> D([PDF · XLSX · email · calendar])
```

| Agent | Job | Can it change things? |
|---|---|---|
| **◈ Planner** | Splits the task into 3–8 small, checkable steps | No |
| **◉ Researcher** | Searches the web, returns facts with sources + confidence | No (read-only) |
| **◬ Verifier** | Re-opens sources, hunts hallucinations, fake promos, stale data, errors → `PASS`/`FAIL` | **No** (read-only by design) |
| **▣ Executor** | Builds PDF/XLSX, writes email *drafts*, proposes calendar events | Only after **your** confirmation |

## Install

```text
/plugin marketplace add markiianhus885-eng/ai-squad
/plugin install ai-squad@ai-squad
```

## Use

```text
/ai-squad:squad Compare the 3 cheapest CRM tools for a 5-person team and prepare a PDF + spreadsheet
/ai-squad:lang  pl          # pl | en | uk
```

You get a live terminal readout:

```text
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  ◈ A I · S Q U A D            verified multi-agent pipeline ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
 ✔ PLAN ─▶ ✔ RESEARCH ─▶ ◉ VERIFY ─▶ ○ EXECUTE ─▶ ○ FINAL
 ██████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░

╭─ ◬ VERIFIER ▸ RESEARCH ───────────────────────────────────╮
│ VERDICT  PASS    SCORE  ██████████████████░░  92%          │
│ ✔ 11 confirmed   ✗ 1 issue                                │
│ ✗ [FAKE-PROMO] "Best price guaranteed" is an affiliate ad │
╰───────────────────────────────────────────────────────────╯
```

## Safety

- The Verifier has **no write/send tools** — it can only read and judge.
- The Executor only creates **drafts and proposals**. Emails are sent and calendar events created **only after you explicitly confirm** each action.
- At most **2 repair loops** per check; if something can't be verified, the report says so honestly.

## Languages

`/ai-squad:lang pl|en|uk` — all UI text and agent output switch language. The setting is stored in `~/.claude/ai-squad/lang`.

## Notes

- Quality of fact-checking depends on web access; sources that can't be opened are reported as `SOURCE UNREACHABLE`, not silently accepted.
- Gmail/Calendar/PDF/XLSX steps use whatever connectors and skills you have available in Claude Code.

## License

MIT
