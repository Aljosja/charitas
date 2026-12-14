# ADR-0003: Hosting en opslag van R0

- **Status:** Aanvaard
- **Datum:** 14-12-2026
- **Bronnen:** B-053, B-055, B-056, FR-002, FR-003, FR-006 (SRS)

## Context

R0 moet op een telefoon en een laptop te laten zien zijn, zonder back-end en zonder kosten. De gebruiker heeft besloten (B-053):

- de app staat op GitHub Pages, in een openbare repo;
- alle gegevens staan in de browser;
- de demodata staat in de repo en is volledig verzonnen (B-055);
- de app kan een eigen dataset inlezen, zodat er op de eigen apparaten met echte gegevens gedemonstreerd kan worden (B-056).

Open voor deze ADR: hoe de app de gegevens opslaat, en hoe hij gebouwd en gepubliceerd wordt.

## Opties

Opslag in de browser:

1. **localStorage**: eenvoudig en direct te lezen. Ruimte voor een paar MB, ruim genoeg voor de demodata. Alles wordt als tekst bewaard.
2. **IndexedDB**: meer ruimte en beter voor grote hoeveelheden gegevens, maar omslachtiger in gebruik.

Publiceren:

1. **GitHub Actions**: bij elke push naar `main` bouwt een workflow de app en zet die op GitHub Pages.
2. **Handmatig**: zelf bouwen en de bestanden in een aparte branch zetten. Foutgevoeliger.

## Besluit

Wat we kiezen:

- **Hosting:** GitHub Pages, gebouwd en gepubliceerd met GitHub Actions bij elke push naar `main`.
- **Opslag:** localStorage, achter één opslaglaag in de code. De schermen praten alleen met die laag; later vervangt een back-end hem zonder dat de schermen veranderen.
- **Demodata:** JSON-bestanden in de map `demo-data/`. De knop voor de beginstand laadt die opnieuw.
- **Eigen dataset:** inlezen via een bestandskiezer in de app, in hetzelfde formaat als `demo-data/`. Lokaal staat zo'n bestand in `data-lokaal/`; die map staat in `.gitignore`.
- **Offline:** de service worker bewaart de app zelf, zodat hij ook zonder internet opent.

## Gevolgen

- Geen kosten en geen server om bij te houden. De camera werkt, want GitHub Pages gebruikt https.
- Gegevens staan per apparaat en per browser. Wie de browsergegevens wist, is terug bij de demodata. Tussen apparaten wordt niets bijgewerkt (B-054).
- Een ingelezen dataset blijft alleen op dat apparaat. Hij gaat nooit naar GitHub.
- De repo moet op GitHub komen en GitHub Pages moet aan. Dat doet de gebruiker, of Claude na een ja van de gebruiker.
- Wordt de dataset te groot voor localStorage, dan stappen we binnen de opslaglaag over op IndexedDB.
