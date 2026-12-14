// Maakt demo-data/dataset.json: een verzonnen gemeente met verzonnen winkels, ontvangers en donateurs (B-055).
// Draai met: node scripts/maak-demodata.ts
// De uitkomst is altijd gelijk (vaste seed), zodat de demo en de tests voorspelbaar zijn.
import { writeFileSync } from 'node:fs';
import type { AanbodItem, Dataset, Donateur, Ondernemer, Ontvanger, Reservering, Transactie } from '../src/data/types.ts';

const PEILDATUM = '2026-12-14';
const HISTORIE_VANAF = '2026-06-01';

const gemeente = {
  naam: 'Rivierhoven',
  wijken: ['Beekveld', 'Esdonk', 'Lindeoord', 'Molenrijk', 'Rivierhoven', 'Wilgenwaard']
};

const ondernemers: Ondernemer[] = [
  { id: 'w-plein', naam: 'Supermarkt Het Plein', type: 'supermarkt', adres: 'Marktplein 12, Rivierhoven', wijk: 'Rivierhoven', afstandM: 350, sinds: '2026-06-01' },
  { id: 'w-bakker', naam: 'Bakkerij Esdonk', type: 'bakker', adres: 'Kerkstraat 4, Esdonk', wijk: 'Esdonk', afstandM: 1200, sinds: '2026-06-01' },
  { id: 'w-buurtsuper', naam: 'Buurtsuper Wilgenwaard', type: 'supermarkt', adres: 'Wilgenlaan 3, Wilgenwaard', wijk: 'Wilgenwaard', afstandM: 3100, sinds: '2026-08-10' },
  { id: 'w-discount', naam: 'Discountsuper Wilgenwaard', type: 'supermarkt', adres: 'Industrieweg 8, Wilgenwaard', wijk: 'Wilgenwaard', afstandM: 3200, sinds: '2026-11-24' },
  { id: 'w-groente', naam: 'Groenteboer Beekveld', type: 'groenteboer', adres: 'Dijkweg 21, Beekveld', wijk: 'Beekveld', afstandM: 5400, sinds: '2026-07-06' }
];

function item(id: string, ondernemerId: string, v: Omit<AanbodItem, 'id' | 'ondernemerId' | 'datumsoort' | 'datum'> & { datumsoort?: 'THT' | 'TGT'; datum?: string }): AanbodItem {
  return { id, ondernemerId, datumsoort: 'THT', datum: PEILDATUM, ...v };
}

// Producten en prijzen zoals in de prototypes, zodat de scenario's in SRS 4.1 blijven kloppen.
const aanbod: AanbodItem[] = [
  item('a-bakker-1', 'w-bakker', { naam: 'Broodpakket', categorie: 'brood', inhoud: '2 broden en 4 krentenbollen', aantal: 2, gewichtKg: 1.2, normaal: 9.8, prijs: 2.5, van: '17:30', tot: '18:00' }),
  item('a-bakker-2', 'w-bakker', { naam: 'Zak krentenbollen', categorie: 'brood', inhoud: '6 stuks', aantal: 1, gewichtKg: 0.4, normaal: 3.5, prijs: 1, van: '17:30', tot: '18:00' }),
  item('a-bakker-3', 'w-bakker', { naam: 'Appelflappen', categorie: 'gebak', inhoud: '2 stuks', aantal: 1, gewichtKg: 0.3, normaal: 3.6, prijs: 1, van: '17:30', tot: '18:00' }),
  item('a-plein-1', 'w-plein', { naam: 'Maaltijdpakket', categorie: 'maaltijd', inhoud: '2 kant-en-klare maaltijden', aantal: 1, gewichtKg: 1.4, normaal: 11.5, prijs: 4, van: '19:00', tot: '20:00', datumsoort: 'TGT', datum: '2026-12-15' }),
  item('a-plein-2', 'w-plein', { naam: 'Zuivelpakket', categorie: 'zuivel', inhoud: 'Melk, yoghurt en kaas', aantal: 3, gewichtKg: 1.6, normaal: 6.2, prijs: 2, van: '19:00', tot: '20:00', datumsoort: 'TGT', datum: '2026-12-16' }),
  item('a-plein-3', 'w-plein', { naam: 'Broodbeleg', categorie: 'vlees', inhoud: 'Vleeswaren en smeerkaas', aantal: 2, gewichtKg: 0.5, normaal: 4.8, prijs: 1.5, van: '19:00', tot: '20:00', datumsoort: 'TGT', datum: '2026-12-16' }),
  item('a-buurtsuper-1', 'w-buurtsuper', { naam: 'Groente- en fruittas', categorie: 'groente', inhoud: 'Ongeveer 3 kilo', aantal: 3, gewichtKg: 3, normaal: 8, prijs: 3, van: '18:30', tot: '19:30' }),
  item('a-buurtsuper-2', 'w-buurtsuper', { naam: 'Brood', categorie: 'brood', inhoud: '2 bruine broden', aantal: 2, gewichtKg: 1.6, normaal: 4.4, prijs: 1, van: '18:30', tot: '19:30' }),
  item('a-discount-1', 'w-discount', { naam: 'Grote boodschappentas', categorie: 'boodschappen', inhoud: 'Brood, zuivel, vleeswaren en groente', aantal: 2, gewichtKg: 5.5, normaal: 22, prijs: 8, van: '20:00', tot: '20:30' }),
  item('a-discount-2', 'w-discount', { naam: 'Vleeswaren', categorie: 'vlees', inhoud: '3 pakjes', aantal: 4, gewichtKg: 0.6, normaal: 7.9, prijs: 2.5, van: '20:00', tot: '20:30', datumsoort: 'TGT', datum: '2026-12-17' }),
  item('a-groente-1', 'w-groente', { naam: 'Soeppakket', categorie: 'groente', inhoud: 'Soepgroente en bouillon voor 4 personen', aantal: 1, gewichtKg: 2.2, normaal: 6, prijs: 2, van: '17:00', tot: '17:30', demoWordtOp: true }),
  item('a-groente-2', 'w-groente', { naam: 'Fruitschaal', categorie: 'fruit', inhoud: 'Appels, peren en mandarijnen', aantal: 2, gewichtKg: 1, normaal: 4.5, prijs: 1.5, van: '17:00', tot: '17:30' })
];

// Vaste personen voor de demo: 3 ontvangers in verschillende situaties en 3 donateurs (B-055).
const personen: Ontvanger[] = [
  { id: 'o-zon27', gebruikersnaam: 'Zon-27', wijk: 'Rivierhoven' },
  { id: 'o-berk14', gebruikersnaam: 'Berk-14', wijk: 'Esdonk' },
  { id: 'o-maan03', gebruikersnaam: 'Maan-03', wijk: 'Beekveld' }
];
const donateurs: Donateur[] = [
  { id: 'd-linde31', gebruikersnaam: 'Linde-31', standaardbedrag: 5 },
  { id: 'd-vos19', gebruikersnaam: 'Vos-19', standaardbedrag: 2 },
  { id: 'd-eik05', gebruikersnaam: 'Eik-05', standaardbedrag: 10 }
];

// Vaste seed, zodat de demodata altijd hetzelfde is.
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

const DAG = 86400000;
const dagNaarIso = (n: number) => new Date(Date.parse(HISTORIE_VANAF + 'T00:00:00Z') + n * DAG).toISOString().slice(0, 10);
const tijd = (iso: string, uur: number, min: number) => `${iso}T${String(uur).padStart(2, '0')}:${String(min).padStart(2, '0')}:00`;

// Verzonnen gebruikersnamen voor de andere ontvangers en donateurs.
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

// Andere ontvangers: verdeeld over de wijken, met een startdatum tussen juni en eind november.
const dagen = Math.round((Date.parse(PEILDATUM) - Date.parse(HISTORIE_VANAF)) / DAG) - 1;
const gewichtWijk: Record<string, number> = { Beekveld: 10, Esdonk: 13, Lindeoord: 5, Molenrijk: 6, Rivierhoven: 14, Wilgenwaard: 12 };
const pot = gemeente.wijken.flatMap((w) => Array(gewichtWijk[w]).fill(w) as string[]);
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

// Startegoed (toekenning) zodat niemand ooit onder nul komt.
for (const o of anderen) {
  const eigen = transacties.filter((t) => t.van === o.id || t.naar === o.id).sort((a, b) => a.tijdstip.localeCompare(b.tijdstip));
  let saldo = 0;
  let laagste = 0;
  for (const t of eigen) {
    saldo += t.naar === o.id ? t.bedrag : -t.bedrag;
    laagste = Math.min(laagste, saldo);
  }
  const start = Math.ceil(-laagste) + Math.floor(r() * 8);
  if (start > 0) tx({ soort: 'toekenning', bedrag: start, van: null, naar: o.id, tijdstip: tijd(dagNaarIso(o.vanaf), 9, 0) });
}

// Andere donateurs krijgen genoeg saldo voor wat ze gaven.
for (const d of andereDonateurs) {
  const gegeven = transacties.filter((t) => t.van === d.id).reduce((s, t) => s + t.bedrag, 0);
  if (gegeven > 0) tx({ soort: 'opwaardering', bedrag: Math.ceil(gegeven / 10) * 10, van: null, naar: d.id, tijdstip: tijd(HISTORIE_VANAF, 8, 0) });
}

// Vaste geschiedenis van de demopersonen, zodat de scenario's kloppen (tegoed Zon-27: € 6,50).
// Linde-31 geeft al sinds de zomer, zodat het overzicht laat zien wat giften opleveren.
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
tx({ soort: 'aankoop', bedrag: 3, van: 'o-zon27', naar: 'w-buurtsuper', tijdstip: tijd('2026-12-13', 18, 45), kg: 3 });
tx({ soort: 'donatie', bedrag: 2, van: 'd-vos19', naar: 'o-zon27', tijdstip: tijd('2026-12-14', 11, 15) });

tx({ soort: 'toekenning', bedrag: 10, van: null, naar: 'o-berk14', tijdstip: tijd('2026-11-02', 10, 0) });
tx({ soort: 'aankoop', bedrag: 3, van: 'o-berk14', naar: 'w-plein', tijdstip: tijd('2026-12-08', 19, 30), kg: 2.1 });
tx({ soort: 'donatie', bedrag: 5, van: 'd-linde31', naar: 'o-berk14', tijdstip: tijd('2026-12-13', 15, 0) });

tx({ soort: 'toekenning', bedrag: 5, van: null, naar: 'o-maan03', tijdstip: tijd('2026-11-16', 10, 0) });
tx({ soort: 'aankoop', bedrag: 4.5, van: 'o-maan03', naar: 'w-buurtsuper', tijdstip: tijd('2026-12-02', 18, 50), kg: 4.6 });
tx({ soort: 'donatie', bedrag: 2, van: 'd-linde31', naar: 'o-maan03', tijdstip: tijd('2026-12-04', 17, 10) });

// Open reserveringen bij de bakker van vandaag.
function reservering(id: string, ontvangerId: string, ids: string[], uur: number): Reservering {
  const producten = ids.map((aid) => {
    const a = aanbod.find((x) => x.id === aid)!;
    return { aanbodId: a.id, naam: a.naam, categorie: a.categorie, inhoud: a.inhoud, prijs: a.prijs, gewichtKg: a.gewichtKg };
  });
  return { id, ondernemerId: 'w-bakker', ontvangerId, producten, bedrag: producten.reduce((s, p) => s + p.prijs, 0), status: 'open', tijdstip: tijd(PEILDATUM, uur, 5) };
}
const reserveringen = [
  reservering('r-berk14', 'o-berk14', ['a-bakker-1', 'a-bakker-2'], 11),
  reservering('r-maan03', 'o-maan03', ['a-bakker-1'], 12),
  reservering('r-wolk', anderen[0].id, ['a-bakker-3'], 13)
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
  personen: { ontvangers: personen.map((p) => p.id), ondernemers: ['w-bakker', ...ondernemers.map((w) => w.id).filter((id) => id !== 'w-bakker')], donateurs: donateurs.map((d) => d.id) }
};

writeFileSync(new URL('../demo-data/dataset.json', import.meta.url), JSON.stringify(dataset) + '\n');
console.log(`demo-data/dataset.json: ${dataset.ontvangers.length} ontvangers, ${transacties.length} transacties`);
