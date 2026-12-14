// Startscherm: rol kiezen (FR-001), wie je bent, installeren, partners (FR-027) en de gegevens (FR-003, FR-006).
import { useRef, useState } from 'react';
import type { Keuze, Rol } from '../App';
import { useGegevens } from '../data/gegevens';
import { naamVan } from '../data/afleiden';
import { CategorieTegel, Icoon, Knop, Logo, Melding, type IcoonNaam } from '../ds/componenten';
import { useInstalleren } from '../pwa/installeren';
import { t } from '../teksten';

const ROLLEN: { id: Rol; icoon: IcoonNaam }[] = [
  { id: 'ontvanger', icoon: 'ik' },
  { id: 'ondernemer', icoon: 'winkel' },
  { id: 'donateur', icoon: 'geven' },
  { id: 'gemeente', icoon: 'locatie' }
];

export function Startscherm({ keuze, zet }: { keuze: Keuze; zet: (k: Partial<Keuze>) => void }) {
  const { data, beginstand, inlezen } = useGegevens();
  const [vraag, setVraag] = useState(false);
  const [bericht, setBericht] = useState<null | 'terug' | 'ingelezen' | 'mislukt'>(null);
  const bestand = useRef<HTMLInputElement>(null);
  const installeren = useInstalleren();

  const personen: { rol: 'ontvanger' | 'ondernemer' | 'donateur'; ids: string[] }[] = [
    { rol: 'ontvanger', ids: data.personen.ontvangers },
    { rol: 'ondernemer', ids: data.personen.ondernemers },
    { rol: 'donateur', ids: data.personen.donateurs }
  ];

  return (
    <div className="app-mobiel">
      <main className="app-mobiel__inhoud">
        <header className="app-kop">
          <Logo />
          <span className="ch-kop app-kop__naam">{t.app.naam}</span>
        </header>

        <div className="ch-stapel ch-stapel--4">
          <h1 className="ch-titel">{t.start.titel}</h1>
          <p className="ch-klein">{t.start.uitleg}</p>
        </div>

        {installeren.kan ? (
          <Melding
            toon="info"
            titel={t.start.installeerTitel}
            actie={
              <Knop variant="hoofd" icoon="telefoon" onClick={installeren.installeer}>
                {t.start.installeer}
              </Knop>
            }
          >
            {t.start.installeerUitleg}
          </Melding>
        ) : null}

        <div className="ch-kaart">
          {ROLLEN.map((r) => (
            <button key={r.id} type="button" className="ch-rij" onClick={() => zet({ rol: r.id })}>
              <span className="ch-cattegel">
                <Icoon naam={r.icoon} />
              </span>
              <span className="ch-regel__tekst">
                <span className="ch-tekst ch-vet">{t.start.rollen[r.id].naam}</span>
                <span className="ch-klein">{t.start.rollen[r.id].uitleg}</span>
              </span>
              <Icoon naam="pijl" grootte={20} />
            </button>
          ))}
        </div>

        <h2 className="ch-kop">{t.start.wieBenJe}</h2>
        <div className="ch-stapel ch-stapel--12">
          {personen.map((p) => (
            <label key={p.rol} className="ch-stapel ch-stapel--4">
              <span className="ch-veldlabel">{t.start.rollen[p.rol].naam}</span>
              <select className="ch-veld" value={keuze[p.rol]} onChange={(e) => zet({ [p.rol]: e.target.value })}>
                {p.ids.map((id) => (
                  <option key={id} value={id}>
                    {naamVan(data, id)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>

        <h2 className="ch-kop">{t.start.partners}</h2>
        <div className="ch-kaart">
          {data.ondernemers.map((w) => (
            <div key={w.id} className="ch-regel">
              <CategorieTegel naam="winkel" />
              <span className="ch-regel__tekst">
                <span className="ch-tekst ch-vet">{w.naam}</span>
                <span className="ch-klein">{t.ondernemerType[w.type]}</span>
              </span>
            </div>
          ))}
        </div>

        <h2 className="ch-kop">{t.start.gegevensKop}</h2>
        <p className="ch-klein">{t.start.gegevensUitleg(data.gemeente.naam)}</p>
        {bericht === 'terug' ? <Melding toon="succes" titel={t.start.beginstandKlaar} /> : null}
        {bericht === 'ingelezen' ? <Melding toon="succes" titel={t.start.inlezenGelukt} /> : null}
        {bericht === 'mislukt' ? (
          <Melding toon="fout" titel={t.start.inlezenMislukt}>
            {t.start.inlezenMisluktUitleg}
          </Melding>
        ) : null}
        {vraag ? (
          <>
            <Melding toon="letop" titel={t.start.beginstandVraag}>
              {t.start.beginstandUitleg}
            </Melding>
            <Knop
              variant="hoofd"
              breed
              onClick={() => {
                beginstand();
                setVraag(false);
                setBericht('terug');
              }}
            >
              {t.start.beginstandJa}
            </Knop>
            <Knop variant="tweede" breed onClick={() => setVraag(false)}>
              {t.start.beginstandNee}
            </Knop>
          </>
        ) : (
          <Knop variant="tweede" breed onClick={() => (setVraag(true), setBericht(null))}>
            {t.start.beginstand}
          </Knop>
        )}
        <Knop variant="tweede" breed icoon="plus" onClick={() => bestand.current?.click()}>
          {t.start.inlezen}
        </Knop>
        <p className="ch-klein">{t.start.inlezenUitleg}</p>
        <input
          ref={bestand}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            setVraag(false);
            setBericht((await inlezen(f)) ? 'ingelezen' : 'mislukt');
          }}
        />
        <p className="ch-klein">{t.start.offline}</p>
      </main>
    </div>
  );
}
