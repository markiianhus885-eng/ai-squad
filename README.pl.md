<div align="center">

<img src="assets/banner.svg" alt="AI-Squad" width="100%"/>

**Zespół czterech agentów AI: planuje, szuka faktów, sprawdza, wykonuje — i sprawdza jeszcze raz.**

`Plugin do Claude Code` · `MIT` · [🇬🇧 English](README.md) · 🇵🇱 Polski · [🇺🇦 Українська](README.uk.md)

</div>

---

## Po co

Pojedyncze AI odpowiada szybko, ale czasem z pewnością siebie zmyśla. **AI-Squad** wstawia między badanie a Ciebie **Krytyka**, i drugi raz między gotowy dokument a Ciebie.

| Agent | Zadanie | Czy może coś zmieniać? |
|---|---|---|
| **◈ Planista** | Dzieli zadanie na 3–8 małych, sprawdzalnych kroków | Nie |
| **◉ Badacz** | Szuka w sieci, zwraca fakty ze źródłami i poziomem pewności | Nie (tylko odczyt) |
| **◬ Krytyk** | Otwiera źródła, łapie halucynacje, fałszywe promocje, nieaktualne dane i błędy → `PASS`/`FAIL` | **Nie** (tylko odczyt) |
| **▣ Wykonawca** | Robi PDF/XLSX, pisze *szkice* maili, proponuje wydarzenia w kalendarzu | Dopiero po **Twoim** potwierdzeniu |

## Instalacja

```text
/plugin marketplace add markiianhus885-eng/ai-squad
/plugin install ai-squad@ai-squad
```

## Użycie

```text
/ai-squad:squad Porównaj 3 najtańsze CRM dla 5 osób i przygotuj PDF oraz arkusz
/ai-squad:squad --fast Jakie są 3 najwyższe szczyty Alp?
/ai-squad:lang  pl          # pl | en | uk | auto
```

```text
 ◈ AI·SQUAD ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ v0.3
 ▸ Porównaj 3 najtańsze CRM dla 5 osób i przygotuj PDF oraz…

 ✔ PLAN  ·  ✔ BADANIE  ·  ◉ WERYFIKACJA  ·  ○ WYKONANIE  ·  ○ KONTROLA
 ━━━━━━━━━━━━━━━━━━━━━━━━────────────────────────────────────  40%

 ╭─ ◬ KRYTYK · BADANIE
 │  PASS  ▰▰▰▰▰▰▰▰▰▱  92%  ·  11/12 potwierdzone
 │  ✗ drop  FAKE-PROMO  "Best price guaranteed" — reklama afiliacyjna, nie fakt
 ╰─

 ━━ ✔ GOTOWE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 11/12 zweryfikowane  ·  1 pętla poprawek  ·  kontrole 2/2 PASS  ·  2 pliki
```

**`--fast`** (lub `-f`) to tryb szybki do prostych pytań: najwyżej 6 faktów, krytyk sprawdza tylko to, czego potrzebuje odpowiedź, 1 pętla poprawek, planista na Haiku. W naszym teście pytanie o fakty zajęło ok. 2 minuty zamiast 8–10 minut pełnego przebiegu. Każda odpowiedź z faktami nadal jest wyszukana i sprawdzona, nic nie pochodzi z pamięci modelu.

Gotowe pliki trafiają do `./ai-squad-output/<data>-<zadanie>/`. `auto` (domyślnie) — język taki, w jakim piszesz zadanie.

## Bezpieczeństwo

- **Twarda blokada, nie tylko prośba w poleceniu.** Wbudowany hook `PreToolUse` nie pozwala żadnemu agentowi zespołu wysłać, odpowiedzieć, przekazać, usunąć, opublikować, zarezerwować ani dodać wydarzenia. Szkice są dozwolone. Twoja zwykła praca w Claude Code poza zespołem nie jest ograniczana.
- Krytyk **w ogóle nie ma narzędzi do zapisu ani wysyłania**. Tylko czyta i ocenia.
- Nieodwracalne akcje wykonuje wyłącznie orkiestrator, **po Twoim potwierdzeniu każdej z nich** (z odbiorcą, tematem, datą i strefą czasową).
- Maksymalnie **2 pętle poprawek** na kontrolę. Wszystko, czego nie dało się zweryfikować, jest uczciwie wypisane w raporcie.

## Licencja

MIT
