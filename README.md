# Charitas

Overgebleven eten van winkels voor dak- en thuislozen en mensen in armoede, betaald met een tegoed dat alleen aan eten besteed kan worden.

Het project volgt een vaste volgorde: eerst de eisen (SRS), dan technische keuzes (ADR's), het design system en klikbare prototypes, en daarna de PWA. Deze repo bevat de eerste versie (R0): een PWA zonder back-end op GitHub Pages, met verzonnen demodata.

## De app draaien

Nodig: Node.js 24 of nieuwer.

```
npm install
npm run dev        # app op http://localhost:5173
npm test           # tests, waaronder de scenario's uit SRS 4.1
npm run build      # gebouwde app in dist/
npm run demodata   # demo-data/dataset.json opnieuw maken
```

Elke push naar `main` bouwt de app en zet hem op GitHub Pages (`.github/workflows/pages.yml`). Zet daarvoor bij Settings > Pages de bron op "GitHub Actions".

Alle gegevens staan in de browser. Een eigen dataset lees je in via "Gegevens inlezen" op het startscherm; die blijft op dat apparaat. Echte gegevens horen niet in de repo maar in `data-lokaal/` (B-055). Een dataset met echte winkels en verzonnen aanbod en personen maak je met `node scripts/maak-testdata.ts data-lokaal/winkels.json data-lokaal/dataset.json`; het formaat van de invoer staat bovenaan het script.

| Map | Wat |
|---|---|
| `src/ds/` | Design system als code: tokens, iconen en componenten |
| `src/data/` | Gegevensmodel, opslag in de browser, acties en QR-inhoud |
| `src/rollen/` | Schermen per rol en het startscherm |
| `src/teksten/` | Alle teksten van de app (UR-006) |
| `src/qr/` | QR-code tonen en scannen met de camera |
| `demo-data/` | Verzonnen demodata, gemaakt door `scripts/maak-demodata.ts` |

- Eisen en besluiten: [SRS in Claude Docs](https://claude.ai/artifact/BifEuqXRskKuSPS2HZ8QjT)
- Technische keuzes: [`docs/adr/`](docs/adr/)
- Design system en prototypes: zie de links in [`CLAUDE.md`](CLAUDE.md)
- Werkwijze met Claude: [`CLAUDE.md`](CLAUDE.md) en de skills in [`.claude/skills/`](.claude/skills/)
- Verslag van het experiment met deze werkwijze: [`docs/experiment/briefing-werkwijze.md`](docs/experiment/briefing-werkwijze.md)
