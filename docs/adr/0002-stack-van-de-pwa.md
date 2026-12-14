# ADR-0002: Stack van de PWA

- **Status:** Voorgesteld
- **Datum:** 14-12-2026
- **Bronnen:** B-053, B-054, B-047, FR-001, FR-002, FR-004 (SRS)

## Context

R0 wordt nu gebouwd als PWA in deze repo. Het is de basis voor de echte app, dus de stack moet ook later met een back-end werken. Er is in R0 geen back-end: de app bestaat uit statische bestanden (zie ADR-0003).

Wat de stack moet kunnen:

- Eén app met een rolkeuze. De rol Gemeente toont een desktopweergave, de andere rollen zijn mobiel.
- Installeerbaar en offline te openen (PWA).
- Een QR-code tonen, en met de camera een QR-code scannen, ook op een iPhone. Safari heeft geen ingebouwde QR-lezer voor websites, dus er is een bibliotheek nodig die de code uit het camerabeeld leest.
- De componenten van het design system gebruiken. Die zijn in React geschreven (`window.Charitas`).
- De scenario's in SRS 4.1 worden later front-end tests.

## Opties

1. **Vite + React + TypeScript**: de componenten van het design system passen er direct in. Vite bouwt naar statische bestanden voor GitHub Pages, en de PWA-plugin van Vite maakt de service worker en het manifest. TypeScript vangt fouten in het gegevensmodel vroeg af. Er is een build-stap nodig.
2. **Next.js als statische export**: ook React, maar gemaakt voor rendering op een server. Zonder server blijft daar weinig van over, en de statische export op GitHub Pages heeft beperkingen.
3. **Svelte of losse webcomponenten**: kleiner en lichter, maar het design system moet dan opnieuw gebouwd worden.
4. **Geen framework, gewoon HTML en JavaScript**: geen build-stap, maar vier rollen met veel gedeelde gegevens worden zo snel lastig te onderhouden.

## Besluit

Voorstel: Vite + React + TypeScript (optie 1), met de PWA-plugin van Vite. De componenten van het design system gaan als React-componenten mee in de repo.

## Gevolgen

- Het design system komt als code in de repo. Daarna is de repo de bron voor tokens en componenten, en werken we het design system in Claude Design bij voor een nieuwe ontwerpronde (zie de route in `CLAUDE.md`).
- De bibliotheken om QR-codes te maken en te scannen kiezen we bij het bouwen. Eis: ze werken op iPhone en Android, zonder externe dienst.
- Tests vanuit de scenario's kunnen met de gangbare tools voor Vite en React. Welke precies, beslissen we bij de eerste test.
- Er is een build-stap; GitHub Actions bouwt en publiceert de app (ADR-0003).
