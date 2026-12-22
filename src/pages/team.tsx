import React from 'react';
import Layout from '@theme/Layout';
import team from '../team.json';
import {club} from '../data/club';
import {teams} from '../data/teams';
import {
  Button,
  Facts,
  Grid,
  PageHero,
  Person,
  Section,
  Tile,
  ui,
} from '../components/ui';
import TeamPhoto from '../components/TeamPhoto';
import Timeline from '../components/Timeline';
import styles from './Team.module.css';

interface TeamMember {
  name: string;
  title: string;
  /** Fehlt das Foto, erscheint das Vereinswappen */
  image_url?: string;
  email: string;
}

const facts = [
  {value: String(club.founded), label: 'gegründet'},
  {value: club.members, label: 'Mitglieder'},
  {value: club.activePlayers, label: 'aktive Spieler'},
  {value: String(teams.length), label: 'Mannschaften'},
];

const milestones = [
  {
    date: 'November 2021',
    title: 'Vereinsgründung',
    description: '15 Gründungsmitglieder heben den DC Kirrberg e.V. aus der Taufe.',
  },
  {
    date: 'August 2022',
    title: 'Umbau Dartheim',
    description: 'Renovierung und Einrichtung des Vereinsheims im Bürgerhaus Kirrberg.',
  },
  {
    date: 'September 2022',
    title: 'Erste Saison',
    description: 'Start im SADV-Ligabetrieb mit zwei Mannschaften.',
  },
  {
    date: 'Saison 22/23',
    title: 'Meister & Aufstieg',
    description: 'DCK1 wird Meister der Saarliga 3 – beide Teams steigen auf.',
  },
  {
    date: '2024',
    title: 'Sportpark Lerchenhübel',
    description: 'Kooperation mit dem SV Kirrberg 1945 e.V. und Umzug in den Sportpark.',
  },
  {
    date: 'Saison 23/24',
    title: 'Meister & Aufstieg',
    description: 'DCK1 wird Meister der Saarliga 2 – DCK2 steigt in die Saarliga 2 auf.',
  },
  {
    date: 'Saison 24/25',
    title: 'Meister Saarliga 1',
    description: 'Die 1. Mannschaft wird Meister der höchsten saarländischen Liga – als Aufsteiger.',
  },
  {
    date: '2025',
    title: 'Jugendabteilung',
    description: 'Gründung der Jugendabteilung mit 15 Kindern und Jugendlichen im regelmäßigen Training.',
  },
  {
    date: 'Saison 25/26',
    title: 'Titel verteidigt',
    description: 'Die 1. Mannschaft wird erneut Meister der Saarliga 1.',
  },
  {
    date: 'Saison 26/27',
    title: 'Siebte Mannschaft',
    description: 'Die DC Kirrberg KaDartstrophe startet neu in der Saarliga 3.6.',
  },
];

const achievements = [
  {title: 'Saarliga 1', year: 'Meister 2025/26', note: 'Titel verteidigt'},
  {title: 'Saarliga 1', year: 'Meister 2024/25', note: 'Als Aufsteiger'},
  {title: 'Saarliga 2', year: 'Meister 2023/24', note: 'DCK2 steigt ebenfalls auf'},
  {title: 'Saarliga 3', year: 'Meister 2022/23', note: 'DCK2 steigt ebenfalls auf'},
];

export default function Team(): JSX.Element {
  return (
    <Layout title="Über uns" description="Der DC Kirrberg e.V. – Geschichte, Erfolge und Vorstand der Sterne vom Tussberch.">
      <PageHero
        title="Von 15 auf über 150 Mitglieder"
        lead="Am 15. November 2021 gründeten 15 Freunde des Dartsports den DC Kirrberg e.V. Heute spielen sieben Mannschaften für den Verein."
      />

      <main>
        <TeamPhoto />

        <Section tone="red">
          <Facts items={facts} />
        </Section>

        <Section title="Wofür wir stehen">
          <div className={styles.prose}>
            <p>
              Unser primäres Ziel ist die Förderung des Dartsports in der Region. Wir möchten sowohl
              Hobbyspieler als auch ambitionierte Wettkampfspieler unterstützen und ihnen die
              Möglichkeit bieten, ihre Fähigkeiten zu verbessern und an verschiedenen Wettbewerben
              teilzunehmen.
            </p>
            <p>
              Unsere Vision ist es, den DC Kirrberg e.V. als führenden Dartverein im Saarland zu
              etablieren und eine starke Gemeinschaft zu schaffen, die sowohl sportliche Exzellenz
              als auch soziale Integration fördert.
            </p>
            <p>
              Der DC Kirrberg e.V. ist als gemeinnütziger Verein ins Vereinsregister eingetragen und
              Mitglied im Saarländischen Dartverband (SADV) und im Landessportverband für das
              Saarland (LSVS).
            </p>
          </div>
        </Section>

        <Section
          id="vorstand"
          tone="fade"
          title="Unser Vorstand"
          intro="Schreib direkt an die zuständige Person oder allgemein an vorstand@dckirrberg.de.">
          <Grid cols={5}>
            {(team as TeamMember[]).map((member) => (
              <Person
                key={member.email}
                name={member.name}
                role={member.title}
                image={member.image_url}
                email={member.email}
              />
            ))}
          </Grid>
        </Section>

        <Section title="Unsere größten Erfolge" intro="Dazu kommt 2024 die Qualifikation für den DDV-Verbandspokal.">
          <Grid cols={4}>
            {achievements.map((a) => (
              <Tile key={a.year}>
                <p className={ui.tileKicker}>{a.year}</p>
                <h3 className={ui.tileTitle}>{a.title}</h3>
                <p className={ui.tileText}>{a.note}</p>
              </Tile>
            ))}
          </Grid>
          <div className={styles.moreRow}>
            <Button href="/ergebnisse" variant="secondary">
              Mannschaften und Tabellen
            </Button>
          </div>
        </Section>

        <Section title="Unser Weg seit 2021" width="narrow">
          <Timeline items={milestones} />
        </Section>
      </main>
    </Layout>
  );
}
