import React, {useMemo, useState} from 'react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import {SPIELPLAN_URL, teams} from '../data/teams';
import {upcoming, useFixtures} from '../data/fixtures';
import Calendar from '../components/Calendar';
import TeamPhoto from '../components/TeamPhoto';
import {Button, Grid, List, PageHero, Section, Tile, ui} from '../components/ui';
import styles from './Ergebnisse.module.css';

const shortDate = new Intl.DateTimeFormat('de-DE', {
  weekday: 'short',
  day: 'numeric',
  month: 'numeric',
  timeZone: 'Europe/Berlin',
});

const quickLinks = [
  {
    icon: 'chart' as const,
    label: 'Saarliga Spielplan & Tabellen',
    detail: 'spielplan.dckirrberg.de',
    href: SPIELPLAN_URL,
  },
  {
    icon: 'shield' as const,
    label: 'Saarländischer Dartverband',
    detail: 'sadv.de',
    href: 'https://www.sadv.de',
  },
  {
    icon: 'trophy' as const,
    label: 'Tussberch Masters',
    detail: 'masters.dckirrberg.de',
    href: 'https://masters.dckirrberg.de',
  },
];

export default function Ergebnisse(): JSX.Element {
  const {status, fixtures} = useFixtures();
  const [team, setTeam] = useState<string | null>(null);
  const next = upcoming(fixtures);
  const shown = useMemo(() => (team ? fixtures.filter((f) => f.team.short === team) : fixtures), [fixtures, team]);

  return (
    <Layout
      title="Mannschaften & Ergebnisse"
      description="Die sieben Mannschaften des DC Kirrberg e.V. im SADV-Ligabetrieb – Ligen, Tabellen und Spielplan.">
      <PageHero
        image="mannschaften"
        title="Sieben Mannschaften, ein Verein"
        lead="In der Saison 2026/27 spielen wir mit sieben Mannschaften im SADV. Unsere erste Mannschaft tritt in der höchsten saarländischen Liga an, als Meister der letzten beiden Jahre.">
        <Button href="#spiele">Spieltermine</Button>
        <Button href="#tabellen" variant="secondary">
          Tabellen
        </Button>
      </PageHero>

      <main>
        <Section id="spiele" title="Alle Spieltermine" intro="Wähle eine Mannschaft, um nur ihre Spiele zu sehen.">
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
          <div className={styles.more}>
            <Button href="/downloads#kalender" variant="secondary">
              Termine in den eigenen Kalender
            </Button>
          </div>
        </Section>

        <Section tone="red" title="Unsere Mannschaften">
          <Grid cols={4}>
            {teams.map((t) => {
              const n = next.find((f) => f.team.short === t.short);
              return (
                <Tile key={t.name}>
                  <p className={ui.tileKicker}>{t.league}</p>
                  <h3 className={ui.tileTitle}>{t.name}</h3>
                  <p className={ui.tileText}>{t.info}</p>
                  {n && (
                    <p className={styles.nextMatch}>
                      <strong>Nächstes Spiel</strong>
                      <span>
                        {shortDate.format(n.start)} gegen {n.opponent}
                      </span>
                    </p>
                  )}
                  <div className={ui.tileFooter}>
                    <Button href={t.tableUrl ?? SPIELPLAN_URL} variant="link">
                      Zur Tabelle
                    </Button>
                  </div>
                </Tile>
              );
            })}
          </Grid>
        </Section>

        <TeamPhoto />

        <Section
          id="tabellen"
          tone="fade"
          title="Ergebnisse und Tabellen"
          intro="Direkt vom Saarländischen Dartverband (SADV), immer auf dem neuesten Stand.">
          <iframe className={styles.embed} src={SPIELPLAN_URL} title="SADV Spielplan und Tabellen" loading="lazy" />
          <div className={styles.more}>
            <Button href={SPIELPLAN_URL} variant="secondary">
              Tabellen groß öffnen
            </Button>
          </div>
        </Section>

        <Section title="Mehr zum Spielbetrieb" width="narrow">
          <List items={quickLinks} />
          <p className={styles.note}>
            Fragen zu Spielterminen oder Ergebnissen? Schreib an{' '}
            <a href="mailto:vorstand@dckirrberg.de">vorstand@dckirrberg.de</a>.
          </p>
        </Section>
      </main>
    </Layout>
  );
}
