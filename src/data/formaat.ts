// Bedragen in euro's met 2 decimalen, gewicht in kg met 1 decimaal (IR-003).

const EURO = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
const EURO_HEEL = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const KG = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const GETAL = new Intl.NumberFormat('nl-NL');

export function euro(x: number): string {
  return EURO.format(x);
}

/** € 5 bij een heel bedrag, anders € 7,50. */
export function kortEuro(x: number): string {
  return Math.round(x) === x ? EURO_HEEL.format(x) : EURO.format(x);
}

export function euroHeel(x: number): string {
  return EURO_HEEL.format(x);
}

export function kg(x: number): string {
  return KG.format(x) + ' kg';
}

export function kgGetal(x: number): string {
  return KG.format(x);
}

export function getal(x: number): string {
  return GETAL.format(x);
}

/** Leest '7,50' of '7.50' als getal; leeg of onzin wordt null. */
export function leesGetal(s: string | number | null | undefined): number | null {
  const t = String(s ?? '').trim().replace(',', '.');
  if (t === '' || isNaN(Number(t))) return null;
  return Number(t);
}

export function metKomma(x: number | null | undefined): string {
  return x == null ? '' : String(x).replace('.', ',');
}

/** Rondt af op centen, zodat optellen geen 0,1 + 0,2-fouten geeft. */
export function centen(x: number): number {
  return Math.round(x * 100) / 100;
}
