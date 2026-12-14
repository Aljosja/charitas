// Rol ondernemer: reserveringen van vandaag, afrekenen door te scannen, aanbod en vergoeding (FR-020 t/m FR-025).
import { useState } from 'react';
import { annuleerDoorOndernemer, verwerkBetaling } from '../../data/acties';
import { naamVan, ondernemerVan, ophaaltijdVan } from '../../data/afleiden';
import { centen, euro, kg } from '../../data/formaat';
import { vandaag } from '../../data/datum';
import { useGegevens } from '../../data/gegevens';
import { betaalcodeVoor, codeNaarTekst, tekstNaarCode } from '../../data/qr';
import type { Dataset, Reservering } from '../../data/types';
import { CategorieTegel, Icoon, Knop, Label, Melding } from '../../ds/componenten';
import { Scanner } from '../../qr/Scanner';
import { datumTekst, t } from '../../teksten';
import { Geschiedenis, MobielKader, ProductLijst, Terug } from '../Kader';
import { ProductFormulier } from './ProductFormulier';

type Bericht = { toon: 'succes' | 'info'; titel: string; tekst: string };
type Scherm =
  | { naam: 'vandaag'; bericht?: Bericht }
  | { naam: 'reservering'; reservering: string }
  | { naam: 'afrekenen'; reservering: string | null }
  | { naam: 'betaald'; bedrag: number; klant: string }
  | { naam: 'aanbod'; bericht?: Bericht }
  | { naam: 'product'; aanbod: string | null }
  | { naam: 'vergoeding' };
type Tab = 'vandaag' | 'aanbod' | 'vergoeding';

function dezeMaand(d: Dataset, id: string) {
  const maand = vandaag().slice(0, 7);
  const lijst = d.transacties.filter((x) => x.soort === 'aankoop' && x.naar === id && x.tijdstip.startsWith(maand));
  return {
    vergoeding: centen(lijst.reduce((s, x) => s + x.bedrag, 0)),
    kg: lijst.reduce((s, x) => s + (x.kg ?? 0), 0),
    keer: lijst.length
  };
}

export function Ondernemer({ id, naarStart }: { id: string; naarStart: () => void }) {
  const { data } = useGegevens();
  const [scherm, setScherm] = useState<Scherm>({ naam: 'vandaag' });
  const ga = (s: Scherm) => setScherm(s);
  const winkel = ondernemerVan(data, id);
  const tab: Tab = scherm.naam === 'aanbod' || scherm.naam === 'product' ? 'aanbod' : scherm.naam === 'vergoeding' ? 'vergoeding' : 'vandaag';

  let inhoud;
  switch (scherm.naam) {
    case 'vandaag':
      inhoud = <VandaagScherm id={id} bericht={scherm.bericht} ga={ga} />;
      break;
    case 'reservering': {
      const r = data.reserveringen.find((x) => x.id === scherm.reservering);
      inhoud = r ? <ReserveringScherm r={r} ga={ga} /> : null;
      break;
    }
    case 'afrekenen':
      inhoud = <AfrekenScherm key={scherm.reservering ?? 'los'} id={id} reserveringId={scherm.reservering} ga={ga} />;
      break;
    case 'betaald': {
      const m = dezeMaand(data, id);
      inhoud = (
        <div className="ch-stapel">
          <Melding toon="succes" titel={t.ondernemer.betaald}>
            {t.ondernemer.betaaldUitleg(scherm.bedrag, scherm.klant)}
          </Melding>
          <div className="ch-tegels">
            <div className="ch-tegel">
              <p className="ch-klein">{t.ondernemer.vergoedingMaand}</p>
              <p className="ch-tegel__getal ch-tegel__getal--klein">{euro(m.vergoeding)}</p>
            </div>
            <div className="ch-tegel">
              <p className="ch-klein">{t.ondernemer.geredMaand}</p>
              <p className="ch-tegel__getal ch-tegel__getal--klein">{kg(m.kg)}</p>
            </div>
          </div>
          <Knop variant="hoofd" breed onClick={() => ga({ naam: 'vandaag' })}>
            {t.app.klaar}
          </Knop>
        </div>
      );
      break;
    }
    case 'aanbod':
      inhoud = <AanbodScherm id={id} bericht={scherm.bericht} ga={ga} />;
      break;
    case 'product':
      inhoud = (
        <ProductFormulier
          ondernemerId={id}
          aanbodId={scherm.aanbod}
          terug={() => ga({ naam: 'aanbod' })}
          klaar={(bericht) => ga({ naam: 'aanbod', bericht })}
          offline={(naam) => ga({ naam: 'aanbod', bericht: { toon: 'info', titel: t.ondernemer.offlineGehaald, tekst: t.ondernemer.offlineGehaaldUitleg(naam) } })}
        />
      );
      break;
    case 'vergoeding':
      inhoud = <VergoedingScherm id={id} />;
      break;
  }

  return (
    <MobielKader
      ondertitel={winkel?.naam}
      tabs={[
        { id: 'vandaag', label: t.ondernemer.tabs.vandaag, icoon: 'klok' },
        { id: 'aanbod', label: t.ondernemer.tabs.aanbod, icoon: 'winkel' },
        { id: 'vergoeding', label: t.ondernemer.tabs.vergoeding, icoon: 'tegoed' }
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

function VandaagScherm({ id, bericht, ga }: { id: string; bericht?: Bericht; ga: (s: Scherm) => void }) {
  const { data } = useGegevens();
  const vandaagIso = vandaag();
  const eigen = data.reserveringen.filter((r) => r.ondernemerId === id);
  const open = eigen.filter((r) => r.status === 'open');
  const afgerond = eigen.filter((r) => r.status !== 'open' && r.tijdstip.startsWith(vandaagIso)).reverse();
  const tijd = ophaaltijdVan(data, id);

  return (
    <div className="ch-stapel">
      <div className="ch-stapel ch-stapel--4">
        <h1 className="ch-titel">{t.ondernemer.vandaagOphalen}</h1>
        <p className="ch-klein">{tijd ? t.ondernemer.vandaagUitleg(t.tijdvak(tijd.van, tijd.tot)) : t.ondernemer.vandaagUitlegZonderTijd}</p>
      </div>
      {bericht ? (
        <Melding toon={bericht.toon} titel={bericht.titel}>
          {bericht.tekst}
        </Melding>
      ) : null}
      <div className="ch-tegels">
        <div className="ch-tegel">
          <p className="ch-klein">{t.ondernemer.nogOpTeHalen}</p>
          <p className="ch-tegel__getal">{open.length}</p>
        </div>
        <div className="ch-tegel">
          <p className="ch-klein">{t.ondernemer.nogTeOntvangen}</p>
          <p className="ch-tegel__getal">{euro(open.reduce((s, r) => s + r.bedrag, 0))}</p>
        </div>
      </div>
      {open.length ? (
        <div className="ch-kaart">
          {open.map((r) => (
            <button key={r.id} type="button" className="ch-rij" onClick={() => ga({ naam: 'reservering', reservering: r.id })}>
              <span className="ch-regel__tekst">
                <span className="ch-tekst ch-vet">{naamVan(data, r.ontvangerId)}</span>
                <span className="ch-klein">{t.app.producten(r.producten.length)}</span>
              </span>
              <span className="ch-tekst ch-vet ch-nowrap">{euro(r.bedrag)}</span>
              <Icoon naam="pijl" grootte={20} />
            </button>
          ))}
        </div>
      ) : (
        <p className="ch-tekst">{t.ondernemer.allesOpgehaald}</p>
      )}
      <Knop variant="tweede" icoon="qr" breed onClick={() => ga({ naam: 'afrekenen', reservering: null })}>
        {t.ondernemer.scanZonder}
      </Knop>
      {afgerond.length ? (
        <>
          <h2 className="ch-kop">{t.ondernemer.afgerond}</h2>
          <div className="ch-kaart">
            {afgerond.map((r) => {
              const opgehaald = r.status === 'opgehaald';
              return (
                <div key={r.id} className="ch-regel">
                  <span className="ch-regel__tekst">
                    <span className="ch-tekst">{naamVan(data, r.ontvangerId)}</span>
                    <span className="ch-klein">
                      {t.app.producten(r.producten.length)} · {euro(r.bedrag)}
                    </span>
                  </span>
                  <Label toon={opgehaald ? 'succes' : 'neutraal'} icoon={opgehaald ? 'vinkje' : 'kruis'}>
                    {opgehaald ? t.ondernemer.opgehaald : t.ondernemer.geannuleerd}
                  </Label>
                </div>
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}

function ReserveringScherm({ r, ga }: { r: Reservering; ga: (s: Scherm) => void }) {
  const { data, wijzig } = useGegevens();
  const [vraag, setVraag] = useState(false);
  const naam = naamVan(data, r.ontvangerId);
  return (
    <div className="ch-stapel">
      <Terug onClick={() => ga({ naam: 'vandaag' })} />
      <div className="ch-stapel ch-stapel--4">
        <p className="ch-klein">{t.ondernemer.reserveringVan}</p>
        <h1 className="ch-titel">{naam}</h1>
      </div>
      <ProductLijst producten={r.producten} totaal={r.bedrag} />
      {r.status !== 'open' ? null : vraag ? (
        <>
          <Melding toon="letop" titel={t.ondernemer.annulerenVraag}>
            {t.ondernemer.annulerenUitleg(naam, r.bedrag)}
          </Melding>
          <Knop
            variant="hoofd"
            breed
            onClick={() => {
              wijzig((d) => annuleerDoorOndernemer(d, r.id));
              ga({ naam: 'vandaag', bericht: { toon: 'info', titel: t.ondernemer.geannuleerdTitel, tekst: t.ondernemer.geannuleerdTekst(naam, r.bedrag) } });
            }}
          >
            {t.ondernemer.jaAnnuleer}
          </Knop>
          <Knop variant="tweede" breed onClick={() => setVraag(false)}>
            {t.ondernemer.neeLaatStaan}
          </Knop>
        </>
      ) : (
        <>
          <Knop variant="hoofd" icoon="qr" breed onClick={() => ga({ naam: 'afrekenen', reservering: r.id })}>
            {t.ondernemer.afrekenen}
          </Knop>
          <Knop variant="stil" className="ch-links" onClick={() => setVraag(true)}>
            {t.ondernemer.nietOpgehaald}
          </Knop>
        </>
      )}
    </div>
  );
}

type ScanFout = 'scan' | 'onbekend' | 'andereWinkel' | 'alBetaald' | 'geannuleerd';

function AfrekenScherm({ id, reserveringId, ga }: { id: string; reserveringId: string | null; ga: (s: Scherm) => void }) {
  const { data, wijzig } = useGegevens();
  const [fout, setFout] = useState<ScanFout | null>(null);
  const r = reserveringId ? data.reserveringen.find((x) => x.id === reserveringId) : undefined;
  const naam = r ? naamVan(data, r.ontvangerId) : '';

  const verwerk = (tekst: string): boolean => {
    const code = tekstNaarCode(tekst);
    if (!code || code.soort !== 'aankoop') {
      setFout('onbekend');
      return false;
    }
    const u = verwerkBetaling(data, code, id);
    if (!u.ok) {
      setFout(u.fout);
      return false;
    }
    wijzig(() => u.data);
    ga({ naam: 'betaald', bedrag: u.resultaat.bedrag, klant: u.resultaat.naam });
    return true;
  };

  const foutTekst: Record<ScanFout, [string, string]> = {
    scan: [t.app.scanMisluktTitel, t.ondernemer.scanMisluktUitleg],
    onbekend: [t.scanner.onbekend, t.scanner.onbekendUitleg],
    andereWinkel: [t.ondernemer.andereWinkel, t.ondernemer.andereWinkelUitleg],
    alBetaald: [t.ondernemer.alBetaald, t.ondernemer.alBetaaldUitleg],
    geannuleerd: [t.ondernemer.codeGeannuleerd, t.ondernemer.codeGeannuleerdUitleg]
  };

  return (
    <div className="ch-stapel">
      <Terug onClick={() => ga(r ? { naam: 'reservering', reservering: r.id } : { naam: 'vandaag' })} />
      {r ? (
        <div className="ch-stapel ch-stapel--4" style={{ textAlign: 'center' }}>
          <p className="ch-klein">{t.ondernemer.afrekenenMet(naam)}</p>
          <p className="ch-groot">{euro(r.bedrag)}</p>
          <p className="ch-klein">{t.app.producten(r.producten.length)}</p>
        </div>
      ) : (
        <h1 className="ch-titel">{t.ondernemer.scanZonder}</h1>
      )}
      <Scanner onCode={verwerk} tekst={t.ondernemer.scanKlant} />
      {fout ? (
        <Melding toon="fout" titel={foutTekst[fout][0]}>
          {foutTekst[fout][1]}
        </Melding>
      ) : null}
      {r ? (
        <>
          <Knop variant="hoofd" breed onClick={() => verwerk(codeNaarTekst(betaalcodeVoor(r, naam)))}>
            {t.ondernemer.demoGescand}
          </Knop>
          <Knop variant="stil" className="ch-links" onClick={() => setFout('scan')}>
            {t.app.demoScanMislukt}
          </Knop>
        </>
      ) : null}
    </div>
  );
}

function AanbodScherm({ id, bericht, ga }: { id: string; bericht?: Bericht; ga: (s: Scherm) => void }) {
  const { data } = useGegevens();
  const lijst = data.aanbod.filter((a) => a.ondernemerId === id && !a.offline);
  const open = data.reserveringen.filter((r) => r.ondernemerId === id && r.status === 'open');
  return (
    <div className="ch-stapel">
      <div className="ch-stapel ch-stapel--4">
        <h1 className="ch-titel">{t.ondernemer.jeAanbod}</h1>
        <p className="ch-klein">{t.ondernemer.aanbodUitleg}</p>
      </div>
      {bericht ? (
        <Melding toon={bericht.toon} titel={bericht.titel}>
          {bericht.tekst}
        </Melding>
      ) : null}
      <Knop variant="hoofd" icoon="plus" breed onClick={() => ga({ naam: 'product', aanbod: null })}>
        {t.ondernemer.zetOnline}
      </Knop>
      {lijst.length ? (
        <div className="ch-kaart">
          {lijst.map((a) => {
            const gereserveerd = open.filter((r) => r.producten.some((p) => p.aanbodId === a.id)).length;
            return (
              <button key={a.id} type="button" className="ch-rij" onClick={() => ga({ naam: 'product', aanbod: a.id })}>
                <CategorieTegel naam={a.categorie} />
                <span className="ch-regel__tekst">
                  <span className="ch-tekst ch-vet">{a.naam}</span>
                  <span className="ch-klein">{t.ondernemer.prijsRegel(a.prijs, a.normaal)}</span>
                  <span className="ch-klein">{t.ondernemer.voorraadRegel(a.aantal, gereserveerd)}</span>
                </span>
                {a.aantal === 1 ? (
                  <Label toon="letop" icoon="letop">
                    {t.ondernemer.nogEen}
                  </Label>
                ) : null}
                {a.aantal === 0 ? (
                  <Label toon="neutraal" icoon="kruis">
                    {t.ondernemer.op}
                  </Label>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="ch-tekst">{t.ondernemer.niksOnline}</p>
      )}
    </div>
  );
}

function VergoedingScherm({ id }: { id: string }) {
  const { data, beginstand } = useGegevens();
  const m = dezeMaand(data, id);
  const maand = t.maanden[Number(vandaag().slice(5, 7)) - 1];
  const regels = data.transacties
    .filter((x) => x.soort === 'aankoop' && x.naar === id)
    .sort((a, b) => b.tijdstip.localeCompare(a.tijdstip))
    .slice(0, 6)
    .map((x) => {
      const r = x.reserveringId ? data.reserveringen.find((y) => y.id === x.reserveringId) : undefined;
      const naam = naamVan(data, x.van);
      return { tekst: r ? t.ondernemer.regel(naam, r.producten.length) : naam, datum: datumTekst(x.tijdstip), bedrag: '+ ' + euro(x.bedrag) };
    });
  return (
    <div className="ch-stapel">
      <h1 className="ch-titel">{t.ondernemer.vergoeding}</h1>
      <div className="ch-stapel ch-stapel--4">
        <p className="ch-klein">{t.ondernemer.ontvangenIn(maand)}</p>
        <p className="ch-groot">{euro(m.vergoeding)}</p>
        <p className="ch-klein">{t.ondernemer.vergoedingUitleg}</p>
      </div>
      <div className="ch-tegels">
        <div className="ch-tegel">
          <p className="ch-klein">{t.ondernemer.voedselGered}</p>
          <p className="ch-tegel__getal ch-tegel__getal--klein">{kg(m.kg)}</p>
        </div>
        <div className="ch-tegel">
          <p className="ch-klein">{t.ondernemer.keerOpgehaald}</p>
          <p className="ch-tegel__getal ch-tegel__getal--klein">{m.keer}</p>
        </div>
      </div>
      <h2 className="ch-kop">{t.ondernemer.laatst}</h2>
      <Geschiedenis regels={regels} leeg={t.ondernemer.nogNiets} />
      <Knop variant="stil" className="ch-links" onClick={beginstand}>
        {t.app.demoBeginstand}
      </Knop>
    </div>
  );
}
