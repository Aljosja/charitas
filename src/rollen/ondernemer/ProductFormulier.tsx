// Aanbod toevoegen of wijzigen (FR-020, FR-021, FR-025) en offline halen (B-049).
import { useState } from 'react';
import { bewaarAanbod, haalOffline, nieuwId } from '../../data/acties';
import { ophaaltijdVan } from '../../data/afleiden';
import { leesGetal, metKomma } from '../../data/formaat';
import { vandaag } from '../../data/datum';
import { useGegevens } from '../../data/gegevens';
import { CATEGORIEEN, type AanbodItem, type Categorie } from '../../data/types';
import { Icoon, Knop, Melding } from '../../ds/componenten';
import { t } from '../../teksten';
import { Terug } from '../Kader';

interface Velden {
  naam: string;
  categorie: Categorie | null;
  inhoud: string;
  aantal: number;
  gewicht: string;
  normaal: string;
  prijs: string;
  datumsoort: 'THT' | 'TGT';
  datum: string;
  van: string;
  tot: string;
}

export function ProductFormulier(props: {
  ondernemerId: string;
  aanbodId: string | null;
  terug: () => void;
  klaar: (bericht: { toon: 'succes'; titel: string; tekst: string }) => void;
  offline: (naam: string) => void;
}) {
  const { data, wijzig } = useGegevens();
  const bestaand = props.aanbodId ? data.aanbod.find((a) => a.id === props.aanbodId) : undefined;
  const tijd = ophaaltijdVan(data, props.ondernemerId);
  const [v, setV] = useState<Velden>(() =>
    bestaand
      ? {
          naam: bestaand.naam,
          categorie: bestaand.categorie,
          inhoud: bestaand.inhoud,
          aantal: bestaand.aantal,
          gewicht: metKomma(bestaand.gewichtKg),
          normaal: metKomma(bestaand.normaal),
          prijs: metKomma(bestaand.prijs),
          datumsoort: bestaand.datumsoort,
          datum: bestaand.datum,
          van: bestaand.van,
          tot: bestaand.tot
        }
      : { naam: '', categorie: null, inhoud: '', aantal: 1, gewicht: '', normaal: '', prijs: '', datumsoort: 'THT', datum: vandaag(), van: tijd?.van ?? '17:00', tot: tijd?.tot ?? '18:00' }
  );
  const [fout, setFout] = useState<{ titel: string; tekst: string } | null>(null);
  const [vraagOffline, setVraagOffline] = useState(false);
  const zet = (n: Partial<Velden>) => {
    setV((oud) => ({ ...oud, ...n }));
    setFout(null);
  };
  const veld = t.ondernemer.velden;

  const bewaar = () => {
    const gewicht = leesGetal(v.gewicht);
    const normaal = leesGetal(v.normaal);
    const prijs = leesGetal(v.prijs);
    const o = t.ondernemer.ontbreekt;
    const mist: string[] = [];
    if (!v.naam.trim()) mist.push(o.naam);
    if (!v.categorie) mist.push(o.soort);
    if (!v.inhoud.trim()) mist.push(o.inhoud);
    if (!(gewicht! > 0)) mist.push(o.gewicht);
    if (!(normaal! > 0)) mist.push(o.normaal);
    if (!(prijs! > 0)) mist.push(o.prijs);
    if (!v.datum) mist.push(o.datum);
    if (!v.van || !v.tot) mist.push(o.ophalen);
    if (mist.length) {
      setFout({ titel: t.ondernemer.nietCompleet, tekst: t.ondernemer.vulIn(mist) });
      return;
    }
    if (v.datumsoort === 'TGT' && v.datum < vandaag()) {
      setFout({ titel: t.ondernemer.overDatum, tekst: t.ondernemer.overDatumUitleg });
      return;
    }
    const item: AanbodItem = {
      ...(bestaand ?? {}),
      id: bestaand?.id ?? nieuwId('a'),
      ondernemerId: props.ondernemerId,
      naam: v.naam.trim(),
      categorie: v.categorie!,
      inhoud: v.inhoud.trim(),
      aantal: v.aantal,
      gewichtKg: gewicht!,
      normaal: normaal!,
      prijs: prijs!,
      datumsoort: v.datumsoort,
      datum: v.datum,
      van: v.van,
      tot: v.tot
    };
    wijzig((d) => bewaarAanbod(d, item));
    props.klaar({ toon: 'succes', titel: bestaand ? t.ondernemer.bewaard : t.ondernemer.staatOnline, tekst: t.ondernemer.bewaardUitleg(item.naam, item.aantal, item.prijs) });
  };

  return (
    <div className="ch-stapel">
      <Terug onClick={props.terug} />
      <h1 className="ch-titel">{bestaand ? t.ondernemer.wijzigProduct : t.ondernemer.nieuwProduct}</h1>

      <label className="ch-stapel ch-stapel--4">
        <span className="ch-veldlabel">{veld.naam}</span>
        <input className="ch-veld" type="text" value={v.naam} onChange={(e) => zet({ naam: e.target.value })} placeholder={veld.naamVoorbeeld} />
      </label>

      <fieldset className="ch-veldgroep">
        <legend className="ch-veldlabel">{veld.soort}</legend>
        <div className="ch-keuzes ch-keuzes--4">
          {CATEGORIEEN.map((c) => (
            <button key={c} type="button" className="ch-keuze" aria-pressed={v.categorie === c} onClick={() => zet({ categorie: c })}>
              <Icoon naam={c} />
              <span>{t.categorie[c]}</span>
            </button>
          ))}
        </div>
        <p className="ch-klein">{veld.nietToegestaan}</p>
      </fieldset>

      <label className="ch-stapel ch-stapel--4">
        <span className="ch-veldlabel">{veld.inhoud}</span>
        <input className="ch-veld" type="text" value={v.inhoud} onChange={(e) => zet({ inhoud: e.target.value })} placeholder={veld.inhoudVoorbeeld} />
      </label>

      <div className="ch-stapel ch-stapel--4">
        <span className="ch-veldlabel" id="aantal-label">
          {veld.aantal}
        </span>
        <div className="ch-teller" role="group" aria-labelledby="aantal-label">
          <button type="button" className="ch-knop ch-knop--tweede" aria-label={veld.minder} onClick={() => zet({ aantal: Math.max(0, v.aantal - 1) })}>
            −
          </button>
          <span className="ch-tekst ch-vet" aria-live="polite">
            {v.aantal}
          </span>
          <button type="button" className="ch-knop ch-knop--tweede" aria-label={veld.meer} onClick={() => zet({ aantal: v.aantal + 1 })}>
            +
          </button>
        </div>
      </div>

      <label className="ch-stapel ch-stapel--4">
        <span className="ch-veldlabel">{veld.gewicht}</span>
        <input className="ch-veld" type="text" inputMode="decimal" value={v.gewicht} onChange={(e) => zet({ gewicht: e.target.value })} placeholder="1,2" />
      </label>
      <label className="ch-stapel ch-stapel--4">
        <span className="ch-veldlabel">{veld.normaal}</span>
        <input className="ch-veld" type="text" inputMode="decimal" value={v.normaal} onChange={(e) => zet({ normaal: e.target.value })} placeholder="9,80" />
      </label>
      <label className="ch-stapel ch-stapel--4">
        <span className="ch-veldlabel">{veld.prijs}</span>
        <input className="ch-veld" type="text" inputMode="decimal" value={v.prijs} onChange={(e) => zet({ prijs: e.target.value })} placeholder="2,50" />
      </label>

      <fieldset className="ch-veldgroep">
        <legend className="ch-veldlabel">{veld.datum}</legend>
        <div className="ch-keuzes ch-keuzes--2">
          {(['THT', 'TGT'] as const).map((s) => (
            <button key={s} type="button" className="ch-keuze" aria-pressed={v.datumsoort === s} onClick={() => zet({ datumsoort: s })}>
              <span>{s}</span>
              <span className="ch-keuze__uitleg">{s === 'THT' ? veld.tht : veld.tgt}</span>
            </button>
          ))}
        </div>
        <input className="ch-veld" type="date" value={v.datum} onChange={(e) => zet({ datum: e.target.value })} aria-label={veld.datumLabel} />
      </fieldset>

      <div className="ch-stapel ch-stapel--4">
        <span className="ch-veldlabel">{veld.ophalen}</span>
        <div className="ch-keuzes ch-keuzes--2">
          <input className="ch-veld" type="time" value={v.van} onChange={(e) => zet({ van: e.target.value })} aria-label={veld.van} />
          <input className="ch-veld" type="time" value={v.tot} onChange={(e) => zet({ tot: e.target.value })} aria-label={veld.tot} />
        </div>
      </div>

      {fout ? (
        <Melding toon="fout" titel={fout.titel}>
          {fout.tekst}
        </Melding>
      ) : null}
      <Knop variant="hoofd" icoon="vinkje" breed onClick={bewaar}>
        {bestaand ? t.ondernemer.bewaar : t.ondernemer.zetOnlineKnop}
      </Knop>

      {bestaand ? (
        vraagOffline ? (
          <>
            <Melding toon="letop" titel={t.ondernemer.offlineVraag}>
              {t.ondernemer.offlineUitleg}
            </Melding>
            <Knop
              variant="tweede"
              breed
              onClick={() => {
                wijzig((d) => haalOffline(d, bestaand.id));
                props.offline(bestaand.naam);
              }}
            >
              {t.ondernemer.jaOffline}
            </Knop>
          </>
        ) : (
          <Knop variant="stil" className="ch-links" onClick={() => setVraagOffline(true)}>
            {t.ondernemer.offlineHalen}
          </Knop>
        )
      ) : null}
    </div>
  );
}
