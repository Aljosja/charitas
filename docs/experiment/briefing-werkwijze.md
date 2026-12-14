# Briefing: Charitas als experiment met een AI-werkwijze

*Stand 14-12-2026. Geschreven door Claude (Claude Code) aan het eind van een lange sessie, voor een andere chat waarin we de werkwijze vertalen naar werk aan bestaande software in een team. Het deel "Vervolg: de bouw van R0" kwam later op dezelfde dag erbij; de delen daarvoor beschrijven de stand vóór het bouwen.*

## Het experiment

Charitas is een privéproject en tegelijk een proef: werkt bouwen met AI beter als je **eerst functioneel goed nadenkt** (SRS), dan **klikbare prototypes** maakt en pas daarna **bouwt**? De vraag erachter: kan dit ook zakelijk, waar het vooral gaat om functies en modules toevoegen aan bestaande software, in een team.

## Het project in het kort

Overgebleven eten van winkels gaat naar dak- en thuislozen en mensen in armoede. Ontvangers betalen met een tegoed dat alleen aan eten besteed kan worden. Donateurs vullen dat aan, ondernemers krijgen een vergoeding en de gemeente ziet geaggregeerde cijfers. Vier rollen: ontvanger, ondernemer, donateur, gemeente. Het doel is een PWA; eerst een prototype zonder back-end.

## Links

| Wat | Link |
|---|---|
| SRS (Claude Docs, ISO/IEC/IEEE 29148, nu versie 0.23, besluiten B-001 t/m B-065) | https://claude.ai/artifact/BifEuqXRskKuSPS2HZ8QjT |
| De app (R0, demo met verzonnen gegevens) | https://aljosja.github.io/charitas/ |
| Design system (Claude Design) | https://claude.ai/artifact/4E8gRahsLCtR5qaGrfCaUX |
| Prototype ontvanger (telefoon), bevroren | https://claude.ai/artifact/99Q5fegikXNKWw4BrqrCfM |
| Prototype ondernemer (telefoon), bevroren | https://claude.ai/artifact/AUfXGjrAQPdfb6PYD1scrB |
| Prototype donateur (telefoon), bevroren | https://claude.ai/artifact/4YSVkY1G7eTnYDhfaghGMJ |
| Prototype gemeente (desktop), bevroren | https://claude.ai/artifact/LicyukstfLbWYqc2mu6jk9 |
| Repo | Openbaar op GitHub, gepubliceerd via GitHub Pages. Bevat `CLAUDE.md`, skills in `.claude/skills/`, ADR's in `docs/adr/` en de code van de PWA. |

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

## Vervolg: de bouw van R0

### Wat er gebeurde

1. **In één keer gebouwd.** Na het aanvaarden van ADR-0002 (stack) en ADR-0003 (hosting en opslag) bouwde Claude de PWA met alle vier rollen, QR-codes tussen apparaten en verzonnen demodata (B-055). De app staat op GitHub Pages, zonder back-end.
2. **Installeren op de telefoon.** Android meldde "al geïnstalleerd" terwijl dat niet zo was. De oorzaak: twee andere PWA's van Klaas staan op hetzelfde domein. De oplossing: een eigen knop "Installeer als app" en een vaste `id` in het manifest.
3. **Feedback op de echte app.** Klaas gebruikte de app op zijn telefoon en gaf een lijst opmerkingen. Die gingen bijna allemaal over teksten en plaatsing, niet over de flows:
   - Zinnen die "naar AI klinken": vage uitleg die niemand nodig heeft ("Tik op een product om het te wijzigen") en belerende zinnen ("Alleen te besteden aan eten", "Alcohol en tabak kun je niet aanbieden").
   - Woorden die per scherm verschillen: gever en donateur, aanbod en product, "online zetten". Dat werd een tabel "Woorden in de app" per rol in de SRS (B-063).
   - Knoppen buiten bereik van de duim, en een hoofdactie die als gewone knop stond. Dat werd een actiebalk: de hoofdknop staat onderin vast (B-065).
4. **Prototype loopt achter.** Na die ronde klopte het prototype niet meer met de app. Klaas vroeg zich af of de werkwijze hier faalde. Het besluit: de prototypes worden bevroren, de app is leidend, en het design system pas je alleen aan als er een ontwerpregel verandert.

### Lessen

- **De app vindt andere dingen dan het prototype.** Het prototype was goed voor de flows: wat zie je, in welke volgorde, wat gebeurt er bij een fout. Hoe het voelt (bereik van de duim, scrollen, installeren, hoe een zin leest op een echt scherm) bleek pas op de telefoon. Snel naar de app gaan was dus niet te vroeg. Het was nodig om deze feedback te krijgen.
- **Teksten verdienen een eigen review.** De zinnen die "naar AI klonken", stonden al in de prototypes, maar in de ontwerprondes lag de aandacht op de flows. Een woordenlijst per rol en een korte review van de teksten in de SRS-fase hadden dit eerder gevonden. Claude moet uitleg en belerende zinnen standaard weglaten, tenzij iemand erom vraagt.
- **Na de eerste bouw verliest het prototype snel zijn waarde.** Het bijwerken is dubbel werk. In deze ronde paste Claude het design system twee keer aan en kopieerde het naar vier prototypes, die de nieuwe onderdelen niet eens gebruiken. Bij een eenvoudige UI kost een wijziging in de code evenveel als in het prototype, en in de code zie je meteen het echte resultaat.
- **Maak het moment expliciet waarop het prototype stopt.** "De app is de waarheid" stond al in `CLAUDE.md`. Maar zonder zichtbare melding op het prototype zelf leek het alsof er iets mis ging. Nu staat er een melding op elk prototype, en de route in `CLAUDE.md` en de skill `prototype-ronde` zijn aangepast. Een nieuw prototype maak je alleen nog voor een echt nieuwe flow waar je varianten van wilt proberen.
- **Claude kan de app wel zien.** De prototypes in Claude Design kon Claude niet bekijken. De app draait lokaal in de browser van Claude Code. Daar controleert Claude zelf elk gewijzigd scherm op telefoonformaat, naast de tests en de build. De visuele review ligt dus niet meer alleen bij de mens.
- **Hosting heeft gevolgen voor de gebruiker.** Een gedeeld domein met andere PWA's gaf een verwarrende melding bij installeren. Les: installeer vroeg op een echt toestel.

### Voor de zakelijke context

- In bestaande software is het product zelf, op een testomgeving, vaak het snelste prototype. Een los prototype loont vooral voor een nieuwe flow met echte ontwerpvragen.
- Spreek per functie af wanneer het prototype stopt: zodra de eerste versie gebouwd is, is de code leidend. Zet dat zichtbaar op het prototype.
- Leg vaste woorden per rol vast vóór het ontwerpen, bijvoorbeeld in de begrippenlijst, en review teksten als apart onderdeel.
