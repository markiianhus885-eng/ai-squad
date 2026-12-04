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
/plugin install ai-squad-live@ai-squad     # optional: live progress band above the prompt
```

## Use

```text
/ai-squad:squad Compare the 3 cheapest CRM tools for a 5-person team and prepare a PDF + spreadsheet
/ai-squad:squad --fast What are the 3 highest peaks of the Alps?
/ai-squad:squad --deep Current rules of the EU AI Act for small companies
/ai-squad:compare Notion vs ClickUp vs Asana for 5 people, 12 months
/ai-squad:lang  pl          # pl | en | uk | auto
```

You get a live terminal readout:

```text
 ◈ AI·SQUAD ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ v0.4
 ▸ Compare the 3 cheapest CRM tools for a 5-person team and…

 ✔ PLAN  ·  ✔ RESEARCH  ·  ◉ VERIFY  ·  ○ EXECUTE  ·  ○ FINAL
 ━━━━━━━━━━━━━━━━━━━━━━━━────────────────────────────────────  40%

 ╭─ ◬ VERIFIER · RESEARCH
 │  PASS  ▰▰▰▰▰▰▰▰▰▱  92%  ·  11/12 confirmed
 │  ✗ drop  FAKE-PROMO  "Best price guaranteed" — affiliate ad, not a fact
 ╰─

 ━━ ✔ DONE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 11/12 verified  ·  1 repair loop  ·  checks 2/2 PASS  ·  2 files
```

| Mode | For | What changes |
|---|---|---|
| `--fast` / `-f` | simple questions | max 6 facts, Verifier checks only what the answer needs, 1 repair loop, Planner on Haiku (~2 min in our test) |
| *(default)* | most tasks | full research and two checks |
| `--deep` / `-d` | serious topics | up to 10 steps, up to 5 researchers in parallel, 2+ independent sources per key fact, Verifier re-searches the most important claims independently, report PDF |

**`/ai-squad:compare`** — comparison mode for products, plans and offers: prices only from official pages, the cheapest plan that really fits your case, hidden costs and renewal prices, and a Verifier that hunts **fake promotions** (inflated "before" prices, intro prices without renewal, expired deals, fake urgency, sponsored rankings). You always get a table with the **total cost for your scenario** and a list of traps found.

**`ai-squad-live`** (optional plugin) — a live band above the prompt: which agent is working, searches, pages, facts, verdict, time.

```text
◈ AI·SQUAD FAST  ✔ PLAN · ◉ RESEARCH ×2 · ○ VERIFY · ○ EXECUTE · ○ FINAL
   ▸ 4 searches · 7 pages · 9 facts · 0m 48s
```

Even in `--fast`, every factual answer is researched and verified — nothing comes from model memory.

Deliverables land in `./ai-squad-output/<date>-<task>/`.

## Safety

- **Hard guard, not just a prompt.** A bundled `PreToolUse` hook blocks every squad agent from irreversible actions — send, reply, forward, delete, publish, post, book, pay, create calendar events. Drafts are allowed. Your own Claude Code usage outside the squad is not affected.
- The Verifier has **no write/send tools** at all — it can only read and judge.
- Irreversible actions are performed only by the orchestrator, **after you confirm each one** (with recipient, subject, date and time zone shown).
- At most **2 repair loops** per check; anything that couldn't be verified is listed honestly in the report.

## Languages

`/ai-squad:lang pl|en|uk` — all UI text and agent output switch language. `auto` (default) follows the language you write each task in.

## Notes

- Quality of fact-checking depends on web access; sources that can't be opened are reported as `SOURCE UNREACHABLE`, not silently accepted.
- Gmail/Calendar/PDF/XLSX steps use whatever connectors, skills and tools you have (e.g. Gmail connector, Python, LibreOffice). Without an email connector, the email is saved as a `.eml.md` file.
- The Verifier runs on your session model (best judgment); the other agents run on Sonnet to keep cost down.

## License

MIT
