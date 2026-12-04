# ai-squad-live

Optional companion to [AI-Squad](../../README.md): a live progress band above the prompt while `/ai-squad:squad` or `/ai-squad:compare` runs.

```text
◈ AI·SQUAD FAST  ✔ PLAN · ◉ RESEARCH ×2 · ○ VERIFY · ○ EXECUTE · ○ FINAL
   ▸ 4 searches · 7 pages · 9 facts · 0m 48s
```

It shows which agent is working right now, how many searches and pages the researchers have opened, how many facts they found, the Verifier's verdict and score, repair loops and elapsed time. When the run ends, the band keeps the summary until you press **Hide** or start another run.

Install (needs a recent Claude Code with mod support; the main plugin works without it):

```text
/plugin install ai-squad-live@ai-squad
```

It only reads events; it changes nothing and sends nothing. MIT license.
