---
name: besluit-vastleggen
description: Een besluit over Charitas vastleggen in het besluitenlog (5.4) van de SRS en de eisen bijwerken. Gebruik dit zodra de gebruiker iets beslist, een open vraag beantwoordt of een aanname goedkeurt.
---

# Besluit vastleggen

De SRS staat in Claude Docs: https://claude.ai/artifact/BifEuqXRskKuSPS2HZ8QjT. Lees eerst de index van de docs-tools als die nog niet in de sessie staat.

## Stappen

1. **Bestaat het al?** Zoek in 5.4 Besluitenlog en 5.3 Open vragen. Vervangt het nieuwe besluit een oud, zet het oude dan op "Vervangen" met als gevolg "Vervangen door B-xxx".
2. **Nieuwe rij in 5.4**, onderaan de tabel, met zes cellen:
   - ID: het volgende nummer (B-001, B-002, ...)
   - Datum: dd-mm-jjjj
   - Besluit: wat er besloten is, in gewone zinnen
   - Door: een vermelding (mention) van wie besliste; neem die over van een bestaande rij
   - Status (keuzelijst): Besloten, Uitgesteld, Voorleggen aan gemeente of Vervangen
   - Gevolg in SRS: welke delen en eisen veranderen (bijv. "FR-022; prototype ondernemer")
3. **Status kiezen.** "Voorleggen aan gemeente" is alleen voor vragen die de gemeente moet beantwoorden. Een keuze die bij de gebruiker ligt, leg je eerst in de chat voor en log je pas als Besloten na het ja. "Uitgesteld" komt pas terug als de release eraan komt.
4. **Eisen bijwerken**: pas de teksten aan die het besluit raakt (eisen, use cases, begrippen, datamodel). Zoek op trefwoorden, zodat je geen plek mist.
5. **Open vraag afvinken** in 5.3 als die hiermee beantwoord is.
6. **Versieregel** toevoegen in de versietabel: volgend versienummer (0.17, 0.18, ...), datum, lege cel, korte omschrijving met de B-nummers.
7. **Technisch besluit met blijvend effect?** Maak ook een ADR (skill `adr-schrijven`) en noem die in de kolom Gevolg.
8. **Raakt het een prototype?** Noem in Gevolg dat het prototype volgt in de volgende prototype-ronde, of pas het meteen aan als de gebruiker dat vraagt.

## Schrijfstijl

Nederlands, korte zinnen, actief. Eén besluit per rij. Geen synoniemen voor vaste begrippen uit de begrippenlijst.
