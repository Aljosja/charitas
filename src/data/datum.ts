// Datums als ISO-tekst. 'Vandaag' is de lokale datum van het apparaat.

export const DAG_MS = 86400000;

export function isoDatum(d: Date): string {
  const j = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dag = String(d.getDate()).padStart(2, '0');
  return `${j}-${m}-${dag}`;
}

export function vandaag(): string {
  return isoDatum(new Date());
}

/** Middernacht in UTC van een ISO-datum; handig om met hele dagen te rekenen. */
export function utc(iso: string): number {
  return Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
}

export function dagenTussen(van: string, tot: string): number {
  return Math.round((utc(tot.slice(0, 10)) - utc(van.slice(0, 10))) / DAG_MS);
}

export function plusDagen(iso: string, n: number): string {
  const d = new Date(utc(iso.slice(0, 10)) + n * DAG_MS);
  return d.toISOString().slice(0, 10) + iso.slice(10);
}
