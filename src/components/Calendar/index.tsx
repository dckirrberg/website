/**
 * Monatskalender mit allen Spieltagen. Links der Monat, rechts die Spiele des
 * gewählten Tages; zu Beginn ist der nächste Spieltag schon ausgewählt.
 */
import React, {useMemo, useState} from 'react';
import clsx from 'clsx';
import {SPIELPLAN_URL} from '../../data/teams';
import type {Fixture, FixtureStatus} from '../../data/fixtures';
import Icon from '../ui/Icon';
import styles from './styles.module.css';

const TZ = 'Europe/Berlin';
const keyFormat = new Intl.DateTimeFormat('en-CA', {timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit'});
const timeFormat = new Intl.DateTimeFormat('de-DE', {hour: '2-digit', minute: '2-digit', timeZone: TZ});
const longDay = new Intl.DateTimeFormat('de-DE', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'});
const monthName = new Intl.DateTimeFormat('de-DE', {month: 'long', year: 'numeric', timeZone: 'UTC'});

const WEEKDAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

/** "2027-01-09" */
const dayKey = (d: Date) => keyFormat.format(d);
const utc = (key: string) => new Date(`${key}T00:00:00Z`);
const games = (n: number) => (n === 1 ? '1 Spiel' : `${n} Spiele`);

/** Wochen eines Monats ("2027-01") ab Montag, leere Felder sind null */
function weeksOf(month: string): (string | null)[][] {
  const [y, m] = month.split('-').map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= days; d++) cells.push(`${month}-${String(d).padStart(2, '0')}`);
  while (cells.length % 7) cells.push(null);
  return Array.from({length: cells.length / 7}, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

function shift(month: string, by: number): string {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}

type Props = {
  status: FixtureStatus;
  fixtures: Fixture[];
};

export default function Calendar({status, fixtures}: Props): JSX.Element {
  const [picked, setPicked] = useState<string | null>(null);
  const [turned, setTurned] = useState<string | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<string, Fixture[]>();
    for (const f of fixtures) {
      const key = dayKey(f.start);
      map.set(key, [...(map.get(key) ?? []), f]);
    }
    return map;
  }, [fixtures]);

  if (status === 'error') {
    return (
      <p className={styles.message}>
        Der Kalender lädt gerade nicht. Alle Termine stehen auf <a href={SPIELPLAN_URL}>spielplan.dckirrberg.de</a>.
      </p>
    );
  }
  const keys = [...byDay.keys()];
  if (status === 'loading' || keys.length === 0) {
    return (
      <div className={styles.placeholder}>
        <p>{status === 'loading' ? 'Der Kalender wird geladen.' : 'Zurzeit sind keine Spiele geplant.'}</p>
      </div>
    );
  }

  const today = dayKey(new Date());
  const upcomingKey = keys.find((k) => k >= today) ?? keys[keys.length - 1];
  const month = turned ?? upcomingKey.slice(0, 7);
  const inMonth = keys.filter((k) => k.startsWith(month));
  const selected =
    picked && inMonth.includes(picked) ? picked : inMonth.find((k) => k >= today) ?? inMonth[inMonth.length - 1] ?? null;
  const first = [keys[0].slice(0, 7), today.slice(0, 7)].sort()[0];
  const last = [keys[keys.length - 1].slice(0, 7), today.slice(0, 7)].sort()[1];
  const list = selected ? byDay.get(selected) ?? [] : [];

  return (
    <div className={styles.calendar}>
      <div className={styles.month}>
        <div className={styles.head}>
          <button
            type="button"
            className={styles.turn}
            disabled={month <= first}
            aria-label="Voriger Monat"
            onClick={() => setTurned(shift(month, -1))}>
            <Icon name="chevronRight" size={24} className={styles.back} />
          </button>
          <h3 className={styles.monthName} aria-live="polite">
            {monthName.format(utc(`${month}-01`))}
          </h3>
          <button
            type="button"
            className={styles.turn}
            disabled={month >= last}
            aria-label="Nächster Monat"
            onClick={() => setTurned(shift(month, 1))}>
            <Icon name="chevronRight" size={24} />
          </button>
        </div>
        <table className={styles.grid}>
          <thead>
            <tr>
              {WEEKDAYS.map((d) => (
                <th key={d} scope="col">
                  <abbr title={d}>{d.slice(0, 2)}</abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeksOf(month).map((week, w) => (
              <tr key={w}>
                {week.map((key, i) => {
                  if (!key) return <td key={i} />;
                  const day = Number(key.slice(8));
                  const onDay = byDay.get(key);
                  const isToday = key === today;
                  return (
                    <td key={i}>
                      {onDay ? (
                        <button
                          type="button"
                          className={clsx(
                            styles.day,
                            styles.match,
                            onDay.some((f) => f.home) && styles.home,
                            key === selected && styles.selected,
                            isToday && styles.today,
                          )}
                          aria-pressed={key === selected}
                          aria-label={`${longDay.format(utc(key))}: ${games(onDay.length)}${isToday ? ', heute' : ''}`}
                          onClick={() => setPicked(key)}>
                          <span>{day}</span>
                          <small>{games(onDay.length)}</small>
                        </button>
                      ) : (
                        <span className={clsx(styles.day, isToday && styles.today)}>
                          {day}
                          {isToday && <span className={styles.srOnly}> heute</span>}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <ul className={styles.legend}>
          <li className={styles.keyHome}>mit Heimspiel</li>
          <li className={styles.keyAway}>nur auswärts</li>
          <li className={styles.keyToday}>heute</li>
        </ul>
      </div>

      <div className={styles.details} aria-live="polite">
        {selected ? (
          <>
            <h3 className={styles.detailsTitle}>{longDay.format(utc(selected))}</h3>
            <ul className={styles.list}>
              {list.map((f) => (
                <li key={f.id}>
                  <span className={styles.time}>{f.allDay ? 'offen' : timeFormat.format(f.start)}</span>
                  <span>
                    <strong>{f.team.name}</strong>
                    <span className={styles.opponent}>gegen {f.opponent}</span>
                    <span className={styles.place}>
                      {f.home ? 'Heimspiel' : 'Auswärtsspiel'}, {f.league}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h3 className={styles.detailsTitle}>Spielfreier Monat</h3>
            {upcomingKey >= today && (
              <button
                type="button"
                className={styles.jump}
                onClick={() => {
                  setPicked(upcomingKey);
                  setTurned(upcomingKey.slice(0, 7));
                }}>
                Zum nächsten Spieltag am {longDay.format(utc(upcomingKey))}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
