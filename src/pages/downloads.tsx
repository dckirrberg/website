import React from 'react';
import Layout from '@theme/Layout';
import {Button, List, PageHero, Section, type ListItem} from '../components/ui';
import {teams} from '../data/teams';
import styles from './Downloads.module.css';

const dokumente: ListItem[] = [
  {icon: 'file', label: 'Mitgliedsantrag', detail: 'PDF', href: '/dateien/Mitgliederantrag.pdf'},
  {icon: 'file', label: 'Vereinssatzung', detail: 'PDF', href: '/dateien/DC_Kirrberg_Satzung.pdf'},
  {icon: 'file', label: 'Beitragsordnung', detail: 'PDF', href: '/dateien/Beitragsordnung.pdf'},
  {
    icon: 'file',
    label: 'Geschäftsordnung Mitgliederversammlung',
    detail: 'PDF',
    href: '/dateien/GO Mitgliederversammlung.pdf',
  },
  {icon: 'file', label: 'Wahlordnung', detail: 'PDF', href: '/dateien/Wahlordnung.pdf'},
];

const kalender: ListItem[] = [
  {
    icon: 'calendar',
    label: 'Alle Mannschaften, alle Spiele',
    detail: 'Kalenderdatei für die Saison 2026/27',
    href: '/dateien/DC_Kirrberg_Spieltage_26_27_Alle_Termine.ics',
  },
  {
    icon: 'home',
    label: 'Alle Mannschaften, nur Heimspiele',
    detail: 'Kalenderdatei für die Saison 2026/27',
    href: '/dateien/DC_Kirrberg_Spieltage_26_27_Nur_Heimspiele.ics',
  },
  ...teams.map((t) => ({
    icon: 'calendar' as const,
    label: t.name,
    detail: `${t.league}, Saison 2026/27`,
    href: t.calendar,
  })),
];

export default function Downloads(): JSX.Element {
  return (
    <Layout title="Downloads" description="Satzung, Ordnungen, Mitgliedsantrag und Spielplan-Kalender des DC Kirrberg e.V.">
      <PageHero
        image="downloads"
        title="Dokumente und Spielkalender"
        lead="Mitgliedsantrag, Satzung und Ordnungen als PDF. Dazu alle Spieltage zum Eintragen in deinen Kalender.">
        <Button href="#dokumente">Dokumente</Button>
        <Button href="#kalender" variant="secondary">
          Spielkalender
        </Button>
      </PageHero>

      <main>
        <Section id="dokumente" tone="fade" title="Dokumente" width="narrow">
          <List items={dokumente} />
        </Section>

        <Section
          id="kalender"
          tone="red"
          title="Spielkalender 2026/27"
          intro="Datei antippen, dann übernimmt dein Handy oder Computer die Spieltage in den Kalender. Das klappt mit Apple, Google und Outlook."
          width="narrow">
          <List items={kalender} />
          <p className={styles.note}>
            Fragen? Schreib an <a href="mailto:vorstand@dckirrberg.de">vorstand@dckirrberg.de</a>.
          </p>
        </Section>
      </main>
    </Layout>
  );
}
