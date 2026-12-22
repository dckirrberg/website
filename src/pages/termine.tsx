import React, {useMemo, useState} from 'react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import {SPIELPLAN_URL, teams} from '../data/teams';
import {upcoming, useFixtures, type Fixture} from '../data/fixtures';
import Calendar from '../components/Calendar';
import {Button, PageHero, Section} from '../components/ui';
import styles from './Termine.module.css';

const TZ = 'Europe/Berlin';
const monthName = new Intl.DateTimeFormat('de-DE', {month: 'long', year: 'numeric', timeZone: TZ});
const dayName = new Intl.DateTimeFormat('de-DE', {weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ});
const timeFormat = new Intl.DateTimeFormat('de-DE', {hour: '2-digit', minute: '2-digit', timeZone: TZ});

type Month = {name: string; games: number; days: {name: string; games: Fixture[]}[]};

/** Spiele nach Monat und Tag bündeln (die Liste ist schon nach Datum sortiert) */
function byMonth(fixtures: Fixture[]): Month[] {
  const months: Month[] = [];
  for (const f of fixtures) {
    const m = monthName.format(f.start);
    const d = dayName.format(f.start);
    let month = months[months.length - 1];
    if (month?.name !== m) months.push((month = {name: m, games: 0, days: []}));
    let day = month.days[month.days.length - 1];
    if (day?.name !== d) month.days.push((day = {name: d, games: []}));
    day.games.push(f);
    month.games += 1;
  }
  return months;
}

export default function Termine(): JSX.Element {
  const {status, fixtures} = useFixtures();
  const [team, setTeam] = useState<string | null>(null);
  const shown = useMemo(() => (team ? fixtures.filter((f) => f.team.short === team) : fixtures), [fixtures, team]);
  const months = useMemo(() => byMonth(upcoming(shown)), [shown]);

  return (
    <Layout title="Termine" description="Alle Spieltage der Mannschaften des DC Kirrberg e.V. – Kalender und Liste.">
      <PageHero
        image="termine"
        title="Alle Spieltage"
        lead="Wann spielt wer, und wo? Hier stehen alle Ligaspiele unserer sieben Mannschaften in der Saison 2026/27.">
        <Button href="#spiele">Nächste Spiele</Button>
        <Button href="/downloads#kalender" variant="secondary">
          In meinen Kalender
        </Button>
      </PageHero>

      <main>
        <Section id="kalender" title="Kalender" intro="Wähle eine Mannschaft, um nur ihre Spiele zu sehen.">
          <div className={styles.filter} role="group" aria-label="Mannschaft auswählen">
            {[{short: null, name: 'Alle'}, ...teams].map((t) => (
              <button
                key={t.name}
                type="button"
                className={clsx(styles.choice, team === t.short && styles.choiceOn)}
                aria-pressed={team === t.short}
                onClick={() => setTeam(t.short)}>
                {t.name.replace('DC Kirrberg ', 'DCK ')}
              </button>
            ))}
          </div>
          <Calendar key={team ?? 'alle'} status={status} fixtures={shown} />
        </Section>

        <Section id="spiele" tone="red" title="Die nächsten Spiele" intro="Monat antippen, um ihn auf- oder zuzuklappen.">
          {status === 'loading' && <p>Die Spiele werden geladen.</p>}
          {status === 'error' && (
            <p>
              Die Liste lädt gerade nicht. Alle Termine stehen auf <a href={SPIELPLAN_URL}>spielplan.dckirrberg.de</a>.
            </p>
          )}
          {status === 'ready' && months.length === 0 && <p>Zurzeit sind keine Spiele geplant.</p>}
          {months.map((month, i) => (
            <details key={`${team}-${month.name}`} className={styles.month} open={i === 0}>
              <summary>
                <h3>{month.name}</h3>
                <span>{month.games === 1 ? '1 Spiel' : `${month.games} Spiele`}</span>
              </summary>
              <ol className={styles.days}>
                {month.days.map((day) => (
                  <li key={day.name} className={styles.day}>
                    <h4>{day.name}</h4>
                    <ul>
                      {day.games.map((f) => (
                        <li key={f.id}>
                          <span className={styles.time}>{f.allDay ? 'offen' : timeFormat.format(f.start)}</span>
                          <span>
                            <strong>{f.team.name}</strong>
                            <span className={styles.opponent}>gegen {f.opponent}</span>
                          </span>
                          <span className={clsx(styles.where, f.home && styles.whereHome)}>
                            {f.home ? 'Heimspiel' : 'Auswärts'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </details>
          ))}
        </Section>
      </main>
    </Layout>
  );
}
