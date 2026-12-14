// De gegevens voor alle schermen. Elke wijziging wordt meteen bewaard, zodat alle rollen hetzelfde zien (FR-002).
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { bewaar, laad, leesBestand, terugNaarBeginstand, volgAndereTabbladen } from './opslag';
import type { Dataset } from './types';

interface Gegevens {
  data: Dataset;
  wijzig: (fn: (d: Dataset) => Dataset) => void;
  zet: (d: Dataset) => void;
  beginstand: () => void;
  inlezen: (bestand: File) => Promise<boolean>;
}

const Context = createContext<Gegevens | null>(null);

export function GegevensBron({ children, begin }: { children: ReactNode; begin?: Dataset }) {
  const [data, setData] = useState<Dataset>(() => begin ?? laad());

  useEffect(() => volgAndereTabbladen(setData), []);

  const zet = useCallback((d: Dataset) => {
    bewaar(d);
    setData(d);
  }, []);

  const wijzig = useCallback((fn: (d: Dataset) => Dataset) => {
    setData((oud) => {
      const nieuw = fn(oud);
      if (nieuw !== oud) bewaar(nieuw);
      return nieuw;
    });
  }, []);

  const beginstand = useCallback(() => setData(terugNaarBeginstand()), []);

  const inlezen = useCallback(async (bestand: File) => {
    const d = await leesBestand(bestand);
    if (d) setData(d);
    return d !== null;
  }, []);

  return <Context.Provider value={{ data, wijzig, zet, beginstand, inlezen }}>{children}</Context.Provider>;
}

export function useGegevens(): Gegevens {
  const g = useContext(Context);
  if (!g) throw new Error('useGegevens buiten GegevensBron');
  return g;
}
