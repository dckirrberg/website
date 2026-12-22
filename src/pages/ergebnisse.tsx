import React from 'react';
import Layout from '@theme/Layout';
import {SPIELPLAN_URL, teams} from '../data/teams';
import {upcoming, useFixtures} from '../data/fixtures';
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
  const {fixtures} = useFixtures();
  const next = upcoming(fixtures);

  return (
    <Layout
      title="Mannschaften & Ergebnisse"
      description="Die sieben Mannschaften des DC Kirrberg e.V. im SADV-Ligabetrieb – Ligen, Tabellen und Spielplan.">
      <PageHero
        image="mannschaften"
        title="Sieben Mannschaften, ein Verein"
        lead="In der Saison 2026/27 spielen wir mit sieben Mannschaften im SADV. Unsere erste Mannschaft tritt in der höchsten saarländischen Liga an, als Meister der letzten beiden Jahre.">
        <Button href="/termine">Spieltermine</Button>
        <Button href="#tabellen" variant="secondary">
          Tabellen
        </Button>
      </PageHero>

      <main>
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
