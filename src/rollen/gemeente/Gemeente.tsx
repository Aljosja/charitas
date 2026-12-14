// Rol gemeente: dashboard voor een laptop (B-047, B-053). Kerncijfers, verloop en uitsplitsing per kern en per type.
import { useMemo, useState } from 'react';
import { euro, euroHeel, getal, kgGetal } from '../../data/formaat';
import { useGegevens } from '../../data/gegevens';
import { Icoon, Knop, Label, Logo } from '../../ds/componenten';
import { t } from '../../teksten';
import { MATEN, SOORT, mooiMax, perType, perWijk, periodes, telOp, typesIn, type Cijfers, type Maat, type PeriodeSoort } from './cijfers';
import './gemeente.css';

const AANTAL: Record<PeriodeSoort, number> = { week: 8, maand: 6 };

function mensen(n: number): string {
  return n === 0 ? '0' : n < 5 ? t.gemeente.minderDan5 : getal(n);
}

// Aantallen mensen onder de 5 tonen we nergens precies, ook niet in een tegel of de grafiek (QA-004).
const FORMAAT: Record<Maat, (x: number) => string> = {
  ontvangers: mensen,
  ondernemers: getal,
  kg: (x) => kgGetal(x) + ' kg',
  afhaal: getal,
  gedoneerd: euro,
  vergoed: euro
};

const AS: Record<Maat, (x: number) => string> = {
  ontvangers: getal,
  ondernemers: getal,
  kg: (x) => getal(x) + ' kg',
  afhaal: getal,
  gedoneerd: euroHeel,
  vergoed: euroHeel
};

function Rij({ naam, c, kop = 'th' }: { naam: string; c: Cijfers; kop?: 'th' }) {
  return (
    <tr>
      {kop === 'th' ? <th scope="row">{naam}</th> : null}
      <td>{mensen(c.ontvangers)}</td>
      <td>{getal(c.ondernemers)}</td>
      <td>{getal(c.afhaal)}</td>
      <td>{kgGetal(c.kg)}</td>
      <td>{euro(c.gedoneerd)}</td>
      <td>{euro(c.vergoed)}</td>
    </tr>
  );
}

export function Gemeente({ naarStart }: { naarStart: () => void }) {
  const { data } = useGegevens();
  const [soort, setSoort] = useState<PeriodeSoort>('week');
  const [maat, setMaat] = useState<Maat>('kg');
  const [tabel, setTabel] = useState(false);

  const lijst = useMemo(() => periodes(soort, AANTAL[soort]), [soort]);
  const reeks = useMemo(() => lijst.map((p) => ({ p, c: telOp(data, p) })), [data, lijst]);
  const nu = reeks[reeks.length - 1];
  const vorig = reeks[reeks.length - 2];
  const eenheid = soort === 'week' ? t.gemeente.vorigeWeek : t.gemeente.vorigeMaand;
  const top = mooiMax(Math.max(...reeks.map((x) => x.c[maat])));
  const maatLabel = t.gemeente.maten[maat];
  const maatKlein = maatLabel.charAt(0).toLowerCase() + maatLabel.slice(1);
  const k = t.gemeente.kolommen;

  const verschil = (m: Maat) => {
    const a = nu.c[m];
    const b = vorig.c[m];
    if (SOORT[m] === 'aantal') {
      const d = a - b;
      return d === 0 ? t.gemeente.gelijk(eenheid) : t.gemeente.tov((d > 0 ? '+' : '−') + Math.abs(d), eenheid);
    }
    const pct = b ? Math.round(((a - b) / b) * 100) : 0;
    return pct === 0 ? t.gemeente.gelijk(eenheid) : t.gemeente.tov((pct > 0 ? '+' : '−') + Math.abs(pct) + '%', eenheid);
  };

  return (
    <div className="gem">
      <header className="gem__kop">
        <div className="gem__breed gem__kopregel">
          <Logo />
          <span className="ch-kop">{t.app.naam}</span>
          <span className="ch-klein gem__groei">{t.gemeente.dashboard(data.gemeente.naam)}</span>
          <Label toon="neutraal" icoon="info">
            {t.gemeente.demoCijfers}
          </Label>
          <Knop variant="stil" onClick={naarStart}>
            {t.app.wisselRol}
          </Knop>
        </div>
      </header>

      <main className="gem__breed gem__inhoud">
        <section className="gem__rij">
          <div className="ch-stapel ch-stapel--4">
            <h1 className="ch-titel gem__titel">{t.gemeente.kerncijfers}</h1>
            <p className="ch-tekst">{soort === 'week' ? t.gemeente.dezeWeek(nu.p.titel) : t.gemeente.dezeMaand(nu.p.titel)}</p>
          </div>
          <div role="group" aria-label={t.gemeente.periode} className="gem__seggroep">
            {(['week', 'maand'] as const).map((s) => (
              <button key={s} type="button" className="gem__seg" aria-pressed={soort === s} onClick={() => setSoort(s)}>
                {s === 'week' ? t.gemeente.perWeek : t.gemeente.perMaand}
              </button>
            ))}
          </div>
        </section>

        <section aria-label={t.gemeente.kerncijfers} className="gem__tegels">
          {MATEN.map((m) => (
            <div key={m} className="gem__tegel">
              <p className="ch-klein">{t.gemeente.maten[m]}</p>
              <p className="gem__getal">{FORMAAT[m](nu.c[m])}</p>
              <p className="ch-klein">{verschil(m)}</p>
            </div>
          ))}
        </section>

        <section className="gem__blok">
          <div className="gem__rij gem__rij--midden">
            <h2 className="ch-kop">{t.gemeente.verloop(maatKlein)}</h2>
            <Knop variant="stil" onClick={() => setTabel((x) => !x)}>
              {tabel ? t.gemeente.toonGrafiek : t.gemeente.toonTabel}
            </Knop>
          </div>
          <div role="group" aria-label={t.gemeente.kiesCijfer} className="gem__chips">
            {MATEN.map((m) => (
              <button key={m} type="button" className="gem__chip" aria-pressed={maat === m} onClick={() => setMaat(m)}>
                {t.gemeente.maten[m]}
              </button>
            ))}
          </div>
          {tabel ? (
            <div className="gem__scroll">
              <table className="gem__tabel">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: '60%' }}>
                      {t.gemeente.periodeKolom}
                    </th>
                    <th scope="col">{maatLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  {reeks.map((x) => (
                    <tr key={x.p.id}>
                      <th scope="row" className="gem__normaal">
                        {x.p.lang}
                      </th>
                      <td>{FORMAAT[maat](x.c[maat])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="gem__grafiek">
              <div className="gem__as" aria-hidden="true">
                <span className="ch-klein">{AS[maat](top)}</span>
                <span className="ch-klein">{AS[maat](top / 2)}</span>
                <span className="ch-klein">0</span>
              </div>
              <div className="gem__plotkolom">
                <div className="gem__plot">
                  {reeks.map((x, i) => {
                    const laatste = i === reeks.length - 1;
                    const uitleg = `${x.p.lang}: ${FORMAAT[maat](x.c[maat])}`;
                    return (
                      <div key={x.p.id} className="gem__staaf" tabIndex={0} role="img" aria-label={uitleg}>
                        <span className="gem__tip">{uitleg}</span>
                        <span className="gem__waarde" style={{ visibility: laatste ? 'visible' : 'hidden' }}>
                          {FORMAAT[maat](x.c[maat])}
                        </span>
                        <span className="gem__balk" style={{ height: Math.max(0.5, (x.c[maat] / top) * 100) + '%', background: laatste ? 'var(--action)' : 'var(--line-strong)' }} />
                      </div>
                    );
                  })}
                </div>
                <div className="gem__labels" aria-hidden="true">
                  {reeks.map((x) => (
                    <span key={x.p.id} className="ch-klein">
                      {x.p.kort}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        <section className="ch-stapel">
          <div className="ch-stapel ch-stapel--4">
            <h2 className="ch-kop">{t.gemeente.perKern}</h2>
            <p className="ch-klein">{t.gemeente.perKernUitleg(nu.p.lang)}</p>
          </div>
          <div className="gem__scroll gem__kaart">
            <table className="gem__tabel" style={{ minWidth: 760 }}>
              <thead>
                <tr>
                  <th scope="col" style={{ width: '19%' }}>
                    {k.kern}
                  </th>
                  <th scope="col">{k.ontvangers}</th>
                  <th scope="col">{k.ondernemers}</th>
                  <th scope="col">{k.afhaal}</th>
                  <th scope="col">{k.kg}</th>
                  <th scope="col">{k.gedoneerd}</th>
                  <th scope="col">{k.vergoed}</th>
                </tr>
              </thead>
              <tbody>
                {data.gemeente.wijken.map((w) => (
                  <Rij key={w} naam={w} c={perWijk(data, nu.p, w)} />
                ))}
              </tbody>
              <tfoot>
                <Rij naam={t.gemeente.totaal} c={nu.c} />
              </tfoot>
            </table>
          </div>
        </section>

        <section className="ch-stapel">
          <div className="ch-stapel ch-stapel--4">
            <h2 className="ch-kop">{t.gemeente.perType}</h2>
            <p className="ch-klein">{t.gemeente.perTypeUitleg(nu.p.lang)}</p>
          </div>
          <div className="gem__scroll gem__kaart">
            <table className="gem__tabel" style={{ minWidth: 640 }}>
              <thead>
                <tr>
                  <th scope="col" style={{ width: '24%' }}>
                    {k.type}
                  </th>
                  <th scope="col">{k.ondernemers}</th>
                  <th scope="col">{k.ontvangers}</th>
                  <th scope="col">{k.afhaal}</th>
                  <th scope="col">{k.kg}</th>
                  <th scope="col">{k.vergoed}</th>
                </tr>
              </thead>
              <tbody>
                {typesIn(data).map((ty) => {
                  const c = perType(data, nu.p, ty);
                  return (
                    <tr key={ty}>
                      <th scope="row">{t.ondernemerType[ty]}</th>
                      <td>{getal(c.ondernemers)}</td>
                      <td>{mensen(c.ontvangers)}</td>
                      <td>{getal(c.afhaal)}</td>
                      <td>{kgGetal(c.kg)}</td>
                      <td>{euro(c.vergoed)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <p className="ch-klein gem__privacy">
          <Icoon naam="info" grootte={20} />
          <span>{t.gemeente.privacy}</span>
        </p>
      </main>
    </div>
  );
}
