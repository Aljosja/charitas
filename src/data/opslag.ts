// De opslaglaag (ADR-0003): alle gegevens staan in localStorage. Alleen dit bestand weet hoe;
// een back-end kan deze laag later vervangen zonder dat de schermen veranderen.
import demo from '../../demo-data/dataset.json';
import { dagenTussen, plusDagen, vandaag } from './datum';
import type { Dataset } from './types';

const SLEUTEL = 'charitas.dataset.v1';

export function demodata(): Dataset {
  return structuredClone(demo as Dataset);
}

/**
 * Schuift alle datums op, zodat de dataset bij vandaag hoort: het aanbod is dan van vandaag
 * en de geschiedenis loopt tot vandaag. Werkt alleen als de dataset dat toestaat.
 */
export function naarVandaag(d: Dataset, nu: string = vandaag()): Dataset {
  if (!d.verschuiven) return d;
  const n = dagenTussen(d.peildatum, nu);
  if (n === 0) return d;
  const s = (iso: string) => plusDagen(iso, n);
  return {
    ...d,
    peildatum: nu,
    ondernemers: d.ondernemers.map((w) => ({ ...w, sinds: s(w.sinds) })),
    aanbod: d.aanbod.map((a) => ({ ...a, datum: s(a.datum) })),
    reserveringen: d.reserveringen.map((r) => ({ ...r, tijdstip: s(r.tijdstip) })),
    transacties: d.transacties.map((t) => ({ ...t, tijdstip: s(t.tijdstip) }))
  };
}

export function laad(): Dataset {
  try {
    const tekst = localStorage.getItem(SLEUTEL);
    if (tekst) {
      const d = controleer(JSON.parse(tekst));
      if (d) return naarVandaag(d);
    }
  } catch {
    // Kapotte opslag: begin opnieuw met de demodata.
  }
  return naarVandaag(demodata());
}

export function bewaar(d: Dataset): void {
  localStorage.setItem(SLEUTEL, JSON.stringify(d));
}

export function terugNaarBeginstand(): Dataset {
  const d = naarVandaag(demodata());
  bewaar(d);
  return d;
}

/** Luistert naar wijzigingen uit een ander tabblad van dezelfde browser. */
export function volgAndereTabbladen(bijwerken: (d: Dataset) => void): () => void {
  const luister = (e: StorageEvent) => {
    if (e.key !== SLEUTEL || !e.newValue) return;
    const d = controleer(JSON.parse(e.newValue));
    if (d) bijwerken(d);
  };
  window.addEventListener('storage', luister);
  return () => window.removeEventListener('storage', luister);
}

/** Controleert of iets een dataset in het juiste formaat is. Geeft null als dat niet zo is. */
export function controleer(o: unknown): Dataset | null {
  if (!o || typeof o !== 'object') return null;
  const d = o as Partial<Dataset>;
  if (d.formaat !== 'charitas-dataset' || d.versie !== 1) return null;
  const lijsten = [d.ontvangers, d.ondernemers, d.donateurs, d.aanbod, d.reserveringen, d.transacties];
  if (!lijsten.every(Array.isArray)) return null;
  if (!d.gemeente || !Array.isArray(d.gemeente.wijken) || typeof d.peildatum !== 'string') return null;
  if (!d.personen || !d.personen.ontvangers?.length || !d.personen.ondernemers?.length || !d.personen.donateurs?.length) return null;
  return d as Dataset;
}

/** Leest een eigen dataset uit een bestand (FR-006). Die vervangt de gegevens op dit apparaat. */
export async function leesBestand(bestand: File): Promise<Dataset | null> {
  try {
    const d = controleer(JSON.parse(await bestand.text()));
    if (!d) return null;
    const klaar = naarVandaag(d);
    bewaar(klaar);
    return klaar;
  } catch {
    return null;
  }
}
