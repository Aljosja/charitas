// Scenario's S-01 t/m S-13 uit SRS 4.1, met de verzonnen namen uit de demodata (B-055):
// PLUS Kesteren = Supermarkt Het Plein, ALDI = Discountsuper Wilgenwaard, de bakker = Bakkerij Esdonk.
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GegevensBron } from '../data/gegevens';
import { demodata, naarVandaag } from '../data/opslag';
import { Ontvanger } from '../rollen/ontvanger/Ontvanger';

const PLEIN = 'Supermarkt Het Plein';
const BAKKER = 'Bakkerij Esdonk';

function start() {
  const gebruiker = userEvent.setup();
  render(
    <GegevensBron begin={naarVandaag(demodata())}>
      <Ontvanger id="o-zon27" naarStart={() => undefined} />
    </GegevensBron>
  );
  return gebruiker;
}

const tegoedkaart = () => screen.getByRole('region', { name: /tegoed/i });
// Bedragen krijgen van Intl een harde spatie na het euroteken; een spatie in de zoektekst past op elke witruimte.
const letterlijk = (s: string) => new RegExp('^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s') + '$');
const knop = (naam: string | RegExp) => screen.getByRole('button', { name: typeof naam === 'string' ? letterlijk(naam) : naam });

async function openWinkel(g: ReturnType<typeof userEvent.setup>, winkel: string) {
  await g.click(knop('Aanbod'));
  await g.click(knop(new RegExp(winkel)));
}

async function kies(g: ReturnType<typeof userEvent.setup>, ...producten: string[]) {
  for (const p of producten) await g.click(knop(new RegExp('^' + p)));
}

describe('Scenario\'s ontvanger (SRS 4.1)', () => {
  it('begint met € 6,50 en geen reserveringen', () => {
    start();
    expect(within(tegoedkaart()).getByText('€ 6,50')).toBeTruthy();
    expect(screen.queryByText('Je reserveringen')).toBeNull();
  });

  it('S-01: twee producten reserveren', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    await kies(g, 'Zuivelpakket', 'Broodbeleg');
    await g.click(knop('Reserveer voor € 3,50'));
    expect(screen.getByText('Gereserveerd')).toBeTruthy();
    expect(screen.getByText('Zuivelpakket')).toBeTruthy();
    expect(screen.getByText('Broodbeleg')).toBeTruthy();
    expect(screen.getByText('Samen')).toBeTruthy();
    await g.click(knop('Klaar'));
    expect(within(tegoedkaart()).getByText('€ 3,00')).toBeTruthy();
  });

  it('S-02: betalen; tegoed € 3,00 en de reservering staat in de geschiedenis', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    await kies(g, 'Zuivelpakket', 'Broodbeleg');
    await g.click(knop('Reserveer voor € 3,50'));
    await g.click(knop('Klaar'));
    await g.click(knop(new RegExp(PLEIN)));
    await g.click(knop('Ik ben er: betalen'));
    expect(screen.getByRole('img', { name: 'Betaalcode' })).toBeTruthy();
    await g.click(knop('Demo: de winkel heeft gescand'));
    expect(screen.getByText('Betaald')).toBeTruthy();
    expect(within(tegoedkaart()).getByText('€ 3,00')).toBeTruthy();
    await g.click(knop('Klaar'));
    expect(screen.queryByText('Je reserveringen')).toBeNull();
    expect(screen.getByText(`Betaald bij ${PLEIN}`)).toBeTruthy();
  });

  it('S-03: één product reserveren toont geen regel "Samen"', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    await kies(g, 'Broodbeleg');
    await g.click(knop('Reserveer voor € 1,50'));
    expect(screen.getByText('Broodbeleg')).toBeTruthy();
    expect(screen.queryByText('Samen')).toBeNull();
  });

  it('S-04: zonder keuze is de knop uit en zegt "Kies eerst iets"', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    expect((knop('Kies eerst iets') as HTMLButtonElement).disabled).toBe(true);
  });

  it('S-05: te duur voor het tegoed', async () => {
    const g = start();
    await openWinkel(g, 'Discountsuper Wilgenwaard');
    await kies(g, 'Grote boodschappentas');
    expect((knop('Te weinig tegoed') as HTMLButtonElement).disabled).toBe(true);
  });

  it('S-06: iemand anders was net eerder', async () => {
    const g = start();
    await openWinkel(g, 'Groenteboer Beekveld');
    await kies(g, 'Soeppakket');
    await g.click(knop('Reserveer voor € 2,00'));
    expect(screen.getByText('Soeppakket is net op')).toBeTruthy();
    expect((knop(/^Soeppakket/) as HTMLButtonElement).disabled).toBe(true);
    expect(within(knop(/^Soeppakket/)).getByText('Op')).toBeTruthy();
    await g.click(knop('Tegoed'));
    expect(within(tegoedkaart()).getByText('€ 6,50')).toBeTruthy();
  });

  it('S-07: een winkel waar ik al reserveerde toont mijn reservering', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    await kies(g, 'Broodbeleg');
    await g.click(knop('Reserveer voor € 1,50'));
    await openWinkel(g, PLEIN);
    expect(screen.getByText('Jouw reservering')).toBeTruthy();
    expect(screen.queryByText('Kies wat je wilt')).toBeNull();
  });

  it('S-08: reserveringen bij twee winkels', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    await kies(g, 'Broodbeleg');
    await g.click(knop('Reserveer voor € 1,50'));
    await openWinkel(g, BAKKER);
    await kies(g, 'Zak krentenbollen', 'Appelflappen');
    await g.click(knop('Reserveer voor € 2,00'));
    await g.click(knop('Klaar'));
    expect(screen.getByText(/1 product/)).toBeTruthy();
    expect(screen.getByText(/2 producten/)).toBeTruthy();
    expect(within(tegoedkaart()).getByText('€ 3,00')).toBeTruthy();
  });

  it('S-09: annuleren', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    await kies(g, 'Broodbeleg');
    await g.click(knop('Reserveer voor € 1,50'));
    await openWinkel(g, PLEIN);
    await g.click(knop('Annuleer reservering'));
    expect(screen.getByText('Reservering geannuleerd')).toBeTruthy();
    expect(within(tegoedkaart()).getByText('€ 6,50')).toBeTruthy();
    expect(screen.queryByText(/staat vast/)).toBeNull();
  });

  it('S-10 en S-11: scannen mislukt, daarna lukt het en is één keer afgeschreven', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    await kies(g, 'Broodbeleg');
    await g.click(knop('Reserveer voor € 1,50'));
    await openWinkel(g, PLEIN);
    await g.click(knop('Ik ben er: betalen'));
    await g.click(knop('Demo: laat het scannen mislukken'));
    expect(screen.getByText('Het scannen is niet gelukt')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Betaalcode' })).toBeTruthy();
    await g.click(knop('Demo: de winkel heeft gescand'));
    expect(screen.getByText('Betaald')).toBeTruthy();
    expect(within(tegoedkaart()).getByText('€ 5,00')).toBeTruthy();
  });

  it('S-12: een donateur geeft € 5', async () => {
    const g = start();
    await g.click(knop('Ontvangen'));
    await g.click(knop('Demo: ontvang € 5'));
    expect(screen.getByText('Je kreeg € 5,00')).toBeTruthy();
    await g.click(knop('Tegoed'));
    expect(within(tegoedkaart()).getByText('€ 11,50')).toBeTruthy();
  });

  it('S-13: route en volledig adres', async () => {
    const g = start();
    await openWinkel(g, PLEIN);
    expect(screen.getByText('Marktplein 12, Rivierhoven')).toBeTruthy();
    const route = screen.getByRole('link', { name: 'Route in je kaarten-app' }) as HTMLAnchorElement;
    expect(route.href).toContain(encodeURIComponent('Marktplein 12, Rivierhoven'));
  });
});
