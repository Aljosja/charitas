---
name: adr-schrijven
description: Een Architecture Decision Record (ADR) voor Charitas schrijven in docs/adr/. Gebruik dit bij een technische keuze met blijvend effect, zoals stack, opslag, hosting, beveiliging of een koppeling, of als een besluit in de SRS technische gevolgen heeft.
---

# ADR schrijven

## Wanneer wel, wanneer niet

- **ADR**: hoe we iets technisch oplossen en waarom, met gevolgen die lang blijven. Voorbeelden: framework, opslag, hosting, betalen via QR of NFC, authenticatie.
- **Geen ADR, maar de SRS**: wat de app moet doen en voor wie (eisen, productkeuzes). Die gaan in het besluitenlog (skill `besluit-vastleggen`).
- Vaak horen ze bij elkaar: het productbesluit staat in de SRS (B-xxx) en de ADR verwijst ernaar. Zet dan in de SRS bij Gevolg het ADR-nummer.

## Stappen

1. Kies het volgende nummer in `docs/adr/` (vier cijfers: 0001, 0002, ...).
2. Kopieer `docs/adr/0000-template.md` naar `docs/adr/NNNN-korte-titel.md` (kleine letters, koppeltekens).
3. Vul elk kopje in. Noem bij Bronnen de B-nummers en eisen uit de SRS.
4. Status: "Voorgesteld" zolang de gebruiker niet heeft beslist; "Aanvaard" na het ja. Een ADR die niet meer geldt, wordt "Vervangen door ADR-NNNN"; schrijf er nooit overheen.
5. Leg een aanvaarde keuze ook vast in de SRS als die gevolgen heeft voor eisen.

Schrijf in het Nederlands, kort en concreet. Noem ook de opties die je niet koos en waarom niet.
