# Charitas

Charitas brengt overgebleven eten van winkels naar dak- en thuislozen en mensen in armoede. Ontvangers betalen met een tegoed dat alleen aan eten besteed kan worden; donateurs vullen dat aan, ondernemers krijgen een vergoeding en de gemeente kijkt mee. Vier rollen: ontvanger, ondernemer, donateur, gemeente.

## Bronnen van waarheid

| Wat | Waar |
|---|---|
| Eisen, besluiten (5.4), open vragen (5.3), scenario's (4.1) | SRS in Claude Docs: https://claude.ai/artifact/BifEuqXRskKuSPS2HZ8QjT |
| De app (R0, demo) | https://aljosja.github.io/charitas/ |
| Design system (ontwerpregels, tokens, componenten) | https://claude.ai/artifact/4E8gRahsLCtR5qaGrfCaUX |
| Prototype ontvanger (bevroren) | https://claude.ai/artifact/99Q5fegikXNKWw4BrqrCfM |
| Prototype ondernemer (bevroren) | https://claude.ai/artifact/AUfXGjrAQPdfb6PYD1scrB |
| Prototype donateur (bevroren) | https://claude.ai/artifact/4YSVkY1G7eTnYDhfaghGMJ |
| Prototype gemeente, desktop (bevroren) | https://claude.ai/artifact/LicyukstfLbWYqc2mu6jk9 |
| Technische keuzes | `docs/adr/` in deze repo |

De SRS is de enige bron voor wat de app moet doen en waarom. Kopieer de inhoud niet naar de repo (geen besluitenlog, begrippenlijst of datamodel als los bestand): verwijs ernaar.

## Fases

1. SRS (klaar, wordt bijgewerkt bij elk besluit)
2. ADR's: technische keuzes; voor R0 aanvaard: ADR-0002 (stack) en ADR-0003 (hosting en opslag)
3. Design system in Claude Design (klaar)
4. Klikbare prototypes in Claude Design (bevroren op 14-12-2026: de app is leidend)
5. Bouwen van R0: een PWA zonder back-end op GitHub Pages, de basis voor de echte app (B-053). Bezig; feedback komt van de live app
6. Back-end, echte betalingen en registratie (R1): later

App-code voor R0 volgt ADR-0002 en ADR-0003. Een back-end bouw je pas na een nieuwe ADR.

## Werkregels

- **Geen aannames.** Wat niet in de SRS staat, leg je voor in de chat. Moet je toch iets aannemen om verder te kunnen, zeg dan expliciet wat.
- **Eerst de SRS lezen** (5.4 Besluitenlog en 5.3 Open vragen) voordat je een vraag stelt; een vraag die daar al beantwoord is, stel je niet opnieuw.
- **Elk besluit in de SRS**: nieuw B-nummer in 5.4, eisen bijwerken, versieregel erbij. Werkwijze: skill `besluit-vastleggen`.
- **Technische keuze met blijvend effect** (stack, opslag, hosting, beveiliging, koppelingen) wordt een ADR: skill `adr-schrijven`.
- **Geen echte gegevens in de repo** (B-055): demodata in `demo-data/` is verzonnen, ook namen van winkels, plaatsen en de gemeente. Een echte dataset staat alleen lokaal in `data-lokaal/` (genegeerd door git).
- **Taal**: de chat en de documenten zijn Nederlands; teksten in de app zijn eenvoudig Nederlands (B1). De naam die anderen van een ontvanger of donateur zien heet "gebruikersnaam".
- **Ontwerpregels** (kleuren, knopteksten, iconen) staan in de README van het design system; volg die.
- **Scenario's in SRS 4.1** zijn de basis voor de front-end tests van de PWA. In de ontwerpfase testen we ze niet (B-046).

## Route van een wijziging

| Soort wijziging | Route |
|---|---|
| Echt nieuwe flow waar je varianten van wilt proberen | Besluit of open vraag in de SRS, dan een schets in een nieuw prototype (skill `prototype-ronde`), daarna bouwen |
| Tekst, plaatsing, kleine of middelgrote UX-wijziging | Direct in de app; een besluit in de SRS als het gedrag verandert. Feedback komt van de live app |
| Gewijzigde eis zonder ontwerpvraag | Besluit in de SRS, dan bouwen met een test vanuit het scenario |
| Bug | Direct in de code |
| Nieuw onderdeel of nieuwe stijl | In `src/ds/`. Het design system pas je alleen aan als een ontwerpregel verandert (de README en de uitleg van een onderdeel) |

De app is de waarheid voor gedrag en uiterlijk. De prototypes zijn bevroren op 14-12-2026: je werkt ze niet meer bij, ook niet met een nieuwe versie van het design system.
