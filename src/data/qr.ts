// Inhoud van de QR-codes (IR-001, IR-002, B-054). De code bevat zelf de gegevens, zodat een ander apparaat hem kan verwerken.
// De tekst is compact (korte sleutels, bedragen in centen), zodat de code grof blijft en makkelijk scant.
import { CATEGORIEEN, type Categorie, type Reservering } from './types';

const MERK = 'ch';

/** Betaalcode die de ontvanger toont; de ondernemer scant hem. */
export interface Betaalcode {
  soort: 'aankoop';
  /** Transactie-ID; vast per reservering, zodat dubbel scannen niet dubbel afschrijft. */
  tx: string;
  res: string;
  van: string;
  vanNaam: string;
  naar: string;
  bedrag: number;
  producten: { id: string; naam: string; categorie: Categorie; prijs: number; kg: number }[];
}

/** Ontvangcode die de ontvanger toont; de donateur scant hem. */
export interface Ontvangcode {
  soort: 'ontvang';
  naar: string;
  naam: string;
}

export type Code = Betaalcode | Ontvangcode;

export function betaalcodeVoor(r: Reservering, ontvangerNaam: string): Betaalcode {
  return {
    soort: 'aankoop',
    tx: 'tx-' + r.id,
    res: r.id,
    van: r.ontvangerId,
    vanNaam: ontvangerNaam,
    naar: r.ondernemerId,
    bedrag: r.bedrag,
    producten: r.producten.map((p) => ({ id: p.aanbodId, naam: p.naam, categorie: p.categorie, prijs: p.prijs, kg: p.gewichtKg }))
  };
}

const c = (euro: number) => Math.round(euro * 100);

export function codeNaarTekst(code: Code): string {
  if (code.soort === 'ontvang') return JSON.stringify({ c: MERK, v: 1, s: 'o', o: code.naar, n: code.naam });
  return JSON.stringify({
    c: MERK,
    v: 1,
    s: 'a',
    r: code.res,
    o: code.van,
    n: code.vanNaam,
    w: code.naar,
    b: c(code.bedrag),
    p: code.producten.map((p) => [p.id, p.naam, CATEGORIEEN.indexOf(p.categorie), c(p.prijs), Math.round(p.kg * 10)])
  });
}

const tekst = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const getal = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0;

/** Leest de tekst uit een gescande QR-code. Geeft null als het geen geldige code van Charitas is. */
export function tekstNaarCode(invoer: string): Code | null {
  try {
    const o = JSON.parse(invoer);
    if (!o || o.c !== MERK || o.v !== 1) return null;
    if (o.s === 'o' && tekst(o.o) && tekst(o.n)) return { soort: 'ontvang', naar: o.o, naam: o.n };
    if (o.s !== 'a' || !tekst(o.r) || !tekst(o.o) || !tekst(o.n) || !tekst(o.w) || !getal(o.b) || !Array.isArray(o.p) || !o.p.length) return null;
    const producten: Betaalcode['producten'] = [];
    for (const p of o.p) {
      if (!Array.isArray(p) || !tekst(p[0]) || !tekst(p[1]) || !CATEGORIEEN[p[2]] || !getal(p[3]) || !getal(p[4])) return null;
      producten.push({ id: p[0], naam: p[1], categorie: CATEGORIEEN[p[2]], prijs: p[3] / 100, kg: p[4] / 10 });
    }
    return { soort: 'aankoop', tx: 'tx-' + o.r, res: o.r, van: o.o, vanNaam: o.n, naar: o.w, bedrag: o.b / 100, producten };
  } catch {
    return null;
  }
}
