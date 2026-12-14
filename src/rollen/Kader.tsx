// Het kader van een mobiele rol: kop met logo en naam, inhoud en tabbalk onderaan.
import { useEffect, useRef, type ReactNode } from 'react';
import { CategorieTegel, Knop, Logo, Tabbalk, type TabItem } from '../ds/componenten';
import { euro } from '../data/formaat';
import type { Categorie } from '../data/types';
import { t } from '../teksten';

export function MobielKader<T extends string>(props: {
  ondertitel?: string;
  tabs: TabItem<T>[];
  tab: T;
  onTab: (id: T) => void;
  naarStart: () => void;
  /** Verandert bij elk nieuw scherm, zodat de pagina weer bovenaan begint. */
  scherm: string;
  children: ReactNode;
}) {
  const inhoud = useRef<HTMLElement>(null);
  const kader = useRef<HTMLDivElement>(null);
  const onder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [props.scherm]);

  // De actiebalk staat net boven de tabbalk: geef hem de echte hoogte van de tabbalk.
  useEffect(() => {
    const balk = onder.current;
    if (!balk || typeof ResizeObserver === 'undefined') return;
    const meet = () => kader.current?.style.setProperty('--actiebalk-onder', `${balk.offsetHeight}px`);
    const waarnemer = new ResizeObserver(meet);
    waarnemer.observe(balk);
    return () => waarnemer.disconnect();
  }, []);

  return (
    <div ref={kader} className="app-mobiel">
      <main ref={inhoud} className="app-mobiel__inhoud">
        <header className="app-kop">
          <Logo />
          <span className="ch-kop app-kop__naam">
            {t.app.naam}
            {props.ondertitel ? <span className="ch-klein app-kop__onder">{props.ondertitel}</span> : null}
          </span>
          <Knop variant="stil" onClick={props.naarStart}>
            {t.app.wisselRol}
          </Knop>
        </header>
        {props.children}
      </main>
      <div ref={onder} className="app-mobiel__tabbalk">
        <Tabbalk items={props.tabs} actief={props.tab} onKies={props.onTab} label={t.app.hoofdmenu} />
      </div>
    </div>
  );
}

/** Een terugknop links boven een scherm. */
export function Terug({ onClick, children }: { onClick: () => void; children?: ReactNode }) {
  return (
    <div className="ch-links">
      <Knop variant="stil" icoon="terug" onClick={onClick}>
        {children ?? t.app.terug}
      </Knop>
    </div>
  );
}

/** Een lijst producten met categorie-icoon, naam, inhoud en prijs, en 'Samen' bij 2 of meer. */
export function ProductLijst({ producten, totaal }: { producten: { naam: string; categorie: Categorie; inhoud: string; prijs: number }[]; totaal: number }) {
  return (
    <div className="ch-kaart">
      {producten.map((p, i) => (
        <div className="ch-regel" key={i}>
          <CategorieTegel naam={p.categorie} />
          <span className="ch-regel__tekst">
            <span className="ch-tekst ch-vet">{p.naam}</span>
            <span className="ch-klein">{p.inhoud}</span>
          </span>
          <span className="ch-tekst ch-nowrap">{euro(p.prijs)}</span>
        </div>
      ))}
      {producten.length > 1 ? (
        <div className="ch-regel ch-regel--samen">
          <span className="ch-tekst ch-vet ch-regel__tekst">{t.app.samen}</span>
          <span className="ch-tekst ch-vet ch-nowrap">{euro(totaal)}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Een regel in een geschiedenislijst: tekst, datum en bedrag. */
export function Geschiedenis({ regels, leeg }: { regels: { tekst: string; datum: string; bedrag: string }[]; leeg: string }) {
  if (!regels.length) return <p className="ch-tekst">{leeg}</p>;
  return (
    <div className="ch-kaart">
      {regels.map((r, i) => (
        <div className="ch-regel" key={i}>
          <span className="ch-regel__tekst">
            <span className="ch-tekst">{r.tekst}</span>
            <span className="ch-klein">{r.datum}</span>
          </span>
          <span className="ch-tekst ch-vet ch-nowrap">{r.bedrag}</span>
        </div>
      ))}
    </div>
  );
}
