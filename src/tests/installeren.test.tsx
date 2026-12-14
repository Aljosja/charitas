// De eigen knop "Installeer als app": zichtbaar na beforeinstallprompt van Chrome, weg na installeren.
import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GegevensBron } from '../data/gegevens';
import { demodata, naarVandaag } from '../data/opslag';
import { volgInstallatie } from '../pwa/installeren';
import { Startscherm } from '../rollen/Startscherm';

volgInstallatie();

function start() {
  render(
    <GegevensBron begin={naarVandaag(demodata())}>
      <Startscherm keuze={{ rol: null, ontvanger: 'o-zon27', ondernemer: 'w-bakker', donateur: 'd-linde31' }} zet={() => undefined} />
    </GegevensBron>
  );
}

function chromeBiedtInstallatieAan(uitkomst: 'accepted' | 'dismissed') {
  const e = new Event('beforeinstallprompt', { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> };
  e.prompt = vi.fn(() => Promise.resolve());
  e.userChoice = Promise.resolve({ outcome: uitkomst });
  act(() => {
    window.dispatchEvent(e);
  });
  return e;
}

describe('Installeren als app', () => {
  it('toont geen knop zolang Chrome niets aanbiedt', () => {
    start();
    expect(screen.queryByRole('button', { name: 'Installeer als app' })).toBeNull();
  });

  it('toont de knop na het aanbod van Chrome en vraagt dan om te installeren', async () => {
    start();
    const e = chromeBiedtInstallatieAan('accepted');
    expect(e.defaultPrevented).toBe(true);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Installeer als app' }));
    expect(e.prompt).toHaveBeenCalledOnce();
    expect(screen.queryByRole('button', { name: 'Installeer als app' })).toBeNull();
  });

  it('haalt de knop weg als de app geïnstalleerd is', () => {
    start();
    chromeBiedtInstallatieAan('accepted');
    expect(screen.getByRole('button', { name: 'Installeer als app' })).toBeTruthy();
    act(() => {
      window.dispatchEvent(new Event('appinstalled'));
    });
    expect(screen.queryByRole('button', { name: 'Installeer als app' })).toBeNull();
  });
});
