# Briefing: Charitas als experiment met een AI-werkwijze

*Stand 14-12-2026. Geschreven door Claude (Claude Code) aan het eind van een lange sessie, voor een andere chat waarin we de werkwijze vertalen naar werk aan bestaande software in een team.*

## Het experiment

Charitas is een privéproject en tegelijk een proef: werkt bouwen met AI beter als je **eerst functioneel goed nadenkt** (SRS), dan **klikbare prototypes** maakt en pas daarna **bouwt**? De vraag erachter: kan dit ook zakelijk, waar het vooral gaat om functies en modules toevoegen aan bestaande software, in een team.

## Het project in het kort

Overgebleven eten van winkels gaat naar dak- en thuislozen en mensen in armoede. Ontvangers betalen met een tegoed dat alleen aan eten besteed kan worden. Donateurs vullen dat aan, ondernemers krijgen een vergoeding en de gemeente ziet geaggregeerde cijfers. Vier rollen: ontvanger, ondernemer, donateur, gemeente. Het doel is een PWA; eerst een prototype zonder back-end.

## Links

| Wat | Link |
|---|---|
| SRS (Claude Docs, ISO/IEC/IEEE 29148, versie 0.18, besluiten B-001 t/m B-052) | https://claude.ai/artifact/BifEuqXRskKuSPS2HZ8QjT |
| Design system (Claude Design) | https://claude.ai/artifact/4E8gRahsLCtR5qaGrfCaUX |
| Prototype ontvanger (telefoon) | https://claude.ai/artifact/99Q5fegikXNKWw4BrqrCfM |
| Prototype ondernemer (telefoon) | https://claude.ai/artifact/AUfXGjrAQPdfb6PYD1scrB |
| Prototype donateur (telefoon) | https://claude.ai/artifact/4YSVkY1G7eTnYDhfaghGMJ |
| Prototype gemeente (desktop) | https://claude.ai/artifact/LicyukstfLbWYqc2mu6jk9 |
| Repo | Lokaal: `C:\Development\charitas` (git, nog geen remote). Bevat `CLAUDE.md`, skills in `.claude/skills/`, ADR's in `docs/adr/`. Nog geen app-code. |

## Hoe de sessie verliep

1. **Idee → meteen bouwen, en gestopt.** Na de eerste beschrijving begon Claude direct aan een PWA. Klaas stopte dat: eerst de SRS. Daaruit kwam een vaste fasevolgorde: SRS → ADR's → design system → prototypes → bouwen.
2. **SRS in Claude Docs.** Claude schreef een SRS volgens ISO 29148, met eisen per rol (Must/Should/Could en release R0/R1/R2), use cases, datamodel en open vragen. Klaas beantwoordde open vragen via opmerkingen in het document. Om te voorkomen dat dezelfde vragen terugkwamen, kwam er een **besluitenlog** (5.4): elk besluit een B-nummer, met status en gevolg voor de eisen. Regel voor Claude: eerst het log lezen, dan pas vragen stellen, en **geen aannames**: wat niet vastligt, wordt voorgelegd.
3. **Design system in Claude Design.** Tokens (kleur, typografie, ruimte), zeven componenten (knop, label, tegoedkaart, aanbodkaart, melding, tabbalk, icoon) en een set iconen, waaronder voedselcategorieën.
4. **Prototype ontvanger, meerdere rondes.** Klaas plaatste opmerkingen op het canvas; Claude verwerkte ze en legde elk besluit vast in de SRS. Voorbeelden: een reservering als lijst van producten, "gebruikersnaam" in plaats van "alias", winkelfoto met adres en routeknop, categorie-iconen, een blauw "Nieuw"-label, knopteksten op één regel (gemeten op 360 px).
5. **Uitstapje: kan Claude zelf testen?** Claude kan de eigen canvassen niet zien (de browser in de app is niet ingelogd bij claude.ai). Geprobeerd: de logica testen in Node en scenario's (Gegeven / Als / Dan) in de SRS. Een eigen lokale renderer bouwen werd gestopt vanwege de kosten. Besluit: scenario's blijven in de SRS als basis voor de **front-end tests van de PWA**, maar in de ontwerpfase testen we niet.
6. **Prototypes ondernemer, donateur en gemeente in één keer**, terwijl Klaas weg was. De gemeente werd op voorstel van Klaas een desktopweergave (een medewerker op het gemeentehuis werkt op een laptop). Claude legde zijn aannames voor; Klaas keurde ze goed (B-048 t/m B-051).
7. **Late haalbaarheidsvondst.** Pas bij het voorbereiden van de ADR's bleek dat een tik van telefoon tegen telefoon (NFC) **niet kan in een PWA**. Besluit: QR-code nu, NFC later, mogelijk in een native app (B-052, ADR-0001). De prototypes tonen nog de tik en moeten nog worden aangepast.
8. **Werkwijze naar de repo.** Wat eerst in het privégeheugen van Claude stond, staat nu in de repo: `CLAUDE.md` (bronnen van waarheid, fases, werkregels, route per soort wijziging), drie skills (`besluit-vastleggen`, `prototype-ronde`, `adr-schrijven`) en een ADR-sjabloon.

## Wat werkte

- **De SRS als enige bron van waarheid, met een besluitenlog.** Beslissingen raken niet kwijt, vragen komen niet terug, en elke wijziging is herleidbaar (B-nummer → eis → prototype).
- **Opmerkingen op het document en het canvas als reviewkanaal.** Klaas reviewt waar hij kijkt; Claude verwerkt per opmerking en sluit af.
- **"Geen aannames" als harde regel.** Claude moet aannames benoemen en voorleggen. Daardoor kwamen keuzes naar boven die anders stil in de code waren beland (privacy op het dashboard, wat "actief" betekent, wat er bij annuleren gebeurt).
- **Prototypes vinden UX-details goedkoop.** Veel punten (lijst of totaal, labels, lengte van knopteksten, een duidelijk adres) kwamen pas boven toen er iets klikbaars was, en kostten daar minuten in plaats van een bouwronde.
- **Een design system vóór de prototypes.** Vier rollen zien er consistent uit, en een wijziging (zoals het blauwe label) gaat op één plek in.

## Wat schuurde (lessen)

- **De technische haalbaarheid kwam te laat.** Het NFC-probleem had in de SRS-fase gevonden kunnen worden. De ADR-fase is overgeslagen: design system en prototypes kwamen eerder. Les: toets bij de eisen al kort wat technisch kan (een korte ADR of spike), vóór je ontwerpt.
- **Claude kan zijn eigen prototypes niet zien.** De logica is wel na te rekenen, het beeld niet. De visuele review ligt dus bij de mens. Zelf iets bouwen om dat op te lossen, is duur en hoort niet in de ontwerpfase.
- **Losse prototypes per rol delen geen gegevens.** Een betaling bij de ondernemer zie je niet bij de ontvanger. Voor het idee is dat genoeg; voor de echte samenhang heb je de app nodig.
- **Statussen moeten eenduidig zijn.** Claude zette eigen aannames op "Voorleggen aan gemeente", terwijl die status alleen voor de gemeente bedoeld was. Zet de betekenis van statussen in de werkwijze (dat staat nu in de skill).
- **Toestemmingen.** Claude vroeg steeds opnieuw toestemming om opmerkingen te lezen. Oplossing: vaste toestemmingen in de instellingen van het project, die de mens zelf instelt.
- **Lange sessie.** De context moest onderweg worden samengevat. Werkwijze en bronnen in bestanden (`CLAUDE.md`, skills, SRS) maken dat minder erg dan kennis die alleen in het gesprek staat.

## Punten om mee te nemen naar de zakelijke context

Dit zijn verschillen die bij de vertaling meetellen; het zijn vragen, geen conclusies.

- **Bestaande software in plaats van een nieuw project.** Een volledige SRS past niet bij een nieuwe functie. Denk eerder aan een SRS per functie of module ("delta"), die verwijst naar wat er al is.
- **De bestaande architectuur bepaalt veel.** Technische haalbaarheid moet dus nog eerder getoetst worden dan hier (zie de NFC-les).
- **Een bestaand design system.** Prototypes moeten de echte componenten van het product gebruiken, anders ontwerp je iets dat er anders uitziet dan wat gebouwd wordt.
- **Een team.** Wie reviewt de SRS en de prototypes, waar staan besluiten (SRS, ticket of repo), en hoe deel je `CLAUDE.md` en skills zodat iedereen, mens en AI, dezelfde werkwijze volgt?
- **Van scenario naar test.** De scenario's in de SRS zijn bedoeld als basis voor front-end tests. Bij bestaande software kunnen ze ook dienen als regressietests.
