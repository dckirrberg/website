import React, {useMemo, useState} from 'react';
import clsx from 'clsx';
import {teams} from '../../data/teams';
import {upcoming, type Fixture} from '../../data/fixtures';
import styles from './styles.module.css';

const TZ = 'Europe/Berlin';
const fmtWeekday = new Intl.DateTimeFormat('de-DE', {weekday: 'short', timeZone: TZ});
const fmtDay = new Intl.DateTimeFormat('de-DE', {day: 'numeric', timeZone: TZ});
const fmtMonth = new Intl.DateTimeFormat('de-DE', {month: 'short', timeZone: TZ});
const fmtTime = new Intl.DateTimeFormat('de-DE', {hour: '2-digit', minute: '2-digit', timeZone: TZ});
const fmtShort = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  day: 'numeric',
  month: 'numeric',
  timeZone: TZ,
});

export function shortDate(f: Fixture): string {
  return fmtShort.format(f.start);
}

const PAGE = 6;

type Props = {
  status: 'loading' | 'ready' | 'error';
  fixtures: Fixture[];
  /** Ausgewählte Mannschaft (Team.short) oder null für alle */
  team: string | null;
  onTeamChange: (team: string | null) => void;
};

/** Kommende Spiele mit Filter nach Mannschaft. */
export default function Fixtures({status, fixtures, team, onTeamChange}: Props): JSX.Element {
  const [shown, setShown] = useState(PAGE);
  const list = useMemo(() => {
    const next = upcoming(fixtures);
    return team ? next.filter((f) => f.team.short === team) : next;
  }, [fixtures, team]);

  const select = (value: string | null) => {
    onTeamChange(value);
    setShown(PAGE);
  };

  return (
    <div>
      <div className={styles.filter} role="group" aria-label="Mannschaft auswählen">
        <button
          type="button"
          className={clsx(styles.chip, team === null && styles.chipOn)}
          aria-pressed={team === null}
          onClick={() => select(null)}>
          Alle Teams
        </button>
        {teams.map((t) => (
          <button
            key={t.short}
            type="button"
            className={clsx(styles.chip, team === t.short && styles.chipOn)}
            aria-pressed={team === t.short}
            onClick={() => select(t.short)}>
            {t.name.replace('DC Kirrberg ', 'DCK ')}
          </button>
        ))}
      </div>

      {status === 'loading' && (
        <ul className={styles.list} aria-busy="true" aria-label="Spiele werden geladen">
          {Array.from({length: 3}, (_, i) => (
            <li key={i} className={clsx(styles.row, styles.skeleton)} />
          ))}
        </ul>
      )}

      {status === 'error' && (
        <p className={styles.empty}>
          Der Spielplan konnte nicht geladen werden. Alle Termine findest du unter{' '}
          <a href="https://spielplan.dckirrberg.de" target="_blank" rel="noopener noreferrer">
            spielplan.dckirrberg.de
          </a>
          .
        </p>
      )}

      {status === 'ready' && list.length === 0 && (
        <p className={styles.empty}>
          In dieser Saison stehen keine weiteren Spiele an. Den neuen Spielplan findest du hier,
          sobald er veröffentlicht ist.
        </p>
      )}

      {status === 'ready' && list.length > 0 && (
        <>
          <ul className={styles.list} aria-live="polite">
            {list.slice(0, shown).map((f) => (
              <li key={f.id} className={styles.row}>
                <span className={styles.date}>
                  <span className={styles.weekday}>{fmtWeekday.format(f.start)}</span>
                  <span className={styles.day}>{fmtDay.format(f.start)}</span>
                  <span className={styles.month}>{fmtMonth.format(f.start)}</span>
                </span>
                <span className={styles.match}>
                  <span className={styles.teams}>
                    <strong>{f.team.name}</strong>
                    <span className={styles.vs}>{f.home ? 'gegen' : 'bei'}</span>
                    {f.opponent}
                  </span>
                  <span className={styles.meta}>
                    <span className={styles.mobileOnly}>{f.home ? 'Heimspiel, ' : 'Auswärts, '}</span>
                    {f.allDay ? 'Uhrzeit folgt' : `${fmtTime.format(f.start)} Uhr`}
                    {', '}
                    {f.league}
                    {f.matchday && `, Spieltag ${f.matchday}`}
                  </span>
                </span>
                <span className={clsx(styles.badge, f.home && styles.badgeHome)}>
                  {f.home ? 'Heim' : 'Auswärts'}
                </span>
              </li>
            ))}
          </ul>
          {list.length > shown && (
            <button type="button" className={styles.more} onClick={() => setShown((n) => n + PAGE)}>
              Weitere Spiele anzeigen
            </button>
          )}
        </>
      )}
    </div>
  );
}
