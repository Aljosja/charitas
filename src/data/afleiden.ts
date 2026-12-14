// Afgeleide cijfers: saldo's komen altijd uit de transacties, nooit uit een los veld.
import { centen } from './formaat';
import type { AanbodItem, Dataset, Ondernemer, Reservering, Transactie } from './types';

/** Tegoed van een ontvanger: alles wat binnenkwam min alle aankopen. */
export function tegoedVan(d: Dataset, ontvangerId: string): number {
  let s = 0;
  for (const t of d.transacties) {
    if (t.naar === ontvangerId && (t.soort === 'donatie' || t.soort === 'toekenning')) s += t.bedrag;
    if (t.van === ontvangerId && t.soort === 'aankoop') s -= t.bedrag;
  }
  return centen(s);
}

export function openReserveringenVan(d: Dataset, ontvangerId: string): Reservering[] {
  return d.reserveringen.filter((r) => r.ontvangerId === ontvangerId && r.status === 'open');
}

/** Bedrag dat vaststaat voor open reserveringen. */
export function vastVan(d: Dataset, ontvangerId: string): number {
  return centen(openReserveringenVan(d, ontvangerId).reduce((s, r) => s + r.bedrag, 0));
}

export function beschikbaarVan(d: Dataset, ontvangerId: string): number {
  return centen(tegoedVan(d, ontvangerId) - vastVan(d, ontvangerId));
}

/** Geefsaldo van een donateur: opwaarderingen min donaties. */
export function saldoDonateur(d: Dataset, donateurId: string): number {
  let s = 0;
  for (const t of d.transacties) {
    if (t.naar === donateurId && t.soort === 'opwaardering') s += t.bedrag;
    if (t.van === donateurId && t.soort === 'donatie') s -= t.bedrag;
  }
  return centen(s);
}

export function onlineAanbod(d: Dataset, ondernemerId: string): AanbodItem[] {
  return d.aanbod.filter((a) => a.ondernemerId === ondernemerId && !a.offline);
}

/** Ophaaltijd van een winkel: van de vroegste begintijd tot de laatste eindtijd van het aanbod. */
export function ophaaltijdVan(d: Dataset, ondernemerId: string): { van: string; tot: string } | null {
  const lijst = onlineAanbod(d, ondernemerId);
  if (!lijst.length) return null;
  return {
    van: lijst.map((a) => a.van).sort()[0],
    tot: lijst.map((a) => a.tot).sort().reverse()[0]
  };
}

export function ondernemerVan(d: Dataset, id: string): Ondernemer | undefined {
  return d.ondernemers.find((w) => w.id === id);
}

/** Naam van een ontvanger, ondernemer of donateur bij een id. */
export function naamVan(d: Dataset, id: string | null): string {
  if (!id) return '';
  return (
    d.ontvangers.find((o) => o.id === id)?.gebruikersnaam ??
    d.ondernemers.find((w) => w.id === id)?.naam ??
    d.donateurs.find((x) => x.id === id)?.gebruikersnaam ??
    id
  );
}

export function transactiesVan(d: Dataset, id: string): Transactie[] {
  return d.transacties.filter((t) => t.van === id || t.naar === id).sort((a, b) => b.tijdstip.localeCompare(a.tijdstip));
}

export interface GiftBesteding {
  transactie: Transactie;
  /** Deel van de gift dat al is uitgegeven, 0 tot en met 1. */
  besteed: number;
  /** Winkels waar de gift is uitgegeven. */
  winkels: string[];
  kg: number;
  /** Ids van de aankopen waaraan deze gift bijdroeg; elke aankoop is één maaltijd. */
  aankopen: string[];
}

/**
 * Hoe de giften van een donateur zijn besteed. Per ontvanger gaat het geld op in de volgorde waarin het binnenkwam:
 * de eerste aankopen gebruiken eerst het oudste tegoed. De kilo's van een aankoop tellen naar rato mee.
 */
export function bestedingVan(d: Dataset, donateurId: string): GiftBesteding[] {
  const giften = d.transacties.filter((t) => t.soort === 'donatie' && t.van === donateurId);
  const uitkomst = new Map<string, GiftBesteding>(giften.map((t) => [t.id, { transactie: t, besteed: 0, winkels: [], kg: 0, aankopen: [] }]));
  const ontvangers = new Set(giften.map((t) => t.naar));
  for (const ontvangerId of ontvangers) {
    const eigen = d.transacties
      .filter((t) => (t.naar === ontvangerId && (t.soort === 'donatie' || t.soort === 'toekenning')) || (t.van === ontvangerId && t.soort === 'aankoop'))
      .sort((a, b) => a.tijdstip.localeCompare(b.tijdstip));
    const potjes: { id: string; rest: number }[] = [];
    for (const t of eigen) {
      if (t.soort !== 'aankoop') {
        potjes.push({ id: t.id, rest: t.bedrag });
        continue;
      }
      let nodig = t.bedrag;
      for (const p of potjes) {
        if (nodig <= 0.0001) break;
        if (p.rest <= 0.0001) continue;
        const deel = Math.min(p.rest, nodig);
        p.rest -= deel;
        nodig -= deel;
        const gift = uitkomst.get(p.id);
        if (gift) {
          gift.besteed += deel / gift.transactie.bedrag;
          gift.kg += (t.kg ?? 0) * (deel / t.bedrag);
          if (!gift.aankopen.includes(t.id)) gift.aankopen.push(t.id);
          const winkel = naamVan(d, t.naar);
          if (!gift.winkels.includes(winkel)) gift.winkels.push(winkel);
        }
      }
    }
  }
  return [...uitkomst.values()].sort((a, b) => b.transactie.tijdstip.localeCompare(a.transactie.tijdstip));
}
