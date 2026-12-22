import type {IconName} from '../components/ui/Icon';

export type NavItem = {
  label: string;
  to: string;
  icon: IconName;
  external?: boolean;
};

/** Hauptnavigation: wenige Punkte, mit Wörtern, die jeder versteht */
export const navItems: NavItem[] = [
  {label: 'Startseite', to: '/', icon: 'home'},
  {label: 'Training', to: '/#training', icon: 'clock'},
  {label: 'Mannschaften', to: '/ergebnisse', icon: 'trophy'},
  {label: 'Termine', to: '/termine', icon: 'calendar'},
  {label: 'Jugend', to: '/jugendabteilung', icon: 'sparkle'},
  {label: 'Über uns', to: '/team', icon: 'users'},
  {label: 'Downloads', to: '/downloads', icon: 'download'},
];

/** Alles Weitere: im Handy-Menü kleiner darunter, am Rechner im Seitenfuß */
export const moreItems: NavItem[] = [
  {label: 'Sponsoren', to: '/sponsoring', icon: 'handshake'},
  {label: 'Spenden', to: '/spenden', icon: 'heart'},
  {label: 'Webshop', to: 'https://artikel.dckirrberg.de', icon: 'bag', external: true},
];

export const primaryAction = {label: 'Mitglied werden', to: '/mitgliedwerden'};
