// Rol donateur: vast bedrag, geven door de ontvangcode te scannen, overzicht van de impact en het geefsaldo (FR-030 t/m FR-035).
import { useState } from 'react';
import { geef, vulAan, zetStandaardbedrag } from '../../data/acties';
import { bestedingVan, naamVan, saldoDonateur } from '../../data/afleiden';
import { euro, getal, kg, kortEuro, leesGetal, metKomma } from '../../data/formaat';
import { useGegevens } from '../../data/gegevens';
import { codeNaarTekst, tekstNaarCode } from '../../data/qr';
import type { Dataset } from '../../data/types';
import { Knop, Melding, Tegoedkaart } from '../../ds/componenten';
import { Scanner } from '../../qr/Scanner';
import { datumTekst, t } from '../../teksten';
import { Geschiedenis, MobielKader, Terug } from '../Kader';

type Tab = 'geven' | 'overzicht' | 'saldo';
type Scherm = { naam: 'geven' } | { naam: 'gegeven'; bedrag: number; aan: string } | { naam: 'overzicht' } | { naam: 'saldo' };
type Fout = 'scan' | 'bedrag' | 'saldo' | 'verkeerd';

const VASTE_BEDRAGEN = [2, 5, 10];
const DEMO_AANVULLING = 20;

export function Donateur({ id, naarStart }: { id: string; naarStart: () => void }) {
  const { data } = useGegevens();
  const [scherm, setScherm] = useState<Scherm>({ naam: 'geven' });
  const ga = (s: Scherm) => setScherm(s);
  const tab: Tab = scherm.naam === 'overzicht' ? 'overzicht' : scherm.naam === 'saldo' ? 'saldo' : 'geven';

  let inhoud;
  switch (scherm.naam) {
    case 'geven':
      inhoud = <GevenScherm id={id} ga={ga} />;
      break;
    case 'gegeven':
      inhoud = (
        <div className="ch-stapel">
          <Melding toon="succes" titel={t.donateur.gaf(scherm.bedrag, scherm.aan)}>
            {t.donateur.alleenEten(scherm.aan)}
          </Melding>
          <Tegoedkaart label={t.donateur.saldoNu} bedrag={saldoDonateur(data, id)} toelichting={t.donateur.blijft(standaard(data, id))} />
          <Knop variant="hoofd" breed onClick={() => ga({ naam: 'geven' })}>
            {t.app.klaar}
          </Knop>
          <Knop variant="tweede" breed onClick={() => ga({ naam: 'overzicht' })}>
            {t.donateur.bekijk}
          </Knop>
        </div>
      );
      break;
    case 'overzicht':
      inhoud = <OverzichtScherm id={id} />;
      break;
    case 'saldo':
      inhoud = <SaldoScherm id={id} />;
      break;
  }

  return (
    <MobielKader
      ondertitel={naamVan(data, id)}
      tabs={[
        { id: 'geven', label: t.donateur.tabs.geven, icoon: 'geven' },
        { id: 'overzicht', label: t.donateur.tabs.overzicht, icoon: 'klok' },
        { id: 'saldo', label: t.donateur.tabs.saldo, icoon: 'tegoed' }
      ]}
      tab={tab}
      onTab={(x) => ga({ naam: x })}
      naarStart={naarStart}
      scherm={JSON.stringify(scherm)}
    >
      {inhoud}
    </MobielKader>
  );
}

function standaard(d: Dataset, id: string): number {
  return d.donateurs.find((x) => x.id === id)?.standaardbedrag ?? 5;
}

function GevenScherm({ id, ga }: { id: string; ga: (s: Scherm) => void }) {
  const { data, wijzig } = useGegevens();
  const vast = standaard(data, id);
  const [eigenGekozen, setEigenGekozen] = useState(!VASTE_BEDRAGEN.includes(vast));
  const [eigen, setEigen] = useState(VASTE_BEDRAGEN.includes(vast) ? '' : metKomma(vast));
  const [scannen, setScannen] = useState(false);
  const [fout, setFout] = useState<Fout | null>(null);
  const [volgende, setVolgende] = useState(0);
  const saldo = saldoDonateur(data, id);
  const bedrag = eigenGekozen ? leesGetal(eigen) : vast;
  const geldig = bedrag !== null && bedrag > 0 ? bedrag : null;

  const foutTekst = (f: Fout) => (f === 'saldo' ? t.donateur.fouten.saldo(saldo) : t.donateur.fouten[f]);

  const controleer = (): boolean => {
    if (!geldig) {
      setFout('bedrag');
      setScannen(false);
      return false;
    }
    if (geldig > saldo + 0.0001) {
      setFout('saldo');
      setScannen(false);
      return false;
    }
    return true;
  };

  const verwerk = (tekst: string): boolean => {
    const code = tekstNaarCode(tekst);
    if (!code || code.soort !== 'ontvang') {
      setFout('verkeerd');
      return false;
    }
    if (!controleer()) return true;
    const u = geef(data, id, { id: code.naar, naam: code.naam }, geldig!);
    if (!u.ok) {
      setFout(u.fout);
      setScannen(false);
      return true;
    }
    wijzig(() => u.data);
    ga({ naam: 'gegeven', bedrag: geldig!, aan: code.naam });
    return true;
  };

  if (scannen && geldig) {
    const demoOntvanger = data.personen.ontvangers[volgende % data.personen.ontvangers.length];
    return (
      <div className="ch-stapel">
        <Terug
          onClick={() => {
            setScannen(false);
            setFout(null);
          }}
        />
        <h1 className="ch-titel">{t.donateur.geef(geldig)}</h1>
        <Scanner onCode={verwerk} tekst={t.donateur.richt} />
        {fout ? (
          <Melding toon="fout" titel={foutTekst(fout).titel}>
            {foutTekst(fout).tekst}
          </Melding>
        ) : null}
        <Knop
          variant="hoofd"
          breed
          onClick={() => {
            setVolgende((n) => n + 1);
            verwerk(codeNaarTekst({ soort: 'ontvang', naar: demoOntvanger, naam: naamVan(data, demoOntvanger) }));
          }}
        >
          {t.donateur.demoGescand}
        </Knop>
        <Knop variant="stil" className="ch-links" onClick={() => setFout('scan')}>
          {t.app.demoScanMislukt}
        </Knop>
      </div>
    );
  }

  return (
    <div className="ch-stapel">
      <div className="ch-stapel ch-stapel--4">
        <h1 className="ch-titel">{t.donateur.geven}</h1>
        <div className="ch-rijtje">
          <p className="ch-klein">
            {t.donateur.geefsaldo} <b className="ch-inkt">{euro(saldo)}</b>
          </p>
          <Knop variant="stil" onClick={() => ga({ naam: 'saldo' })}>
            {t.donateur.aanvullen}
          </Knop>
        </div>
      </div>
      <fieldset className="ch-veldgroep">
        <legend className="ch-veldlabel">{t.donateur.vastBedrag}</legend>
        <div className="ch-keuzes ch-keuzes--4">
          {VASTE_BEDRAGEN.map((b) => (
            <button
              key={b}
              type="button"
              className="ch-keuze ch-keuze--bedrag"
              aria-pressed={!eigenGekozen && vast === b}
              onClick={() => {
                setEigenGekozen(false);
                setFout(null);
                wijzig((d) => zetStandaardbedrag(d, id, b));
              }}
            >
              {kortEuro(b)}
            </button>
          ))}
          <button
            type="button"
            className="ch-keuze ch-keuze--bedrag"
            aria-pressed={eigenGekozen}
            onClick={() => {
              setEigenGekozen(true);
              setFout(null);
            }}
          >
            {t.donateur.eigen}
          </button>
        </div>
        {eigenGekozen ? (
          <label className="ch-stapel ch-stapel--4">
            <span className="ch-veldlabel">{t.donateur.eigenBedrag}</span>
            <input
              className="ch-veld"
              type="text"
              inputMode="decimal"
              value={eigen}
              placeholder={t.donateur.eigenVoorbeeld}
              onChange={(e) => {
                setEigen(e.target.value);
                setFout(null);
                const n = leesGetal(e.target.value);
                if (n !== null && n > 0) wijzig((d) => zetStandaardbedrag(d, id, Math.round(n * 100) / 100));
              }}
            />
          </label>
        ) : null}
      </fieldset>
      <p className="ch-tekst">{t.donateur.uitleg}</p>
      {fout ? (
        <Melding toon="fout" titel={foutTekst(fout).titel}>
          {foutTekst(fout).tekst}
        </Melding>
      ) : null}
      <Knop
        variant="hoofd"
        icoon="qr"
        breed
        onClick={() => {
          if (!controleer()) return;
          setFout(null);
          setScannen(true);
        }}
      >
        {t.donateur.scanEnGeef(geldig)}
      </Knop>
    </div>
  );
}

function OverzichtScherm({ id }: { id: string }) {
  const { data } = useGegevens();
  const giften = bestedingVan(data, id);
  const totaal = giften.reduce((s, g) => s + g.transactie.bedrag, 0);
  const mensen = new Set(giften.map((g) => g.transactie.naar)).size;
  const maaltijden = new Set(giften.flatMap((g) => g.aankopen)).size;
  const gered = giften.reduce((s, g) => s + g.kg, 0);
  const status = (g: (typeof giften)[number]) => {
    const winkels = g.winkels.join(', ');
    if (g.besteed >= 0.999) return t.donateur.besteedBij(winkels);
    if (g.besteed > 0) return t.donateur.deelsBesteed(winkels);
    return t.donateur.nietBesteed;
  };

  return (
    <div className="ch-stapel">
      <div className="ch-stapel ch-stapel--4">
        <h1 className="ch-titel">{t.donateur.watJeGaf}</h1>
        <p className="ch-klein">{t.donateur.totaal(totaal, mensen)}</p>
      </div>
      <div className="ch-tegels">
        <div className="ch-tegel">
          <p className="ch-klein">{t.donateur.maaltijden}</p>
          <p className="ch-tegel__getal">{getal(maaltijden)}</p>
        </div>
        <div className="ch-tegel">
          <p className="ch-klein">{t.donateur.voedselGered}</p>
          <p className="ch-tegel__getal">{kg(gered)}</p>
        </div>
      </div>
      <p className="ch-klein">{t.donateur.impactUitleg}</p>
      <h2 className="ch-kop">{t.donateur.jeGiften}</h2>
      <Geschiedenis
        regels={giften.map((g) => ({ tekst: naamVan(data, g.transactie.naar), datum: `${datumTekst(g.transactie.tijdstip)} · ${status(g)}`, bedrag: euro(g.transactie.bedrag) }))}
        leeg={t.donateur.nogGeenGiften}
      />
      <p className="ch-klein">{t.donateur.alleenNaam}</p>
    </div>
  );
}

function SaldoScherm({ id }: { id: string }) {
  const { data, wijzig, beginstand } = useGegevens();
  const [aangevuld, setAangevuld] = useState(false);
  return (
    <div className="ch-stapel">
      <h1 className="ch-titel">{t.donateur.jeGeefsaldo}</h1>
      {aangevuld ? (
        <Melding toon="succes" titel={t.donateur.toegevoegd(DEMO_AANVULLING)}>
          {t.donateur.demogeld}
        </Melding>
      ) : null}
      <Tegoedkaart label={t.donateur.jeGeefsaldo} bedrag={saldoDonateur(data, id)} toelichting={t.donateur.saldoUitleg}>
        <Knop
          variant="hoofd"
          icoon="plus"
          breed
          onClick={() => {
            wijzig((d) => vulAan(d, id, DEMO_AANVULLING));
            setAangevuld(true);
          }}
        >
          {t.donateur.demoVulAan(DEMO_AANVULLING)}
        </Knop>
      </Tegoedkaart>
      <Melding toon="info" titel={t.donateur.idealTitel}>
        {t.donateur.idealTekst}
      </Melding>
      <Knop
        variant="stil"
        className="ch-links"
        onClick={() => {
          beginstand();
          setAangevuld(false);
        }}
      >
        {t.app.demoBeginstand}
      </Knop>
    </div>
  );
}
