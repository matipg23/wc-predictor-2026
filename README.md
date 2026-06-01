# FIFA World Cup 2026 Predictor

An interactive, offline-capable World Cup 2026 predictor styled after the official FIFA 26 brand kit — lime `#B7D656` / near-black `#151519`, heavy uppercase display type, pill cards, asymmetric flag frames.

Fill in group-stage scores and the standings, the best-third-place ranking, and the full knockout bracket all update live — following the official tie-break and Round-of-32 seeding rules.

**Design inspiration:** [FIFA World Cup 2026 Bracket – Figma Community](https://www.figma.com/community/file/1578857029327296149)

---

## Live demo

Static site — no build step, no server required.

- **Double-click `index.html`** to open via `file://`, or
- Serve locally: `python -m http.server` from this folder → [http://localhost:8000](http://localhost:8000)

Everything (flags, fonts) is bundled locally so it works fully offline.

---

## Features

- **Group stage** — 12 group cards with live standings (P, W, D, L, GF, GA, GD, Pts), correct matchday fixture pairings, and qualification dot indicators.
- **Best third-placed ranking** — all 12 third-place teams ranked side-by-side; top 8 qualify. Shows FIFA ranking badge for tiebreaker transparency.
- **Knockout bracket** — mirrored two-sided layout (8 matches per side) that fits on any screen without scrolling. Once groups are complete the bracket auto-seeds per the official 495-combination lookup table. Enter knockout scores; draws reveal a penalty-shootout winner picker. Resolves all the way to the champion.
- **Group position labels** — every resolved R32 slot shows a small badge (`1A`, `2B`, `3C`) so you always know which group position each team occupies in the bracket.
- **Language selector** — English / Português.
- **Auto-save** — all predictions persist in `localStorage`.

---

## Sources

### Groups & fixture schedule

Team assignments and matchday fixture pairings (MD1/MD2/MD3 order within each group) are sourced from the **official FIFA World Cup 2026 group draw** and the **openfootball world-cup fixture data**:

- FIFA official draw results: [FIFA.com – WC2026 Groups](https://www.fifa.com/fifaplus/en/tournaments/mens/worldcup/canadamexicousa2026/articles/fifa-world-cup-2026-groups)
- Fixture schedule reference: [openfootball/world-cup](https://github.com/openfootball/world-cup) (open-data, public domain)

Teams within each group in `data.js` are ordered so that the universal fixture template `MD1=[0v1, 2v3], MD2=[0v2, 3v1], MD3=[3v0, 1v2]` produces the correct real-world pairings for all 12 groups.

### FIFA Men's World Ranking

`fifaRank` values are from the **FIFA/Coca-Cola Men's World Ranking snapshot dated January 19, 2026** — the last published edition before the tournament began.

Source: [FIFA World Ranking – Jan 19 2026](https://inside.fifa.com/fifa-world-ranking/men?dateId=FRS_Male_Football_20260119)

Top 10 at that date:

| # | Nation | # | Nation |
|---|--------|---|--------|
| 1 | France | 6 | Brazil |
| 2 | Spain | 7 | Netherlands |
| 3 | Argentina | 8 | Morocco |
| 4 | England | 9 | Belgium |
| 5 | Portugal | 10 | Germany |

The ranking is used as the **final tiebreaker** in the group-stage standings and best-third-place ranking (lower rank number = better), per FIFA rulebook §12.5.

### Group-stage tiebreaker chain

Per **FIFA World Cup 2026 Regulations §12.5**, teams level on points within a group are separated by (in order):

1. Points in head-to-head matches among tied teams
2. Goal difference in head-to-head matches
3. Goals scored in head-to-head matches
4. Points in all group matches
5. Goal difference in all group matches
6. Goals scored in all group matches
7. Wins in all group matches
8. Disciplinary points (yellow/red cards)
9. **FIFA/Coca-Cola World Ranking** (lower = better)
10. Drawing of lots

The predictor implements steps 4–6 + 9 (the statistically significant criteria for a prediction tool). Full fair-play and drawing-of-lots steps are omitted since they cannot be predicted.

### Best third-placed team seeding rules

Per **FIFA World Cup 2026 Regulations §12.6**, the best 8 of the 12 third-placed teams qualify for the Round of 32. Their seeding into the 8 designated third-place slots depends on **which combination of 12 groups the 8 qualifiers come from**.

With 12 groups and 8 qualifying spots there are C(12,8) = **495 possible combinations**. Each combination maps to a fixed slot assignment defined in the official regulations annex.

The full 495-combination lookup table is pre-computed in `third_place_table.js` and sourced from:

- [Wikipedia – 2026 FIFA World Cup § Third-placed teams](https://en.wikipedia.org/wiki/2026_FIFA_World_Cup#Third-placed_teams)
- FIFA World Cup 2026 Official Regulations (Annex to §12.6)

The lookup key is the alphabetically sorted string of 8 qualifying group letters (e.g. `"ABCDEFGH"`), which maps to an object assigning each of the 8 third-place slot IDs (`1A`, `1B`, … `1L`) to the group letter whose third-placed team fills that slot.

Best-third ranking tiebreaker order (§12.6a–f):

1. Points
2. Goal difference
3. Goals scored
4. Disciplinary points
5. **FIFA/Coca-Cola World Ranking**

---

## Files

| File | Purpose |
|------|---------|
| `index.html` | Page shell |
| `styles.css` | FIFA 26 visual theme |
| `data.js` | Groups, fixtures, R32 / knockout wiring, FIFA ranks, i18n strings |
| `third_place_table.js` | Pre-computed 495-row best-third → slot lookup table |
| `app.js` | Standings, tiebreaks, bracket resolution, all rendering |
| `flags/` | 48 national flag SVGs ([flag-icons](https://github.com/lipis/flag-icons), MIT) |
| `fonts/` | Bundled FWC2026 + NotoSans fonts (offline-capable) |
| `test_predictor.js` | Node sanity tests: `node test_predictor.js` |

The lookup table is generated from `../build_third_place_js.py`, which reads the combination data from `../third_place_lookup.py`.

---

## Design credits

Visual design inspired by the **[FIFA World Cup 2026 Bracket](https://www.figma.com/community/file/1578857029327296149)** Figma Community file.

Flag SVGs: [lipis/flag-icons](https://github.com/lipis/flag-icons) (MIT License).
