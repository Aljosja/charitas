// Rol ontvanger: tegoed, aanbod per winkel, reserveren, betalen met een QR-code en de ontvangcode (FR-010 t/m FR-016).
import { useState } from 'react';
import { annuleerDoorOntvanger, ontvangDemogift, reserveer, verwerkBetaling } from '../../data/acties';
import {
  beschikbaarVan,
  naamVan,
  ondernemerVan,
  onlineAanbod,
  openReserveringenVan,
  ophaaltijdVan,
  transactiesVan,
  vastVan
} from '../../data/afleiden';
import { centen, euro } from '../../data/formaat';
import { dagenTussen, vandaag } from '../../data/datum';
import { useGegevens } from '../../data/gegevens';
import { betaalcodeVoor, codeNaarTekst } from '../../data/qr';
import type { Dataset, Reservering } from '../../data/types';
import { Actiebalk, Aanbod, CategorieTegel, Icoon, Knop, Melding, Tegoedkaart } from '../../ds/componenten';
import { QrCode } from '../../qr/QrCode';
import { datumTekst, t } from '../../teksten';
import { Geschiedenis, MobielKader, ProductLijst, Terug } from '../Kader';

type Tab = 'tegoed' | 'aanbod' | 'ik';
type Scherm =
  | { naam: 'tegoed'; bericht?: 'geannuleerd' }
  | { naam: 'aanbod' }
  | { naam: 'winkel'; winkel: string }
  | { naam: 'gereserveerd'; reservering: string }
  | { naam: 'betalen'; reservering: string }
  | { naam: 'betaald'; bedrag: number; winkel: string }
  | { naam: 'ik'; gekregen?: number };

const DEMO_GIFT = 5;
const NIEUW_DAGEN = 21;

function tijdVan(d: Dataset, ondernemerId: string): string {
  const o = ophaaltijdVan(d, ondernemerId);
  return o ? t.tijdvak(o.van, o.tot) : '';
}

export function Ontvanger({ id, naarStart }: { id: string; naarStart: () => void }) {
  const { data, wijzig } = useGegevens();
  const [scherm, setScherm] = useState<Scherm>({ naam: 'tegoed' });
  const ga = (s: Scherm) => setScherm(s);

  const tab: Tab = scherm.naam === 'ik' ? 'ik' : scherm.naam === 'aanbod' || scherm.naam === 'winkel' || scherm.naam === 'gereserveerd' ? 'aanbod' : 'tegoed';
  const beschikbaar = beschikbaarVan(data, id);
  const naam = naamVan(data, id);

  let inhoud;
  switch (scherm.naam) {
    case 'tegoed':
      inhoud = <TegoedScherm id={id} bericht={scherm.bericht} ga={ga} />;
      break;
    case 'aanbod':
      inhoud = <AanbodScherm id={id} ga={ga} />;
      break;
    case 'winkel':
      inhoud = <WinkelScherm id={id} winkelId={scherm.winkel} ga={ga} />;
      break;
    case 'gereserveerd': {
      const r = data.reserveringen.find((x) => x.id === scherm.reservering);
      inhoud = r ? <GereserveerdScherm r={r} ga={ga} /> : null;
      break;
    }
    case 'betalen': {
      const r = data.reserveringen.find((x) => x.id === scherm.reservering);
      inhoud = r ? (
        <BetalenScherm
          r={r}
          naam={naam}
          ga={ga}
          onGescand={() => {
            const code = betaalcodeVoor(r, naam);
            wijzig((d) => {
              const u = verwerkBetaling(d, code, null);
              return u.ok ? u.data : d;
            });
            ga({ naam: 'betaald', bedrag: r.bedrag, winkel: r.ondernemerId });
          }}
        />
      ) : null;
      break;
    }
    case 'betaald':
      inhoud = (
        <div className="ch-stapel">
          <Melding toon="succes" titel={t.ontvanger.betaald}>
            {t.ontvanger.betaaldUitleg(scherm.bedrag, naamVan(data, scherm.winkel))}
          </Melding>
          <Tegoedkaart label={t.ontvanger.tegoedNu} bedrag={beschikbaar} toelichting={vastVan(data, id) > 0 ? t.ontvanger.nogVast(vastVan(data, id)) : undefined} />
          <Knop variant="hoofd" breed onClick={() => ga({ naam: 'tegoed' })}>
            {t.app.klaar}
          </Knop>
        </div>
      );
      break;
    case 'ik':
      inhoud = (
        <div className="ch-stapel">
          <h1 className="ch-titel">{t.ontvanger.ontvangcode}</h1>
          <p className="ch-tekst">{t.ontvanger.ontvangUitleg}</p>
          <QrCode tekst={codeNaarTekst({ soort: 'ontvang', naar: id, naam })} label={t.ontvanger.ontvangcode} />
          <p className="ch-klein" style={{ textAlign: 'center' }}>
            {t.ontvanger.donateurs} <b className="ch-gebruikersnaam">{naam}</b>
          </p>
          {scherm.gekregen ? (
            <Melding toon="succes" titel={t.ontvanger.kreeg(scherm.gekregen)}>
              {t.ontvanger.kreegUitleg(beschikbaar)}
            </Melding>
          ) : null}
          <Knop
            variant="tweede"
            icoon="geven"
            breed
            onClick={() => {
              wijzig((d) => ontvangDemogift(d, id, DEMO_GIFT));
              ga({ naam: 'ik', gekregen: DEMO_GIFT });
            }}
          >
            {t.ontvanger.demoOntvang(DEMO_GIFT)}
          </Knop>
        </div>
      );
      break;
  }

  const schermSleutel = JSON.stringify(scherm);
  return (
    <MobielKader
      ondertitel={naam}
      tabs={[
        { id: 'tegoed', label: t.ontvanger.tabs.tegoed, icoon: 'tegoed' },
        { id: 'aanbod', label: t.ontvanger.tabs.aanbod, icoon: 'winkel' },
        { id: 'ik', label: t.ontvanger.tabs.ik, icoon: 'ik' }
      ]}
      tab={tab}
      onTab={(x) => ga({ naam: x })}
      naarStart={naarStart}
      scherm={schermSleutel}
    >
      {inhoud}
    </MobielKader>
  );
}

function TegoedScherm({ id, bericht, ga }: { id: string; bericht?: 'geannuleerd'; ga: (s: Scherm) => void }) {
  const { data } = useGegevens();
  const open = openReserveringenVan(data, id);
  const vast = vastVan(data, id);
  const regels = transactiesVan(data, id)
    .slice(0, 6)
    .map((tx) => {
      const af = tx.van === id;
      const tekst = af ? t.ontvanger.geschiedenis.betaald(naamVan(data, tx.naar)) : tx.soort === 'toekenning' ? t.ontvanger.geschiedenis.toekenning : t.ontvanger.geschiedenis.gekregen;
      return { tekst, datum: datumTekst(tx.tijdstip), bedrag: (af ? '− ' : '+ ') + euro(tx.bedrag) };
    });

  return (
    <div className="ch-stapel">
      {bericht === 'geannuleerd' ? (
        <Melding toon="info" titel={t.ontvanger.geannuleerdTitel}>
          {t.ontvanger.geannuleerdTekst}
        </Melding>
      ) : null}
      {open.length === 0 ? (
        <Tegoedkaart label={t.ontvanger.tegoed} bedrag={beschikbaarVan(data, id)}>
          <Knop variant="hoofd" icoon="winkel" breed onClick={() => ga({ naam: 'aanbod' })}>
            {t.ontvanger.bekijkAanbod}
          </Knop>
        </Tegoedkaart>
      ) : (
        <>
          <Tegoedkaart label={t.ontvanger.tegoed} bedrag={beschikbaarVan(data, id)} toelichting={t.ontvanger.vast(vast, open.length)} />
          <div className="ch-stapel ch-stapel--4">
            <h2 className="ch-kop">{t.ontvanger.jeReserveringen}</h2>
            <p className="ch-klein">{t.ontvanger.tikReservering}</p>
          </div>
          <div className="ch-stapel ch-stapel--12">
            {open.map((r) => (
              <Aanbod
                key={r.id}
                winkel={naamVan(data, r.ondernemerId)}
                omschrijving={t.app.producten(r.producten.length)}
                prijs={euro(r.bedrag)}
                ophaaltijd={tijdVan(data, r.ondernemerId)}
                onClick={() => ga({ naam: 'winkel', winkel: r.ondernemerId })}
              />
            ))}
          </div>
        </>
      )}
      <h2 className="ch-kop">{t.ontvanger.geschiedenisKop}</h2>
      <Geschiedenis regels={regels} leeg={t.ontvanger.nogNiets} />
    </div>
  );
}

function AanbodScherm({ id, ga }: { id: string; ga: (s: Scherm) => void }) {
  const { data } = useGegevens();
  const vandaagIso = vandaag();
  const winkels = data.ondernemers
    .map((w) => {
      const lijst = onlineAanbod(data, w.id).filter((a) => a.datumsoort !== 'TGT' || a.datum >= vandaagIso);
      const beschikbaar = lijst.filter((a) => a.aantal > 0);
      const gereserveerd = openReserveringenVan(data, id).some((r) => r.ondernemerId === w.id);
      return { w, lijst, beschikbaar, gereserveerd };
    })
    .filter((x) => x.beschikbaar.length > 0 || x.gereserveerd)
    .sort((a, b) => a.w.afstandM - b.w.afstandM);

  return (
    <div className="ch-stapel">
      <div className="ch-stapel ch-stapel--4">
        <h1 className="ch-titel">{t.ontvanger.winkels}</h1>
        <p className="ch-klein">{t.ontvanger.winkelsUitleg(beschikbaarVan(data, id))}</p>
      </div>
      {winkels.length === 0 ? <p className="ch-tekst">{t.ontvanger.geenWinkels}</p> : null}
      <div className="ch-stapel ch-stapel--12">
        {winkels.map(({ w, beschikbaar, gereserveerd }) => (
          <Aanbod
            key={w.id}
            winkel={w.naam}
            omschrijving={gereserveerd ? t.ontvanger.hierGereserveerd : t.app.producten(beschikbaar.length)}
            afstand={t.afstand(w.afstandM)}
            prijs={beschikbaar.length ? t.ontvanger.vanaf(Math.min(...beschikbaar.map((a) => a.prijs))) : undefined}
            ophaaltijd={tijdVan(data, w.id)}
            nieuw={dagenTussen(w.sinds, vandaagIso) <= NIEUW_DAGEN ? t.app.nieuw : undefined}
            onClick={() => ga({ naam: 'winkel', winkel: w.id })}
          />
        ))}
      </div>
    </div>
  );
}

function WinkelScherm({ id, winkelId, ga }: { id: string; winkelId: string; ga: (s: Scherm) => void }) {
  const { data, wijzig } = useGegevens();
  const [keuze, setKeuze] = useState<string[]>([]);
  const [netOp, setNetOp] = useState<string | null>(null);
  const w = ondernemerVan(data, winkelId);
  if (!w) return null;

  const hier = openReserveringenVan(data, id).find((r) => r.ondernemerId === winkelId);
  const vandaagIso = vandaag();
  const producten = onlineAanbod(data, winkelId).filter((a) => a.datumsoort !== 'TGT' || a.datum >= vandaagIso);
  const totaal = centen(producten.filter((a) => keuze.includes(a.id)).reduce((s, a) => s + a.prijs, 0));
  const beschikbaar = beschikbaarVan(data, id);
  const teWeinig = keuze.length > 0 && totaal > beschikbaar + 0.0001;
  const route = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(w.adres);

  const doeReserveer = () => {
    const u = reserveer(data, id, winkelId, keuze);
    if (u.ok) {
      wijzig(() => u.data);
      ga({ naam: 'gereserveerd', reservering: u.resultaat.id });
      return;
    }
    if (u.data) wijzig(() => u.data!);
    if (u.fout === 'op') {
      setNetOp(u.naam ?? '');
      setKeuze([]);
    }
  };

  return (
    <div className="ch-stapel">
      <Terug onClick={() => ga({ naam: 'aanbod' })}>{t.ontvanger.terugNaarWinkels}</Terug>
      <div className="ch-foto" role="img" aria-label={t.ontvanger.fotoVan(w.naam)}>
        <Icoon naam="winkel" grootte={32} />
        <span className="ch-klein">{t.ontvanger.fotoPlaatshouder}</span>
      </div>
      <h1 className="ch-titel">{w.naam}</h1>
      <div className="ch-stapel ch-stapel--12">
        <div className="ch-info">
          <Icoon naam="locatie" />
          <span className="ch-regel__tekst">
            <span className="ch-tekst">{w.adres}</span>
            <span className="ch-klein">{t.ontvanger.afstand(t.afstand(w.afstandM))}</span>
          </span>
        </div>
        <div className="ch-info">
          <Icoon naam="klok" />
          <span className="ch-tekst">{t.ontvanger.ophalen(tijdVan(data, w.id))}</span>
        </div>
        <a className="ch-knop ch-knop--tweede ch-links" href={route} target="_blank" rel="noopener">
          <Icoon naam="pijl" grootte={20} />
          <span>{t.ontvanger.route}</span>
        </a>
      </div>

      {hier ? (
        <>
          <h2 className="ch-kop">{t.ontvanger.jouwReservering}</h2>
          <ProductLijst producten={hier.producten} totaal={hier.bedrag} />
          <Knop variant="hoofd" icoon="qr" breed onClick={() => ga({ naam: 'betalen', reservering: hier.id })}>
            {t.ontvanger.betalen}
          </Knop>
          <Knop
            variant="stil"
            onClick={() => {
              wijzig((d) => annuleerDoorOntvanger(d, hier.id));
              ga({ naam: 'tegoed', bericht: 'geannuleerd' });
            }}
          >
            {t.ontvanger.annuleer}
          </Knop>
        </>
      ) : (
        <>
          <div className="ch-stapel ch-stapel--4">
            <h2 className="ch-kop">{t.ontvanger.kies}</h2>
            <p className="ch-klein">{t.ontvanger.kiesUitleg}</p>
          </div>
          <div className="ch-stapel ch-stapel--12">
            {producten.map((p) => {
              const op = p.aantal < 1;
              const gekozen = keuze.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  className="ch-product"
                  disabled={op}
                  aria-pressed={gekozen}
                  onClick={() => {
                    setNetOp(null);
                    setKeuze((k) => (k.includes(p.id) ? k.filter((x) => x !== p.id) : [...k, p.id]));
                  }}
                >
                  <CategorieTegel naam={p.categorie} />
                  <span className="ch-regel__tekst">
                    <span className="ch-tekst ch-vet">{p.naam}</span>
                    <span className="ch-klein">{op ? t.ontvanger.op : t.ontvanger.productRegel(p.inhoud, p.normaal)}</span>
                  </span>
                  <span className="ch-tekst ch-vet ch-nowrap">{euro(p.prijs)}</span>
                  <span className="ch-vak">{gekozen ? <Icoon naam="vinkje" grootte={20} /> : null}</span>
                </button>
              );
            })}
          </div>
          {netOp !== null ? (
            <Melding toon="fout" titel={t.ontvanger.netOp(netOp)}>
              {t.ontvanger.netOpUitleg}
            </Melding>
          ) : null}
          {teWeinig ? (
            <>
              <Melding toon="fout" titel={t.ontvanger.teWeinig}>
                {t.ontvanger.teWeinigUitleg(beschikbaar, totaal)}
              </Melding>
              <Actiebalk>
                <Knop variant="hoofd" breed disabled>
                  {t.ontvanger.teWeinig}
                </Knop>
              </Actiebalk>
            </>
          ) : keuze.length === 0 ? (
            <Actiebalk>
              <Knop variant="hoofd" breed disabled>
                {t.ontvanger.kiesEerst}
              </Knop>
            </Actiebalk>
          ) : (
            <>
              <p className="ch-klein">{t.ontvanger.vastUitleg}</p>
              <Actiebalk>
                <Knop variant="hoofd" icoon="vinkje" breed onClick={doeReserveer}>
                  {t.ontvanger.reserveer(totaal)}
                </Knop>
              </Actiebalk>
            </>
          )}
        </>
      )}
    </div>
  );
}

function GereserveerdScherm({ r, ga }: { r: Reservering; ga: (s: Scherm) => void }) {
  const { data } = useGegevens();
  return (
    <div className="ch-stapel">
      <Melding toon="succes" titel={t.ontvanger.gereserveerd}>
        {t.ontvanger.gereserveerdUitleg(naamVan(data, r.ondernemerId), tijdVan(data, r.ondernemerId), r.bedrag)}
      </Melding>
      <ProductLijst producten={r.producten} totaal={r.bedrag} />
      <p className="ch-tekst">{t.ontvanger.zoBetaalJe}</p>
      <Knop variant="hoofd" breed onClick={() => ga({ naam: 'tegoed' })}>
        {t.app.klaar}
      </Knop>
      <Knop variant="tweede" icoon="winkel" breed onClick={() => ga({ naam: 'aanbod' })}>
        {t.ontvanger.andereWinkels}
      </Knop>
    </div>
  );
}

function BetalenScherm({ r, naam, ga, onGescand }: { r: Reservering; naam: string; ga: (s: Scherm) => void; onGescand: () => void }) {
  const { data } = useGegevens();
  const [fout, setFout] = useState(false);

  // Op hetzelfde apparaat kan de rol ondernemer de code al hebben verwerkt.
  if (r.status === 'opgehaald') {
    return (
      <div className="ch-stapel">
        <Melding toon="succes" titel={t.ontvanger.betaald}>
          {t.ontvanger.betaaldUitleg(r.bedrag, naamVan(data, r.ondernemerId))}
        </Melding>
        <Knop variant="hoofd" breed onClick={() => ga({ naam: 'tegoed' })}>
          {t.app.klaar}
        </Knop>
      </div>
    );
  }

  return (
    <div className="ch-stapel">
      <Terug onClick={() => ga({ naam: 'tegoed' })} />
      <div className="ch-stapel ch-stapel--4" style={{ textAlign: 'center' }}>
        <p className="ch-klein">{t.ontvanger.betalenBij(naamVan(data, r.ondernemerId))}</p>
        <p className="ch-groot">{euro(r.bedrag)}</p>
        <p className="ch-klein">{t.app.producten(r.producten.length)}</p>
      </div>
      <QrCode tekst={codeNaarTekst(betaalcodeVoor(r, naam))} label={t.ontvanger.betaalcode} />
      <p className="ch-tekst" style={{ textAlign: 'center' }}>
        {t.ontvanger.laatScannen}
      </p>
      {fout ? (
        <Melding toon="fout" titel={t.app.scanMisluktTitel}>
          {t.ontvanger.scanMisluktUitleg}
        </Melding>
      ) : null}
      <Knop variant="hoofd" breed onClick={onGescand}>
        {t.ontvanger.demoGescand}
      </Knop>
      <Knop variant="stil" className="ch-links" onClick={() => setFout(true)}>
        {t.app.demoScanMislukt}
      </Knop>
    </div>
  );
}
