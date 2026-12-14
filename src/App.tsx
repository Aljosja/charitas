// De app: eerst de rolkeuze (FR-001), daarna de schermen van die rol.
import { useEffect, useState } from 'react';
import { Gemeente } from './rollen/gemeente/Gemeente';
import { Donateur } from './rollen/donateur/Donateur';
import { Ondernemer } from './rollen/ondernemer/Ondernemer';
import { Ontvanger } from './rollen/ontvanger/Ontvanger';
import { Startscherm } from './rollen/Startscherm';
import { useGegevens } from './data/gegevens';

export type Rol = 'ontvanger' | 'ondernemer' | 'donateur' | 'gemeente';

export interface Keuze {
  rol: Rol | null;
  ontvanger: string;
  ondernemer: string;
  donateur: string;
}

const SLEUTEL = 'charitas.keuze.v1';

function leesKeuze(): Partial<Keuze> {
  try {
    return JSON.parse(localStorage.getItem(SLEUTEL) ?? '{}');
  } catch {
    return {};
  }
}

export function App() {
  const { data } = useGegevens();
  const [keuze, setKeuze] = useState<Partial<Keuze>>(leesKeuze);

  // Een persoon die niet (meer) in de dataset staat, valt terug op de eerste.
  const geldig = (lijst: string[], id: string | undefined) => (id && lijst.includes(id) ? id : lijst[0]);
  const k: Keuze = {
    rol: keuze.rol ?? null,
    ontvanger: geldig(data.personen.ontvangers, keuze.ontvanger),
    ondernemer: geldig(data.personen.ondernemers, keuze.ondernemer),
    donateur: geldig(data.personen.donateurs, keuze.donateur)
  };

  useEffect(() => {
    localStorage.setItem(SLEUTEL, JSON.stringify(keuze));
  }, [keuze]);

  useEffect(() => {
    document.documentElement.dataset.rol = k.rol ?? 'start';
  }, [k.rol]);

  const zet = (nieuw: Partial<Keuze>) => setKeuze((oud) => ({ ...oud, ...nieuw }));
  const naarStart = () => zet({ rol: null });

  switch (k.rol) {
    case 'ontvanger':
      return <Ontvanger key={k.ontvanger} id={k.ontvanger} naarStart={naarStart} />;
    case 'ondernemer':
      return <Ondernemer key={k.ondernemer} id={k.ondernemer} naarStart={naarStart} />;
    case 'donateur':
      return <Donateur key={k.donateur} id={k.donateur} naarStart={naarStart} />;
    case 'gemeente':
      return <Gemeente naarStart={naarStart} />;
    default:
      return <Startscherm keuze={k} zet={zet} />;
  }
}
