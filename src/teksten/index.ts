// De actieve taal. In R0 is dat alleen Nederlands; een tweede taal komt naast nl.ts (UR-006, B-001).
import { dagenTussen, vandaag } from '../data/datum';
import { nl } from './nl';

export const t = nl;

/** Vandaag, Gisteren of bijvoorbeeld 'Ma 7 december'. */
export function datumTekst(tijdstip: string, nu: string = vandaag()): string {
  const iso = tijdstip.slice(0, 10);
  const verschil = dagenTussen(iso, nu);
  if (verschil === 0) return t.app.vandaag;
  if (verschil === 1) return t.app.gisteren;
  const d = new Date(iso + 'T12:00:00');
  return `${t.dagenKort[d.getDay()]} ${d.getDate()} ${t.maanden[d.getMonth()]}`;
}
