# ADR-0001: QR-code in plaats van een tik met NFC

- **Status:** Aanvaard
- **Datum:** 14-12-2026
- **Bronnen:** B-052, FR-004, FR-023, FR-031, UC-01 (SRS)

## Context

De SRS ging uit van een tik: twee telefoons tegen elkaar houden om te betalen of te doneren. Charitas wordt een PWA, dus alles moet in de browser werken. Web NFC werkt alleen in Chrome op Android, kan alleen een NFC-pas of -sticker lezen of beschrijven, en kan geen twee telefoons met elkaar verbinden. Op een iPhone is er in de browser helemaal geen NFC.

## Opties

1. **QR-code**: de ene telefoon toont een code, de andere scant hem met de camera. Werkt op elke telefoon met een camera. Een handeling meer dan een tik.
2. **NFC-sticker of -pas voor de ontvanger**: de telefoon van de ondernemer of donateur leest de sticker. Werkt alleen op Android met Chrome, en iemand moet de stickers uitgeven.
3. **Native app met NFC**: een echte tik tussen telefoons. Vraagt een app voor Android en iOS en past niet bij een PWA.

## Besluit

Betalen en doneren gaat in de PWA met een QR-code (optie 1). NFC komt later, mogelijk in een native app.

## Gevolgen

- Iedereen met een smartphone met camera kan meedoen, ook op een iPhone.
- De prototypes en de scenario's in SRS 4.1 tonen nog de tik als hoofdroute; die passen we aan in de volgende prototype-ronde.
- Nog uit te zoeken: hoe voorkomen we dat iemand een foto van een code opnieuw gebruikt, bijvoorbeeld met een code die kort of maar één keer geldig is? Dat hoort bij een latere ADR over betalen.
