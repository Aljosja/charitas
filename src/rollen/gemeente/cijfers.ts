// Cijfers voor het dashboard van de gemeente (FR-040 t/m FR-042, B-051). Alleen opgetelde cijfers (QA-004).
import { plusDagen, vandaag } from '../../data/datum';
import type { Dataset, OndernemerType } from '../../data/types';
import { t } from '../../teksten';

export type PeriodeSoort = 'week' | 'maand';

export interface Periode {
  id: string;
  van: string;
  /** Tot en met. */
  tot: string;
  kort: string;
  lang: string;
  titel: string;
}

export interface Cijfers {
  ontvangers: number;
  ondernemers: number;
  kg: number;
  afhaal: number;
  gedoneerd: number;
  vergoed: number;
}

export type Maat = keyof Cijfers;
export const MATEN: Maat[] = ['ontvangers', 'ondernemers', 'kg', 'afhaal', 'gedoneerd', 'vergoed'];
/** Aantallen vergelijken we in stuks, sommen in procenten. */
export const SOORT: Record<Maat, 'aantal' | 'som'> = { ontvangers: 'aantal', ondernemers: 'aantal', kg: 'som', afhaal: 'aantal', gedoneerd: 'som', vergoed: 'som' };

/**
 * De laatste periodes, oudste eerst. Ze eindigen op vandaag, zodat wat vandaag gebeurt meteen meetelt (FR-002):
 * een week is vandaag en de 6 dagen ervoor, een maand loopt van dezelfde dag een maand eerder tot en met vandaag.
 */
export function periodes(soort: PeriodeSoort, aantal: number, nu: string = vandaag()): Periode[] {
  const lijst: Periode[] = [];
  const M = t.maanden;
  const dagMaand = (iso: string, kort = false) => {
    const m = M[Number(iso.slice(5, 7)) - 1];
    return `${Number(iso.slice(8, 10))} ${kort ? m.slice(0, 3) : m}`;
  };
  for (let i = aantal - 1; i >= 0; i--) {
    let van: string;
    let tot: string;
    if (soort === 'week') {
      tot = plusDagen(nu, -7 * i);
      van = plusDagen(tot, -6);
    } else {
      tot = maandenTerug(nu, i);
      van = plusDagen(maandenTerug(nu, i + 1), 1);
    }
    const zelfdeMaand = van.slice(5, 7) === tot.slice(5, 7);
    const bereik = t.gemeente.tm(zelfdeMaand ? String(Number(van.slice(8, 10))) : dagMaand(van), dagMaand(tot));
    lijst.push({ id: tot, van, tot, kort: dagMaand(tot, true), lang: bereik, titel: `${bereik} ${tot.slice(0, 4)}` });
  }
  return lijst;
}

/** Dezelfde dag n maanden eerder; bestaat die dag niet, dan de laatste dag van die maand. */
function maandenTerug(iso: string, n: number): string {
  const j = Number(iso.slice(0, 4));
  const m = Number(iso.slice(5, 7)) - 1 - n;
  const d = Number(iso.slice(8, 10));
  const laatste = new Date(Date.UTC(j, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(j, m, Math.min(d, laatste))).toISOString().slice(0, 10);
}

interface Filter {
  /** Telt een aankoop mee? */
  aankoop: (x: { ontvangerWijk: string; winkelWijk: string; type: OndernemerType | null }) => boolean;
  /** Telt een donatie mee? */
  donatie: (x: { ontvangerWijk: string }) => boolean;
  /** Welke ontvangers tellen als actief? */
  ontvangers: 'ontvanger' | 'winkel';
}

const ALLES: Filter = { aankoop: () => true, donatie: () => true, ontvangers: 'ontvanger' };

/**
 * Telt op wat in een periode gebeurde. Actief is minstens één keer opgehaald of iets gekregen (B-051).
 * Bij een filter op wijk tellen ontvangers en donaties bij de wijk van de ontvanger; afhalen, kilo's en vergoeding bij die van de winkel.
 */
export function telOp(d: Dataset, p: Periode, filter: Filter = ALLES, ontvangerFilter?: (wijk: string) => boolean): Cijfers {
  const wijkOntvanger = new Map(d.ontvangers.map((o) => [o.id, o.wijk]));
  const winkel = new Map(d.ondernemers.map((w) => [w.id, w]));
  const actief = new Set<string>();
  const ondernemers = new Set<string>();
  let kg = 0;
  let afhaal = 0;
  let gedoneerd = 0;
  let vergoed = 0;
  for (const x of d.transacties) {
    const dag = x.tijdstip.slice(0, 10);
    if (dag < p.van || dag > p.tot) continue;
    if (x.soort === 'aankoop') {
      const w = winkel.get(x.naar);
      const ontvangerWijk = wijkOntvanger.get(x.van ?? '') ?? '';
      const info = { ontvangerWijk, winkelWijk: w?.wijk ?? '', type: w?.type ?? null };
      if (filter.aankoop(info)) {
        ondernemers.add(x.naar);
        kg += x.kg ?? 0;
        afhaal += 1;
        vergoed += x.bedrag;
        if (filter.ontvangers === 'winkel') actief.add(x.van ?? '');
      }
      if (filter.ontvangers === 'ontvanger' && (!ontvangerFilter || ontvangerFilter(ontvangerWijk))) actief.add(x.van ?? '');
    } else if (x.soort === 'donatie') {
      const ontvangerWijk = wijkOntvanger.get(x.naar) ?? '';
      if (filter.donatie({ ontvangerWijk })) gedoneerd += x.bedrag;
      if (filter.ontvangers === 'ontvanger' && (!ontvangerFilter || ontvangerFilter(ontvangerWijk))) actief.add(x.naar);
    }
  }
  return { ontvangers: actief.size, ondernemers: ondernemers.size, kg, afhaal, gedoneerd: Math.round(gedoneerd * 100) / 100, vergoed: Math.round(vergoed * 100) / 100 };
}

export function perWijk(d: Dataset, p: Periode, wijk: string): Cijfers {
  return telOp(d, p, { aankoop: (x) => x.winkelWijk === wijk, donatie: (x) => x.ontvangerWijk === wijk, ontvangers: 'ontvanger' }, (w) => w === wijk);
}

export function perType(d: Dataset, p: Periode, type: OndernemerType): Cijfers {
  return telOp(d, p, { aankoop: (x) => x.type === type, donatie: () => false, ontvangers: 'winkel' });
}

/** Het type ondernemers dat in de dataset voorkomt, in vaste volgorde. */
export function typesIn(d: Dataset): OndernemerType[] {
  const volgorde: OndernemerType[] = ['bakker', 'supermarkt', 'groenteboer'];
  return volgorde.filter((x) => d.ondernemers.some((w) => w.type === x));
}

/** Rond een maximum af naar een mooi getal voor de as. */
export function mooiMax(x: number): number {
  if (x <= 0) return 1;
  const e = Math.pow(10, Math.floor(Math.log10(x)));
  const f = x / e;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e;
}
