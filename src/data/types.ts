// Gegevensmodel van Charitas, volgens SRS 3.5. Datums zijn ISO-tekst: 'jjjj-mm-dd' of een volledig tijdstip.

export type Categorie = 'brood' | 'gebak' | 'zuivel' | 'vlees' | 'groente' | 'fruit' | 'maaltijd' | 'boodschappen';
export const CATEGORIEEN: Categorie[] = ['brood', 'gebak', 'zuivel', 'vlees', 'groente', 'fruit', 'maaltijd', 'boodschappen'];

export type OndernemerType = 'bakker' | 'supermarkt' | 'groenteboer';

export interface Gemeente {
  naam: string;
  wijken: string[];
}

export interface Ontvanger {
  id: string;
  gebruikersnaam: string;
  wijk: string;
}

export interface Ondernemer {
  id: string;
  naam: string;
  type: OndernemerType;
  adres: string;
  wijk: string;
  /** Afstand tot de ontvanger in meters; in R0 een vaste demowaarde. */
  afstandM: number;
  /** Datum waarop de ondernemer meedoet. */
  sinds: string;
}

export interface Donateur {
  id: string;
  gebruikersnaam: string;
  standaardbedrag: number;
}

export interface AanbodItem {
  id: string;
  ondernemerId: string;
  naam: string;
  categorie: Categorie;
  inhoud: string;
  /** Hoeveel er nog te reserveren is. */
  aantal: number;
  gewichtKg: number;
  normaal: number;
  prijs: number;
  datumsoort: 'THT' | 'TGT';
  datum: string;
  van: string;
  tot: string;
  offline?: boolean;
  /** Demo voor scenario S-06: iemand anders reserveert het laatste stuk net eerder. */
  demoWordtOp?: boolean;
}

export type ReserveringStatus = 'open' | 'opgehaald' | 'geannuleerd';

export interface ReserveringProduct {
  aanbodId: string;
  naam: string;
  categorie: Categorie;
  inhoud: string;
  prijs: number;
  gewichtKg: number;
}

export interface Reservering {
  id: string;
  ondernemerId: string;
  ontvangerId: string;
  /** Kopie van de producten op het moment van reserveren (1 stuk per product). */
  producten: ReserveringProduct[];
  bedrag: number;
  status: ReserveringStatus;
  tijdstip: string;
}

export type TransactieSoort = 'donatie' | 'aankoop' | 'toekenning' | 'opwaardering';

/** Transacties worden alleen toegevoegd, nooit gewijzigd of verwijderd (SRS 3.5). */
export interface Transactie {
  id: string;
  soort: TransactieSoort;
  bedrag: number;
  /** Id van wie betaalt; leeg bij toekenning en opwaardering. */
  van: string | null;
  /** Id van wie ontvangt. */
  naar: string;
  tijdstip: string;
  reserveringId?: string;
  /** Gered voedsel bij een aankoop. */
  kg?: number;
}

export interface Dataset {
  formaat: 'charitas-dataset';
  versie: 1;
  /** Datum waar de gegevens bij horen. Bij verschuiven: alle datums schuiven mee naar vandaag. */
  peildatum: string;
  verschuiven: boolean;
  gemeente: Gemeente;
  ontvangers: Ontvanger[];
  ondernemers: Ondernemer[];
  donateurs: Donateur[];
  aanbod: AanbodItem[];
  reserveringen: Reservering[];
  transacties: Transactie[];
  /** Wie je bent in elke rol; in het rolmenu te wisselen. */
  personen: { ontvangers: string[]; ondernemers: string[]; donateurs: string[] };
}
