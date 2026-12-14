// De gegevenslaag: scannen tussen apparaten (B-054), geven, opslag en de cijfers voor de gemeente.
import { describe, expect, it } from 'vitest';
import { geef, reserveer, verwerkBetaling } from '../data/acties';
import { beschikbaarVan, bestedingVan, saldoDonateur, tegoedVan } from '../data/afleiden';
import { plusDagen } from '../data/datum';
import { controleer, demodata, naarVandaag } from '../data/opslag';
import { betaalcodeVoor, codeNaarTekst, tekstNaarCode } from '../data/qr';
import { periodes, perWijk, telOp } from '../rollen/gemeente/cijfers';

const NU = '2026-12-14';
const d0 = () => naarVandaag(demodata(), NU);

describe('demodata', () => {
  it('is geldig en verzonnen: geen echte plaatsen uit de oude demo', () => {
    const d = demodata();
    expect(controleer(d)).not.toBeNull();
    const tekst = JSON.stringify(d);
    for (const echt of ['Neder-Betuwe', 'Kesteren', 'Opheusden', 'Ochten', 'Dodewaard', 'PLUS', 'ALDI', 'MCD']) expect(tekst).not.toContain(echt);
  });

  it('niemand staat onder nul', () => {
    const d = d0();
    for (const o of d.ontvangers) expect(tegoedVan(d, o.id)).toBeGreaterThanOrEqual(0);
    for (const x of d.donateurs) expect(saldoDonateur(d, x.id)).toBeGreaterThanOrEqual(0);
  });

  it('Zon-27 begint met € 6,50 en Linde-31 met € 25', () => {
    const d = d0();
    expect(beschikbaarVan(d, 'o-zon27')).toBe(6.5);
    expect(saldoDonateur(d, 'd-linde31')).toBe(25);
  });

  it('schuift alle datums mee naar vandaag', () => {
    const d = naarVandaag(demodata(), plusDagen(NU, 10));
    expect(d.peildatum).toBe(plusDagen(NU, 10));
    expect(d.aanbod.find((a) => a.id === 'a-bakker-1')!.datum).toBe(plusDagen(NU, 10));
    expect(beschikbaarVan(d, 'o-zon27')).toBe(6.5);
  });
});

describe('betalen met een QR-code tussen twee apparaten', () => {
  it('het apparaat van de winkel verwerkt een code van een reservering die het niet kent', () => {
    const telefoon = d0();
    const u = reserveer(telefoon, 'o-zon27', 'w-plein', ['a-plein-2']);
    if (!u.ok) throw new Error(u.fout);
    const tekst = codeNaarTekst(betaalcodeVoor(u.resultaat, 'Zon-27'));

    const winkel = d0();
    const code = tekstNaarCode(tekst);
    expect(code?.soort).toBe('aankoop');
    const b = verwerkBetaling(winkel, code as never, 'w-plein');
    expect(b.ok).toBe(true);
    if (!b.ok) return;
    expect(b.data.transacties.at(-1)).toMatchObject({ soort: 'aankoop', bedrag: 2, van: 'o-zon27', naar: 'w-plein', kg: 1.6 });
    expect(b.data.reserveringen.find((r) => r.id === u.resultaat.id)?.status).toBe('opgehaald');

    // Twee keer scannen schrijft niet twee keer af.
    const nogEens = verwerkBetaling(b.data, code as never, 'w-plein');
    expect(nogEens).toMatchObject({ ok: false, fout: 'alBetaald' });
  });

  it('weigert een code voor een andere winkel', () => {
    const d = d0();
    const u = reserveer(d, 'o-zon27', 'w-plein', ['a-plein-2']);
    if (!u.ok) throw new Error(u.fout);
    expect(verwerkBetaling(u.data, betaalcodeVoor(u.resultaat, 'Zon-27'), 'w-bakker')).toMatchObject({ ok: false, fout: 'andereWinkel' });
  });

  it('leest geen QR-code die niet van Charitas is', () => {
    expect(tekstNaarCode('https://voorbeeld.test')).toBeNull();
    expect(tekstNaarCode('{"c":"anders","v":1}')).toBeNull();
  });
});

describe('geven', () => {
  it('geeft het bedrag aan de ontvanger en haalt het van het geefsaldo', () => {
    const d = d0();
    const u = geef(d, 'd-linde31', { id: 'o-zon27', naam: 'Zon-27' }, 5);
    expect(u.ok).toBe(true);
    if (!u.ok) return;
    expect(saldoDonateur(u.data, 'd-linde31')).toBe(20);
    expect(tegoedVan(u.data, 'o-zon27')).toBe(11.5);
  });

  it('weigert te weinig geefsaldo', () => {
    expect(geef(d0(), 'd-vos19', { id: 'o-zon27', naam: 'Zon-27' }, 100)).toMatchObject({ ok: false, fout: 'saldo' });
  });

  it('een nieuwe gift is nog niet besteed (B-050)', () => {
    const u = geef(d0(), 'd-linde31', { id: 'o-zon27', naam: 'Zon-27' }, 5);
    if (!u.ok) throw new Error();
    expect(bestedingVan(u.data, 'd-linde31')[0].besteed).toBe(0);
  });
});

describe('cijfers voor de gemeente', () => {
  it('de kernen tellen op tot hoogstens het totaal', () => {
    const d = d0();
    const p = periodes('maand', 6, NU)[4];
    const totaal = telOp(d, p);
    const kernen = d.gemeente.wijken.map((w) => perWijk(d, p, w));
    expect(kernen.reduce((s, c) => s + c.afhaal, 0)).toBe(totaal.afhaal);
    expect(totaal.afhaal).toBeGreaterThan(0);
  });

  it('periodes eindigen op vandaag', () => {
    const w = periodes('week', 8, NU);
    expect(w).toHaveLength(8);
    expect(w[7]).toMatchObject({ van: '2026-12-08', tot: '2026-12-14', kort: '14 dec', lang: '8 t/m 14 december' });
    expect(w[6]).toMatchObject({ van: '2026-12-01', tot: '2026-12-07' });
    const m = periodes('maand', 6, NU);
    expect(m[5]).toMatchObject({ van: '2026-11-15', tot: '2026-12-14', lang: '15 november t/m 14 december' });
    expect(m[4]).toMatchObject({ van: '2026-10-15', tot: '2026-11-14' });
    expect(periodes('maand', 2, '2026-03-31')[0]).toMatchObject({ van: '2026-02-01', tot: '2026-02-28' });
  });
});
