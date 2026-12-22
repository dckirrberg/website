/**
 * Mannschaften im SADV-Ligabetrieb, Saison 2026/27 – eine Quelle für
 * Startseite, "Über uns" und "Teams & Ergebnisse".
 * Ligen laut den Spielplan-Kalendern in static/dateien/*_26_27.ics.
 */
export type Team = {
  short: string;
  name: string;
  league: string;
  info: string;
  /** Name der Mannschaft in den Kalenderdateien (CATEGORIES) */
  icsName: string;
  /** Kalenderdatei mit allen Spieltagen der Saison */
  calendar: string;
  /** Link zur Tabelle; ohne eigenen Link führt die Kachel zum Spielplan */
  tableUrl?: string;
};

export const SPIELPLAN_URL = 'https://spielplan.dckirrberg.de';

export const teams: Team[] = [
  {
    short: '1',
    name: 'DC Kirrberg 1',
    icsName: 'DC Kirrberg 1',
    league: 'Saarliga 1',
    info: 'Höchste saarländische Liga, Meister 24/25 und 25/26',
    calendar: '/dateien/DC_Kirrberg_1_Spieltage_26_27.ics',
  },
  {
    short: '2',
    name: 'DC Kirrberg 2',
    icsName: 'DC Kirrberg 2',
    league: 'Saarliga 2.2',
    info: 'Zweithöchste Spielklasse',
    calendar: '/dateien/DC_Kirrberg_2_Spieltage_26_27.ics',
  },
  {
    short: '3',
    name: 'DC Kirrberg 3',
    icsName: 'DC Kirrberg 3',
    league: 'Saarliga 2.1',
    info: 'Zweithöchste Spielklasse',
    calendar: '/dateien/DC_Kirrberg_3_Spieltage_26_27.ics',
  },
  {
    short: 'D',
    name: 'DCK Steelsisters',
    icsName: 'DC Kirrberg Steel Sisters',
    league: 'Saarliga 3.1',
    info: 'Ligabetrieb im SADV',
    calendar: '/dateien/DC_Kirrberg_Steel_Sisters_Spieltage_26_27.ics',
  },
  {
    short: 'W',
    name: 'DCK Warriors',
    icsName: 'DC Kirrberg Warriors',
    league: 'Saarliga 3.2',
    info: 'Ligabetrieb im SADV',
    calendar: '/dateien/DC_Kirrberg_Warriors_Spieltage_26_27.ics',
  },
  {
    short: 'B',
    name: 'DCK Blackout',
    icsName: 'DC Kirrberg Blackout',
    league: 'Saarliga 3.3',
    info: 'Ligabetrieb im SADV',
    calendar: '/dateien/DC_Kirrberg_Blackout_Spieltage_26_27.ics',
  },
  {
    short: 'K',
    name: 'DC Kirrberg KaDartstrophe',
    icsName: 'DC Kirrberg KaDartstrophe',
    league: 'Saarliga 3.6',
    info: 'Neu in der Saison 26/27',
    calendar: '/dateien/DC_Kirrberg_KaDartstrophe_Spieltage_26_27.ics',
  },
];
