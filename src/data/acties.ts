// Alles wat de gegevens verandert. Elke actie krijgt de dataset en geeft een nieuwe terug; fouten komen terug als code.
import { beschikbaarVan, saldoDonateur } from './afleiden';
import { centen } from './formaat';
import type { Betaalcode } from './qr';
import type { AanbodItem, Dataset, Reservering, Transactie } from './types';

export type Uitkomst<F extends string, R = undefined> = { ok: true; data: Dataset; resultaat: R } | { ok: false; fout: F; data?: Dataset; naam?: string };

export function nieuwId(voorvoegsel: string): string {
  return `${voorvoegsel}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function nu(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function metTransactie(d: Dataset, t: Omit<Transactie, 'id' | 'tijdstip'> & { id?: string; tijdstip?: string }): Dataset {
  return { ...d, transacties: [...d.transacties, { id: t.id ?? nieuwId('tx'), tijdstip: t.tijdstip ?? nu(), ...t } as Transactie] };
}

/** Ontvanger reserveert een of meer producten bij één winkel (FR-012). */
export function reserveer(d: Dataset, ontvangerId: string, ondernemerId: string, aanbodIds: string[]): Uitkomst<'niets' | 'alGereserveerd' | 'op' | 'teWeinig', Reservering> {
  if (!aanbodIds.length) return { ok: false, fout: 'niets' };
  if (d.reserveringen.some((r) => r.ontvangerId === ontvangerId && r.ondernemerId === ondernemerId && r.status === 'open')) return { ok: false, fout: 'alGereserveerd' };
  const items = aanbodIds.map((id) => d.aanbod.find((a) => a.id === id && a.ondernemerId === ondernemerId));
  // Demo voor scenario S-06: iemand anders was net eerder.
  const wordtOp = items.find((a) => a?.demoWordtOp);
  if (wordtOp) {
    const aanbod = d.aanbod.map((a) => (a.id === wordtOp.id ? { ...a, aantal: 0, demoWordtOp: false } : a));
    return { ok: false, fout: 'op', naam: wordtOp.naam, data: { ...d, aanbod } };
  }
  const op = items.find((a) => !a || a.offline || a.aantal < 1);
  if (op !== undefined) return { ok: false, fout: 'op', naam: op?.naam ?? '' };
  const lijst = items as AanbodItem[];
  const bedrag = centen(lijst.reduce((s, a) => s + a.prijs, 0));
  if (bedrag > beschikbaarVan(d, ontvangerId) + 0.0001) return { ok: false, fout: 'teWeinig' };
  const r: Reservering = {
    id: nieuwId('r'),
    ondernemerId,
    ontvangerId,
    producten: lijst.map((a) => ({ aanbodId: a.id, naam: a.naam, categorie: a.categorie, inhoud: a.inhoud, prijs: a.prijs, gewichtKg: a.gewichtKg })),
    bedrag,
    status: 'open',
    tijdstip: nu()
  };
  const aanbod = d.aanbod.map((a) => (aanbodIds.includes(a.id) ? { ...a, aantal: a.aantal - 1 } : a));
  return { ok: true, data: { ...d, aanbod, reserveringen: [...d.reserveringen, r] }, resultaat: r };
}

/** De ontvanger annuleert: het tegoed komt vrij en de producten komen terug in het aanbod. */
export function annuleerDoorOntvanger(d: Dataset, reserveringId: string): Dataset {
  const r = d.reserveringen.find((x) => x.id === reserveringId && x.status === 'open');
  if (!r) return d;
  const ids = r.producten.map((p) => p.aanbodId);
  return {
    ...d,
    reserveringen: d.reserveringen.map((x) => (x.id === r.id ? { ...x, status: 'geannuleerd' } : x)),
    aanbod: d.aanbod.map((a) => (ids.includes(a.id) ? { ...a, aantal: a.aantal + 1 } : a))
  };
}

/** De ondernemer annuleert een reservering die niet is opgehaald; de producten komen niet terug (B-049). */
export function annuleerDoorOndernemer(d: Dataset, reserveringId: string): Dataset {
  return { ...d, reserveringen: d.reserveringen.map((x) => (x.id === reserveringId && x.status === 'open' ? { ...x, status: 'geannuleerd' } : x)) };
}

/**
 * Verwerkt een gescande betaalcode (FR-013, FR-023). Werkt ook als de reservering op een ander apparaat is gemaakt:
 * dan maakt dit apparaat hem aan uit de code. Een code die al is verwerkt, schrijft niet nog eens af.
 */
export function verwerkBetaling(d: Dataset, code: Betaalcode, ondernemerId: string | null): Uitkomst<'andereWinkel' | 'alBetaald' | 'geannuleerd', { bedrag: number; kg: number; naam: string }> {
  if (ondernemerId && code.naar !== ondernemerId) return { ok: false, fout: 'andereWinkel' };
  if (d.transacties.some((t) => t.id === code.tx)) return { ok: false, fout: 'alBetaald' };
  const bestaand = d.reserveringen.find((r) => r.id === code.res);
  if (bestaand && bestaand.status === 'geannuleerd') return { ok: false, fout: 'geannuleerd' };
  const kg = Math.round(code.producten.reduce((s, p) => s + p.kg, 0) * 10) / 10;
  let reserveringen: Reservering[];
  if (bestaand) {
    reserveringen = d.reserveringen.map((r) => (r.id === bestaand.id ? { ...r, status: 'opgehaald' } : r));
  } else {
    // De code bevat de inhoud niet; die staat in het eigen aanbod van de winkel.
    const inhoud = (aanbodId: string) => d.aanbod.find((a) => a.id === aanbodId)?.inhoud ?? '';
    const nieuw: Reservering = {
      id: code.res,
      ondernemerId: code.naar,
      ontvangerId: code.van,
      producten: code.producten.map((p) => ({ aanbodId: p.id, naam: p.naam, categorie: p.categorie, inhoud: inhoud(p.id), prijs: p.prijs, gewichtKg: p.kg })),
      bedrag: code.bedrag,
      status: 'opgehaald',
      tijdstip: nu()
    };
    reserveringen = [...d.reserveringen, nieuw];
  }
  let data: Dataset = { ...d, reserveringen };
  if (!data.ontvangers.some((o) => o.id === code.van)) data = { ...data, ontvangers: [...data.ontvangers, { id: code.van, gebruikersnaam: code.vanNaam, wijk: '' }] };
  data = metTransactie(data, { id: code.tx, soort: 'aankoop', bedrag: code.bedrag, van: code.van, naar: code.naar, reserveringId: code.res, kg });
  return { ok: true, data, resultaat: { bedrag: code.bedrag, kg, naam: code.vanNaam } };
}

/** Een donateur geeft na het scannen van een ontvangcode (FR-031). */
export function geef(d: Dataset, donateurId: string, ontvanger: { id: string; naam: string }, bedrag: number): Uitkomst<'bedrag' | 'saldo'> {
  if (!(bedrag > 0)) return { ok: false, fout: 'bedrag' };
  if (bedrag > saldoDonateur(d, donateurId) + 0.0001) return { ok: false, fout: 'saldo' };
  let data = d;
  if (!data.ontvangers.some((o) => o.id === ontvanger.id)) data = { ...data, ontvangers: [...data.ontvangers, { id: ontvanger.id, gebruikersnaam: ontvanger.naam, wijk: '' }] };
  return { ok: true, data: metTransactie(data, { soort: 'donatie', bedrag: centen(bedrag), van: donateurId, naar: ontvanger.id }), resultaat: undefined };
}

/** Demo: een onbekende donateur geeft de ontvanger iets (B-054: het tonende apparaat bevestigt met een demoknop). */
export function ontvangDemogift(d: Dataset, ontvangerId: string, bedrag: number): Dataset {
  const gever = d.donateurs.find((x) => !d.personen.donateurs.includes(x.id)) ?? d.donateurs[0];
  return metTransactie(d, { soort: 'donatie', bedrag, van: gever.id, naar: ontvangerId });
}

/** Demo: geld toevoegen aan het geefsaldo, zonder echte betaling (FR-005). */
export function vulAan(d: Dataset, donateurId: string, bedrag: number): Dataset {
  return metTransactie(d, { soort: 'opwaardering', bedrag, van: null, naar: donateurId });
}

export function zetStandaardbedrag(d: Dataset, donateurId: string, bedrag: number): Dataset {
  return { ...d, donateurs: d.donateurs.map((x) => (x.id === donateurId ? { ...x, standaardbedrag: bedrag } : x)) };
}

export function bewaarAanbod(d: Dataset, item: AanbodItem): Dataset {
  const bestaat = d.aanbod.some((a) => a.id === item.id);
  return { ...d, aanbod: bestaat ? d.aanbod.map((a) => (a.id === item.id ? item : a)) : [...d.aanbod, item] };
}

/** Offline halen: ontvangers zien het niet meer, open reserveringen blijven staan (B-050). */
export function haalOffline(d: Dataset, aanbodId: string): Dataset {
  return { ...d, aanbod: d.aanbod.map((a) => (a.id === aanbodId ? { ...a, offline: true } : a)) };
}
