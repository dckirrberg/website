/**
 * Spieltermine aus der Kalenderdatei aller Teams
 * (static/dateien/DC_Kirrberg_Spieltage_26_27_Alle_Termine.ics).
 * Neue Saison: Datei austauschen und ALL_FIXTURES_URL anpassen.
 */
import {useEffect, useState} from 'react';
import {teams, type Team} from './teams';

export const ALL_FIXTURES_URL = '/dateien/DC_Kirrberg_Spieltage_26_27_Alle_Termine.ics';

export type Fixture = {
  id: string;
  start: Date;
  /** true, wenn keine Uhrzeit angegeben ist */
  allDay: boolean;
  team: Team;
  home: boolean;
  opponent: string;
  league: string;
  matchday?: string;
};

function parseDate(value: string): {date: Date; allDay: boolean} {
  // 20260919T130000Z (UTC) oder 20270110 (ganztägig)
  const m = value.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
  if (!m) return {date: new Date(NaN), allDay: true};
  const [, y, mo, d, h, mi, s, z] = m;
  if (!h) return {date: new Date(+y, +mo - 1, +d), allDay: true};
  const date = z
    ? new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi, +s))
    : new Date(+y, +mo - 1, +d, +h, +mi, +s);
  return {date, allDay: false};
}

export function parseIcs(text: string): Fixture[] {
  // Gefaltete Zeilen (beginnen mit Leerzeichen) wieder zusammenfügen
  const lines = text.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '').split('\n');
  const fixtures: Fixture[] = [];
  let ev: Record<string, string> | null = null;

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      ev = {};
      continue;
    }
    if (line === 'END:VEVENT' && ev) {
      const categories = (ev.CATEGORIES ?? '').split(',');
      const team = teams.find((t) => categories.includes(t.icsName));
      const summary = ev.SUMMARY ?? '';
      // Abgesagte Spiele (Gegner ausgeschieden) bleiben nur in der Kalenderdatei
      if (team && !categories.includes('Spielfrei') && ev.STATUS !== 'CANCELLED' && ev.DTSTART) {
        const {date, allDay} = parseDate(ev.DTSTART);
        const description = (ev.DESCRIPTION ?? '').replace(/\\n/g, '\n').replace(/\\,/g, ',');
        const [left, right] = summary.split(' – ');
        const home = left === team.icsName;
        fixtures.push({
          id: ev.UID ?? `${team.short}-${ev.DTSTART}`,
          start: date,
          allDay,
          team,
          home,
          opponent: (home ? right : left) ?? summary,
          league: team.league,
          matchday: description.match(/Spieltag: (\d+)/)?.[1],
        });
      }
      ev = null;
      continue;
    }
    if (ev) {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const key = line.slice(0, idx).split(';')[0];
        ev[key] = line.slice(idx + 1);
      }
    }
  }
  return fixtures
    .filter((f) => !Number.isNaN(f.start.getTime()))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

export type FixtureStatus = 'loading' | 'ready' | 'error';
type State = {status: FixtureStatus; fixtures: Fixture[]};

/** Lädt die Spieltermine im Browser. */
export function useFixtures(): State {
  const [state, setState] = useState<State>({status: 'loading', fixtures: []});
  useEffect(() => {
    let cancelled = false;
    fetch(ALL_FIXTURES_URL)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      })
      .then((text) => !cancelled && setState({status: 'ready', fixtures: parseIcs(text)}))
      .catch(() => !cancelled && setState({status: 'error', fixtures: []}));
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}

/** Spiele ab heute (ein heute bereits begonnenes Spiel zählt noch mit). */
export function upcoming(fixtures: Fixture[], now = new Date()): Fixture[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return fixtures.filter((f) => f.start.getTime() >= startOfToday);
}
