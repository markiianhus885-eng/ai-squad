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
/ai-squad:lang  pl          # pl | en | uk
```

## Bezpieczeństwo

- Krytyk **nie ma narzędzi do zapisu ani wysyłania**. Tylko czyta i ocenia.
- Wykonawca tworzy wyłącznie **szkice i propozycje**. Mail wychodzi, a wydarzenie powstaje **dopiero po Twoim wyraźnym potwierdzeniu**.
- Maksymalnie **2 pętle poprawek** na kontrolę. Jeśli czegoś nie da się zweryfikować, raport mówi o tym wprost.

## Licencja

MIT
