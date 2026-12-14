// Componenten van het design system Charitas, overgezet uit de bundle van Claude Design (ADR-0002).
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { PADEN, type IcoonNaam } from './iconen';
import { euro } from '../data/formaat';

export type { IcoonNaam };

function cx(...namen: (string | false | null | undefined)[]): string {
  return namen.filter(Boolean).join(' ');
}

export function Icoon(props: { naam: IcoonNaam; grootte?: number; label?: string; className?: string }) {
  const grootte = props.grootte ?? 24;
  const extra = props.label ? { role: 'img', 'aria-label': props.label } : { 'aria-hidden': true, focusable: false };
  return (
    <svg
      className={cx('ch-icoon', props.className)}
      width={grootte}
      height={grootte}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...extra}
    >
      {PADEN[props.naam].map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

type KnopProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'hoofd' | 'tweede' | 'stil';
  icoon?: IcoonNaam;
  breed?: boolean;
};

export function Knop({ variant = 'tweede', icoon, breed, className, children, type, ...rest }: KnopProps) {
  return (
    <button type={type ?? 'button'} className={cx('ch-knop', 'ch-knop--' + variant, breed && 'ch-knop--breed', className)} {...rest}>
      {icoon ? <Icoon naam={icoon} grootte={20} /> : null}
      <span>{children}</span>
    </button>
  );
}

export type Toon = 'accent' | 'neutraal' | 'succes' | 'letop' | 'fout' | 'nieuw';

export function Label(props: { toon?: Toon; icoon?: IcoonNaam; children: ReactNode; className?: string }) {
  return (
    <span className={cx('ch-label', 'ch-label--' + (props.toon ?? 'accent'), props.className)}>
      {props.icoon ? <Icoon naam={props.icoon} grootte={16} /> : null}
      {props.children}
    </span>
  );
}

export function Tegoedkaart(props: { label: string; bedrag: number; toelichting?: string; children?: ReactNode }) {
  return (
    <section className="ch-tegoed" aria-label={props.label}>
      <p className="ch-tegoed__label">{props.label}</p>
      <p className="ch-tegoed__bedrag">{euro(props.bedrag)}</p>
      {props.toelichting ? <p className="ch-tegoed__toelichting">{props.toelichting}</p> : null}
      {props.children ? <div className="ch-tegoed__acties">{props.children}</div> : null}
    </section>
  );
}

export function Aanbod(props: {
  winkel: string;
  omschrijving?: string;
  afstand?: string;
  prijs?: string;
  nieuw?: string;
  ophaaltijd?: string;
  onClick?: () => void;
}) {
  const regel = [props.omschrijving, props.afstand].filter(Boolean).join(' · ');
  const inhoud = (
    <>
      <span className="ch-aanbod__kop">{props.winkel}</span>
      {regel ? <span className="ch-aanbod__regel">{regel}</span> : null}
      <span className="ch-aanbod__meta">
        {props.prijs ? <Label toon="accent">{props.prijs}</Label> : null}
        {props.nieuw ? <Label toon="nieuw">{props.nieuw}</Label> : null}
        {props.ophaaltijd ? (
          <span className="ch-aanbod__tijd">
            <Icoon naam="klok" grootte={16} />
            {props.ophaaltijd}
          </span>
        ) : null}
      </span>
      {props.onClick ? <Icoon naam="pijl" grootte={20} className="ch-aanbod__pijl" /> : null}
    </>
  );
  return props.onClick ? (
    <button type="button" className="ch-aanbod ch-aanbod--klikbaar" onClick={props.onClick}>
      {inhoud}
    </button>
  ) : (
    <article className="ch-aanbod">{inhoud}</article>
  );
}

const MELDING_ICOON: Record<string, IcoonNaam> = { succes: 'vinkje', letop: 'letop', fout: 'kruis', info: 'info' };

export function Melding(props: { toon?: 'succes' | 'letop' | 'fout' | 'info'; titel?: string; children?: ReactNode; actie?: ReactNode }) {
  const toon = props.toon ?? 'info';
  return (
    <div className={cx('ch-melding', 'ch-melding--' + toon)} role={toon === 'fout' ? 'alert' : 'status'}>
      <span className="ch-melding__icoon">
        <Icoon naam={MELDING_ICOON[toon]} grootte={20} />
      </span>
      <div className="ch-melding__tekst">
        {props.titel ? <p className="ch-melding__titel">{props.titel}</p> : null}
        {props.children ? <p className="ch-melding__uitleg">{props.children}</p> : null}
        {props.actie ? <div className="ch-melding__actie">{props.actie}</div> : null}
      </div>
    </div>
  );
}

export type TabItem<T extends string> = { id: T; label: string; icoon: IcoonNaam };

export function Tabbalk<T extends string>(props: { items: TabItem<T>[]; actief: T; onKies: (id: T) => void; label: string }) {
  return (
    <nav className="ch-tabbalk" aria-label={props.label}>
      {props.items.map((item) => {
        const aan = item.id === props.actief;
        return (
          <button
            key={item.id}
            type="button"
            className={cx('ch-tab', aan && 'ch-tab--aan')}
            aria-current={aan ? 'page' : undefined}
            onClick={() => props.onKies(item.id)}
          >
            <Icoon naam={item.icoon} grootte={22} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

/** De hoofdknop van een scherm, onderin vast boven de tabbalk (B-065). Zet hem als laatste in het scherm. */
export function Actiebalk({ children }: { children: ReactNode }) {
  return <div className="ch-actiebalk">{children}</div>;
}

/** Het logo: een hand die een brood geeft. */
export function Logo({ grootte = 36 }: { grootte?: number }) {
  return (
    <svg width={grootte} height={grootte} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g transform="translate(-1.5 -3.5)">
        <g transform="translate(42.5 34) scale(.8) translate(-42.25 -41)" strokeWidth={2.5}>
          <path d="M30 41V31.6c-1.9-.6-3-2.2-3-4.1 0-3.2 3.1-5.5 7-5.5s7 2.3 7 5.5c0 1.9-1.1 3.5-3 4.1V41z" />
          <path d="M34 22h16.5c3.9 0 7 2.3 7 5.5 0 1.9-1.1 3.5-3 4.1v7.7c0 .9-.7 1.6-1.6 1.7H38" />
          <path d="M45 24.5l-2.2 3.2M51 24l-2.2 3.2" />
        </g>
        <path d="M4 50L21.5 39.4c4.6-2.3 9.8-1.2 12.8 2.6.5.6 1.2.9 2 .9l8.4-.6c1.8-.1 3.4 1.2 3.4 2.9s-1.4 3-3.2 3.1l-9.4.7" />
        <path d="M48.6 43.6l7-4.8c2.6-1.7 5.9-1.1 7.4 1.5L48.8 51.4c-.8.6-1.7 1-2.7 1.2l-10.6 2c-1.5.3-3.1 0-4.4-.9l-4.6-3c-1.4-.9-3.1-1.1-4.6-.5L16 56.6" />
      </g>
    </svg>
  );
}

/** Categorie-icoon op een vlak van 40 px, zoals de README van het design system voorschrijft. */
export function CategorieTegel({ naam }: { naam: IcoonNaam }) {
  return (
    <span className="ch-cattegel">
      <Icoon naam={naam} />
    </span>
  );
}
