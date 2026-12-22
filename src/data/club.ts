/**
 * Vereinsdaten, die auf mehreren Seiten erscheinen. Hier ändern –
 * Startseite, "Über uns" und Sponsoring ziehen nach.
 */
export const club = {
  members: '150+',
  activePlayers: '64',
  founded: 2021,
};

export type Place = {name: string; address: string; map: string};

/** Trainingsorte mit ihrem Eintrag bei Google Maps */
export const places: Record<'sportpark' | 'buergerhaus', Place> = {
  sportpark: {
    name: 'Sportpark Lerchenhübel',
    address: 'Eckstraße 133, 66424 Homburg',
    map: 'https://www.google.com/maps/place/DC+Kirrberg+e.V./@49.3089097,7.3675048,17z/data=!4m6!3m5!1s0x4795db644ab7afa1:0xbe4ef0be0ef396c6!8m2!3d49.308369!4d7.3686498!16s%2Fg%2F11rj90stk9',
  },
  buergerhaus: {
    name: 'Bürgerhaus Kirrberg',
    address: 'Ortsstraße 1, 66424 Homburg',
    map: 'https://www.google.com/maps/search/?api=1&query=B%C3%BCrgerhaus%20Kirrberg%2C%2066424%20Homburg',
  },
};

export type Training = {
  id: string;
  title: string;
  days: string;
  /** Wochentage, 1 = Montag */
  weekdays: number[];
  /** Ein Satz für die Startseite */
  text: string;
  start: string;
  end?: string;
  place: Place;
};

export const trainings: Training[] = [
  {
    id: 'offen',
    title: 'Offenes Training',
    days: 'Di, Do, Fr',
    weekdays: [2, 4, 5],
    text: 'Jeder ist willkommen. Einfach vorbeikommen und mitwerfen.',
    start: '18:00',
    place: places.sportpark,
  },
  {
    id: 'damen',
    title: 'Damentraining',
    days: 'Montags',
    weekdays: [1],
    text: 'Für alle Frauen, die Darts spielen oder es lernen wollen.',
    start: '18:00',
    place: places.buergerhaus,
  },
  {
    id: 'jugend',
    title: 'Jugendtraining',
    days: 'Mittwochs',
    weekdays: [3],
    text: 'Für Kinder und Jugendliche. Darts kann man bei uns ausleihen.',
    start: '17:00',
    end: '19:00',
    place: places.sportpark,
  },
];

export type Title = {
  season: string;
  league: string;
  note: string;
};

/** Meistertitel der 1. Mannschaft, chronologisch */
export const titles: Title[] = [
  {season: '22/23', league: 'Saarliga 3', note: 'Meister & Aufstieg'},
  {season: '23/24', league: 'Saarliga 2', note: 'Meister & Aufstieg'},
  {season: '24/25', league: 'Saarliga 1', note: 'Meister als Aufsteiger'},
  {season: '25/26', league: 'Saarliga 1', note: 'Titel verteidigt'},
];
