# Charitas

Charitas brengt overgebleven eten van winkels naar dak- en thuislozen en mensen in armoede. Ontvangers betalen met een tegoed dat alleen aan eten besteed kan worden; donateurs vullen dat aan, ondernemers krijgen een vergoeding en de gemeente kijkt mee. Vier rollen: ontvanger, ondernemer, donateur, gemeente.

## Bronnen van waarheid

| Wat | Waar |
|---|---|
| Eisen, besluiten (5.4), open vragen (5.3), scenario's (4.1) | SRS in Claude Docs: https://claude.ai/artifact/BifEuqXRskKuSPS2HZ8QjT |
| Design system (tokens, componenten, `window.Charitas`) | https://claude.ai/artifact/4E8gRahsLCtR5qaGrfCaUX |
| Prototype ontvanger | https://claude.ai/artifact/99Q5fegikXNKWw4BrqrCfM |
| Prototype ondernemer | https://claude.ai/artifact/AUfXGjrAQPdfb6PYD1scrB |
| Prototype donateur | https://claude.ai/artifact/4YSVkY1G7eTnYDhfaghGMJ |
| Prototype gemeente (desktop) | https://claude.ai/artifact/LicyukstfLbWYqc2mu6jk9 |
| Technische keuzes | `docs/adr/` in deze repo |

De SRS is de enige bron voor wat de app moet doen en waarom. Kopieer de inhoud niet naar de repo (geen besluitenlog, begrippenlijst of datamodel als los bestand): verwijs ernaar.

## Fases

1. SRS (klaar, wordt bijgewerkt bij elk besluit)
2. ADR's: technische keuzes, nu aan de beurt
3. Design system in Claude Design (klaar)
4. Klikbare prototypes in Claude Design (alle rollen staan; rondes met opmerkingen lopen)
5. Bouwen van de PWA: pas als de gebruiker zegt dat de bouwfase begint

Schrijf geen app-code zolang de bouwfase niet is begonnen.

## Werkregels

- **Geen aannames.** Wat niet in de SRS staat, leg je voor in de chat. Moet je toch iets aannemen om verder te kunnen, zeg dan expliciet wat.
- **Eerst de SRS lezen** (5.4 Besluitenlog en 5.3 Open vragen) voordat je een vraag stelt; een vraag die daar al beantwoord is, stel je niet opnieuw.
- **Elk besluit in de SRS**: nieuw B-nummer in 5.4, eisen bijwerken, versieregel erbij. Werkwijze: skill `besluit-vastleggen`.
- **Technische keuze met blijvend effect** (stack, opslag, hosting, beveiliging, koppelingen) wordt een ADR: skill `adr-schrijven`.
- **Taal**: de chat en de documenten zijn Nederlands; teksten in de app zijn eenvoudig Nederlands (B1). De naam die anderen van een ontvanger of donateur zien heet "gebruikersnaam".
- **Ontwerpregels** (kleuren, knopteksten, iconen) staan in de README van het design system; volg die.
- **Scenario's in SRS 4.1** zijn de basis voor de front-end tests van de PWA. In de ontwerpfase testen we ze niet (B-046).

## Route van een wijziging

| Soort wijziging | Route |
|---|---|
| Nieuwe flow of grote UX-wijziging | Besluit in de SRS, dan het prototype aanpassen (skill `prototype-ronde`), opmerkingen verwerken, daarna pas bouwen |
| Gewijzigde eis zonder ontwerpvraag | Besluit in de SRS, dan bouwen met een test vanuit het scenario |
| Bug, tekst, kleine verbetering | Direct in de code; de SRS alleen bijwerken als het gedrag verandert |
| Look en feel | Eerst het design system, daarna tokens en componenten in de repo |

Zodra de PWA bestaat, is die de waarheid voor het gedrag; een prototype werk je alleen nog bij voor een nieuwe ontwerpronde.
