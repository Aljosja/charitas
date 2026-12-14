// Maakt een testdataset van een eigen lijst winkels, bijvoorbeeld echte winkels uit OpenStreetMap.
// De winkels zijn echt; aanbod, ontvangers, donateurs en de geschiedenis zijn verzonnen.
// Invoer en uitvoer horen in data-lokaal/ en gaan nooit in git (B-055).
//
// Draai met: node scripts/maak-testdata.ts data-lokaal/winkels.json data-lokaal/dataset.json
//
// Invoer (JSON):
// {
//   "gemeente": { "naam": "...", "wijken": ["...", "..."] },
//   "middelpunt": { "lat": 51.9, "lon": 5.6 },          // optioneel; anders het midden van de winkels in de wijk van de eerste bakker
//   "winkels": [{ "naam": "...", "type": "bakker" | "supermarkt" | "groenteboer",
//                 "adres": "Straat 1, Plaats", "wijk": "...", "lat": 51.9, "lon": 5.6 }]
// }
import { readFileSync, writeFileSync } from 'node:fs';
import type { AanbodItem, Categorie, Dataset, Donateur, Ondernemer, OndernemerType, Ontvanger, Reservering, Transactie } from '../src/data/types.ts';

interface Winkel {
  naam: string;
  type: OndernemerType;
  adres: string;
  wijk: string;
  lat: number;
  lon: number;
}
interface Invoer {
  gemeente: { naam: string; wijken: string[] };
  middelpunt?: { lat: number; lon: number };
  winkels: Winkel[];
}

const [invoerPad, uitvoerPad] = process.argv.slice(2);
if (!invoerPad || !uitvoerPad) {
  console.error('Gebruik: node scripts/maak-testdata.ts <invoer.json> <uitvoer.json>');
  process.exit(1);
}
const invoer = JSON.parse(readFileSync(invoerPad, 'utf8')) as Invoer;
const { gemeente } = invoer;
const winkels = invoer.winkels;
for (const w of winkels) {
  if (!['bakker', 'supermarkt', 'groenteboer'].includes(w.type)) throw new Error(`Onbekend type "${w.type}" bij ${w.naam}`);
  if (!gemeente.wijken.includes(w.wijk)) throw new Error(`Wijk "${w.wijk}" van ${w.naam} staat niet bij de gemeente`);
}
if (!winkels.some((w) => w.type === 'bakker')) throw new Error('Er is minstens één bakker nodig: daar staan de open reserveringen');

const PEILDATUM = '2026-12-14';
const HISTORIE_VANAF = '2026-06-01';
const DAG = 86400000;
const dagNaarIso = (n: number) => new Date(Date.parse(HISTORIE_VANAF + 'T00:00:00Z') + n * DAG).toISOString().slice(0, 10);
const tijd = (iso: string, uur: number, min: number) => `${iso}T${String(uur).padStart(2, '0')}:${String(min).padStart(2, '0')}:00`;

// Vaste seed, zodat dezelfde invoer altijd dezelfde dataset geeft.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r = rng(20261214);
const kies = <T,>(lijst: T[]): T => lijst[Math.floor(r() * lijst.length)];
const geheel = (van: number, tot: number) => van + Math.floor(r() * (tot - van + 1));

// Afstand in meters vanaf het middelpunt, afgerond op 50 m. Zonder middelpunt: het midden van de wijk
// van de eerste bakker. Daar woont de demo-ontvanger Zon-27, zodat de afstanden voor hem kloppen.
const eersteBakker = winkels.find((w) => w.type === 'bakker')!;
const inWijk = winkels.filter((w) => w.wijk === eersteBakker.wijk);
const midden = invoer.middelpunt ?? {
  lat: inWijk.reduce((s, w) => s + w.lat, 0) / inWijk.length,
  lon: inWijk.reduce((s, w) => s + w.lon, 0) / inWijk.length
};
function afstand(lat: number, lon: number): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const a = Math.sin(rad(lat - midden.lat) / 2) ** 2 + Math.cos(rad(midden.lat)) * Math.cos(rad(lat)) * Math.sin(rad(lon - midden.lon) / 2) ** 2;
  const m = 2 * 6371000 * Math.asin(Math.sqrt(a));
  return Math.max(100, Math.round(m / 50) * 50);
}

// De bakkers eerst, zodat de eerste bakker de ondernemer van de demo is.
const volgorde = [...winkels].sort((a, b) => Number(b.type === 'bakker') - Number(a.type === 'bakker'));
const ondernemers: Ondernemer[] = volgorde.map((w, i) => ({
  id: `w-${String(i + 1).padStart(2, '0')}`,
  naam: w.naam,
  type: w.type,
  adres: w.adres,
  wijk: w.wijk,
  afstandM: afstand(w.lat, w.lon),
  // De eerste drie doen vanaf het begin mee, de rest stapt om de twee weken in.
  sinds: dagNaarIso(Math.max(0, i - 2) * 14)
}));

// Verzonnen aanbod per type winkel.
type Sjabloon = { naam: string; categorie: Categorie; inhoud: string; kg: number; normaal: number; prijs: number; tgt?: boolean };
const SJABLONEN: Record<OndernemerType, Sjabloon[]> = {
  bakker: [
    { naam: 'Broodpakket', categorie: 'brood', inhoud: '2 broden en 4 krentenbollen', kg: 1.2, normaal: 9.8, prijs: 2.5 },
    { naam: 'Zak krentenbollen', categorie: 'brood', inhoud: '6 stuks', kg: 0.4, normaal: 3.5, prijs: 1 },
    { naam: 'Appelflappen', categorie: 'gebak', inhoud: '2 stuks', kg: 0.3, normaal: 3.6, prijs: 1 },
    { naam: 'Volkoren brood', categorie: 'brood', inhoud: '1 heel brood', kg: 0.8, normaal: 3.9, prijs: 1 },
    { naam: 'Gebakdoos', categorie: 'gebak', inhoud: '4 gebakjes', kg: 0.5, normaal: 11, prijs: 2.5 },
    { naam: 'Pakket bolletjes', categorie: 'brood', inhoud: '8 witte en bruine bollen', kg: 0.6, normaal: 4.2, prijs: 1.5 }
  ],
  supermarkt: [
    { naam: 'Maaltijdpakket', categorie: 'maaltijd', inhoud: '2 kant-en-klare maaltijden', kg: 1.4, normaal: 11.5, prijs: 4, tgt: true },
    { naam: 'Zuivelpakket', categorie: 'zuivel', inhoud: 'Melk, yoghurt en kaas', kg: 1.6, normaal: 6.2, prijs: 2, tgt: true },
    { naam: 'Broodbeleg', categorie: 'vlees', inhoud: 'Vleeswaren en smeerkaas', kg: 0.5, normaal: 4.8, prijs: 1.5, tgt: true },
    { naam: 'Groente- en fruittas', categorie: 'groente', inhoud: 'Ongeveer 3 kilo', kg: 3, normaal: 8, prijs: 3 },
    { naam: 'Brood', categorie: 'brood', inhoud: '2 bruine broden', kg: 1.6, normaal: 4.4, prijs: 1 },
    { naam: 'Fruitschaal', categorie: 'fruit', inhoud: 'Appels, peren en mandarijnen', kg: 1, normaal: 4.5, prijs: 1.5 },
    { naam: 'Grote boodschappentas', categorie: 'boodschappen', inhoud: 'Brood, zuivel, vleeswaren en groente', kg: 5.5, normaal: 22, prijs: 8 }
  ],
  groenteboer: [
    { naam: 'Soeppakket', categorie: 'groente', inhoud: 'Soepgroente en bouillon voor 4 personen', kg: 2.2, normaal: 6, prijs: 2 },
    { naam: 'Fruitschaal', categorie: 'fruit', inhoud: 'Appels, peren en mandarijnen', kg: 1, normaal: 4.5, prijs: 1.5 },
    { naam: 'Groentetas', categorie: 'groente', inhoud: 'Ongeveer 3 kilo', kg: 3, normaal: 7.5, prijs: 2.5 }
  ]
};
const TIJDEN: Record<OndernemerType, [string, string][]> = {
  bakker: [['17:00', '17:30'], ['17:30', '18:00']],
  supermarkt: [['19:00', '20:00'], ['19:30', '20:30'], ['20:00', '20:30']],
  groenteboer: [['17:00', '17:30']]
};
const datumPlus = (dagen: number) => new Date(Date.parse(PEILDATUM + 'T00:00:00Z') + dagen * DAG).toISOString().slice(0, 10);

const aanbod: AanbodItem[] = [];
for (const o of ondernemers) {
  const [van, tot] = kies(TIJDEN[o.type]);
  const pot = [...SJABLONEN[o.type]];
  const aantal = Math.min(pot.length, o.type === 'supermarkt' ? geheel(3, 4) : 3);
  for (let k = 0; k < aantal; k++) {
    const s = pot.splice(Math.floor(r() * pot.length), 1)[0];
    aanbod.push({
      id: `a-${o.id.slice(2)}-${k + 1}`,
      ondernemerId: o.id,
      naam: s.naam,
      categorie: s.categorie,
      inhoud: s.inhoud,
      aantal: geheel(1, 4),
      gewichtKg: s.kg,
      normaal: s.normaal,
      prijs: s.prijs,
      datumsoort: s.tgt ? 'TGT' : 'THT',
      datum: s.tgt ? datumPlus(geheel(1, 3)) : PEILDATUM,
      van,
      tot
    });
  }
}
// Demo voor scenario S-06: bij de laatste winkel is één product net op als je het reserveert.
const laatste = aanbod.filter((a) => a.ondernemerId === ondernemers[ondernemers.length - 1].id);
Object.assign(laatste[laatste.length - 1], { aantal: 1, demoWordtOp: true });

// Vaste demopersonen, verspreid over de wijken van de eerste winkels.
const wijkVan = (i: number) => ondernemers[i % ondernemers.length].wijk;
const personen: Ontvanger[] = [
  { id: 'o-zon27', gebruikersnaam: 'Zon-27', wijk: wijkVan(0) },
  { id: 'o-berk14', gebruikersnaam: 'Berk-14', wijk: wijkVan(1) },
  { id: 'o-maan03', gebruikersnaam: 'Maan-03', wijk: wijkVan(2) }
];
const donateurs: Donateur[] = [
  { id: 'd-linde31', gebruikersnaam: 'Linde-31', standaardbedrag: 5 },
  { id: 'd-vos19', gebruikersnaam: 'Vos-19', standaardbedrag: 2 },
  { id: 'd-eik05', gebruikersnaam: 'Eik-05', standaardbedrag: 10 }
];

const WOORDEN = ['Wolk', 'Ster', 'Beek', 'Duin', 'Heide', 'Mos', 'Riet', 'Wilg', 'Lijster', 'Mees', 'Uil', 'Den', 'Klaver', 'Hazel', 'Vink', 'Kei', 'Zee', 'Wind', 'Regen', 'Dauw', 'Bloem', 'Varen', 'Spar', 'Iep', 'Tuin', 'Veer', 'Rots', 'Golf', 'Pad', 'Roos'];
const bezet = new Set<string>([...personen, ...donateurs].map((p) => p.gebruikersnaam));
function nieuweNaam(): string {
  for (;;) {
    const naam = `${kies(WOORDEN)}-${String(Math.floor(r() * 100)).padStart(2, '0')}`;
    if (!bezet.has(naam)) {
      bezet.add(naam);
      return naam;
    }
  }
}

const transacties: Transactie[] = [];
let volgnummer = 0;
const tx = (v: Omit<Transactie, 'id'>) => transacties.push({ id: `tx-${String(++volgnummer).padStart(5, '0')}`, ...v });

// Andere ontvangers: in een wijk met winkels wonen meer mensen (een aanname voor de test).
const dagen = Math.round((Date.parse(PEILDATUM) - Date.parse(HISTORIE_VANAF)) / DAG) - 1;
const pot = gemeente.wijken.flatMap((w) => Array(3 + 3 * ondernemers.filter((o) => o.wijk === w).length).fill(w) as string[]);
const anderen: (Ontvanger & { vanaf: number })[] = [];
for (let i = 0; i < 60; i++) anderen.push({ id: `o-${String(i + 1).padStart(3, '0')}`, gebruikersnaam: nieuweNaam(), wijk: kies(pot), vanaf: Math.floor(Math.pow(r(), 1.4) * (dagen - 20)) });
const andereDonateurs: Donateur[] = [];
for (let i = 0; i < 25; i++) andereDonateurs.push({ id: `d-${String(i + 1).padStart(3, '0')}`, gebruikersnaam: nieuweNaam(), standaardbedrag: kies([2, 5, 5, 10]) });

const prijzen: Record<string, { prijs: number; kg: number }[]> = {};
for (const a of aanbod) (prijzen[a.ondernemerId] ??= []).push({ prijs: a.prijs, kg: a.gewichtKg });

for (let d = 0; d <= dagen; d++) {
  const iso = dagNaarIso(d);
  const zondag = new Date(iso + 'T00:00:00Z').getUTCDay() === 0;
  const open = ondernemers.filter((w) => w.sinds <= iso);
  for (const o of anderen) {
    if (o.vanaf > d) continue;
    if (!zondag && r() < 0.16) {
      const inWijk = open.filter((w) => w.wijk === o.wijk);
      const w = inWijk.length && r() < 0.7 ? kies(inWijk) : kies(open);
      let bedrag = 0;
      let kg = 0;
      const n = r() < 0.35 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const p = kies(prijzen[w.id]);
        bedrag += p.prijs;
        kg += p.kg;
      }
      tx({ soort: 'aankoop', bedrag: Math.round(bedrag * 100) / 100, van: o.id, naar: w.id, tijdstip: tijd(iso, 17 + Math.floor(r() * 3), Math.floor(r() * 60)), kg: Math.round(kg * 10) / 10 });
    }
    if (r() < 0.07) tx({ soort: 'donatie', bedrag: kies([2, 5, 5, 10]), van: kies(andereDonateurs).id, naar: o.id, tijdstip: tijd(iso, 9 + Math.floor(r() * 9), Math.floor(r() * 60)) });
  }
}

// Startegoed zodat niemand onder nul komt, en saldo voor de andere donateurs.
for (const o of anderen) {
  let saldo = 0;
  let laagste = 0;
  for (const t of transacties.filter((t) => t.van === o.id || t.naar === o.id).sort((a, b) => a.tijdstip.localeCompare(b.tijdstip))) {
    saldo += t.naar === o.id ? t.bedrag : -t.bedrag;
    laagste = Math.min(laagste, saldo);
  }
  const start = Math.ceil(-laagste) + Math.floor(r() * 8);
  if (start > 0) tx({ soort: 'toekenning', bedrag: start, van: null, naar: o.id, tijdstip: tijd(dagNaarIso(o.vanaf), 9, 0) });
}
for (const d of andereDonateurs) {
  const gegeven = transacties.filter((t) => t.van === d.id).reduce((s, t) => s + t.bedrag, 0);
  if (gegeven > 0) tx({ soort: 'opwaardering', bedrag: Math.ceil(gegeven / 10) * 10, van: null, naar: d.id, tijdstip: tijd(HISTORIE_VANAF, 8, 0) });
}

// Vaste geschiedenis van de demopersonen, met dezelfde bedragen als de demo (tegoed Zon-27: € 6,50).
const supers = ondernemers.filter((o) => o.type !== 'bakker');
const winkelA = (supers[0] ?? ondernemers[0]).id;
const winkelB = (supers[1] ?? supers[0] ?? ondernemers[0]).id;
const lindeGiften = ['2026-08-14', '2026-09-03', '2026-09-22', '2026-10-09', '2026-10-27', '2026-11-12'];
tx({ soort: 'opwaardering', bedrag: 30, van: null, naar: 'd-linde31', tijdstip: tijd('2026-08-01', 20, 10) });
lindeGiften.forEach((dag, i) => tx({ soort: 'donatie', bedrag: 5, van: 'd-linde31', naar: anderen[(i * 7) % anderen.length].id, tijdstip: tijd(dag, 12, 30) }));
tx({ soort: 'opwaardering', bedrag: 37, van: null, naar: 'd-linde31', tijdstip: tijd('2026-12-01', 20, 10) });
tx({ soort: 'opwaardering', bedrag: 12, van: null, naar: 'd-vos19', tijdstip: tijd('2026-12-10', 12, 0) });
tx({ soort: 'opwaardering', bedrag: 50, van: null, naar: 'd-eik05', tijdstip: tijd('2026-11-20', 19, 30) });
tx({ soort: 'donatie', bedrag: 10, van: 'd-eik05', naar: anderen[3].id, tijdstip: tijd('2026-11-21', 12, 5) });
tx({ soort: 'donatie', bedrag: 10, van: 'd-eik05', naar: anderen[7].id, tijdstip: tijd('2026-12-05', 16, 40) });

tx({ soort: 'toekenning', bedrag: 2.5, van: null, naar: 'o-zon27', tijdstip: tijd('2026-11-30', 10, 0) });
tx({ soort: 'donatie', bedrag: 5, van: 'd-linde31', naar: 'o-zon27', tijdstip: tijd('2026-12-07', 13, 20) });
tx({ soort: 'aankoop', bedrag: 3, van: 'o-zon27', naar: winkelA, tijdstip: tijd('2026-12-13', 18, 45), kg: 3 });
tx({ soort: 'donatie', bedrag: 2, van: 'd-vos19', naar: 'o-zon27', tijdstip: tijd('2026-12-14', 11, 15) });

tx({ soort: 'toekenning', bedrag: 10, van: null, naar: 'o-berk14', tijdstip: tijd('2026-11-02', 10, 0) });
tx({ soort: 'aankoop', bedrag: 3, van: 'o-berk14', naar: winkelB, tijdstip: tijd('2026-12-08', 19, 30), kg: 2.1 });
tx({ soort: 'donatie', bedrag: 5, van: 'd-linde31', naar: 'o-berk14', tijdstip: tijd('2026-12-13', 15, 0) });

tx({ soort: 'toekenning', bedrag: 5, van: null, naar: 'o-maan03', tijdstip: tijd('2026-11-16', 10, 0) });
tx({ soort: 'aankoop', bedrag: 4.5, van: 'o-maan03', naar: winkelA, tijdstip: tijd('2026-12-02', 18, 50), kg: 4.6 });
tx({ soort: 'donatie', bedrag: 2, van: 'd-linde31', naar: 'o-maan03', tijdstip: tijd('2026-12-04', 17, 10) });

// Open reserveringen bij de eerste bakker, voor vandaag. Het bedrag staat vast op het tegoed.
const bakker = ondernemers[0];
const bijBakker = aanbod.filter((a) => a.ondernemerId === bakker.id);
function reservering(id: string, ontvangerId: string, items: AanbodItem[], uur: number): Reservering {
  const producten = items.map((a) => ({ aanbodId: a.id, naam: a.naam, categorie: a.categorie, inhoud: a.inhoud, prijs: a.prijs, gewichtKg: a.gewichtKg }));
  return { id, ondernemerId: bakker.id, ontvangerId, producten, bedrag: producten.reduce((s, p) => s + p.prijs, 0), status: 'open', tijdstip: tijd(PEILDATUM, uur, 5) };
}
const reserveringen = [
  reservering('r-berk14', 'o-berk14', bijBakker.slice(0, 2), 11),
  reservering('r-maan03', 'o-maan03', bijBakker.slice(0, 1), 12),
  reservering('r-wolk', anderen[0].id, bijBakker.slice(2, 3), 13)
];

transacties.sort((a, b) => a.tijdstip.localeCompare(b.tijdstip));

const dataset: Dataset = {
  formaat: 'charitas-dataset',
  versie: 1,
  peildatum: PEILDATUM,
  verschuiven: true,
  gemeente,
  ontvangers: [...personen, ...anderen.map(({ vanaf: _vanaf, ...o }) => o)],
  ondernemers,
  donateurs: [...donateurs, ...andereDonateurs],
  aanbod,
  reserveringen,
  transacties,
  personen: { ontvangers: personen.map((p) => p.id), ondernemers: ondernemers.map((o) => o.id), donateurs: donateurs.map((d) => d.id) }
};

writeFileSync(uitvoerPad, JSON.stringify(dataset) + '\n');
console.log(`${uitvoerPad}: ${ondernemers.length} winkels, ${aanbod.length} producten, ${dataset.ontvangers.length} ontvangers, ${transacties.length} transacties`);
