import React from 'react';
import Layout from '@theme/Layout';
import SponsorLogos from '../components/SponsorBar';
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
  TileIcon,
  ui,
  type IconName,
} from '../components/ui';

const facts = [
  {value: club.members, label: 'Mitglieder'},
  {value: club.activePlayers, label: 'aktive Spieler'},
  {value: String(teams.length), label: 'Mannschaften'},
  {value: '750+', label: 'Social-Media-Follower'},
];

const benefits: {icon: IconName; title: string; description: string}[] = [
  {
    icon: 'globe',
    title: 'Online-Präsenz',
    description: 'Präsentation auf unserer Website, in Social Media und in Pressemitteilungen.',
  },
  {
    icon: 'target',
    title: 'Events & Turniere',
    description: 'Exklusive Werbemöglichkeiten bei Vereinsturnieren und Sonderveranstaltungen.',
  },
  {
    icon: 'users',
    title: 'Netzwerk',
    description: 'Zugang zu unserem Netzwerk aus Mitgliedern, Fans und Geschäftspartnern.',
  },
  {
    icon: 'heart',
    title: 'Soziales Engagement',
    description: 'Unterstützung eines gemeinnützigen Vereins und der Jugendförderung.',
  },
];

export default function Sponsoring(): JSX.Element {
  return (
    <Layout
      title="Sponsoring"
      description="Werden Sie Sponsor des DC Kirrberg e.V. – Vorteile und Ansprechpartner.">
      <PageHero
        image="sponsoring"
        title="Werden Sie Sponsor des DC Kirrberg"
        lead="Mit über 150 Mitgliedern, sieben Mannschaften im Ligabetrieb und dem amtierenden Meister der Saarliga 1 bieten wir Ihnen eine attraktive Plattform für Ihr Unternehmen.">
        <Button href="mailto:michael.didion@dckirrberg.de">Kontakt aufnehmen</Button>
      </PageHero>

      <main>
        <Section tone="fade" title="Diese Partner unterstützen uns">
          <SponsorLogos />
        </Section>

        <Section tone="red">
          <Facts items={facts} />
        </Section>

        <Section title="Das bieten wir unseren Sponsoren">
          <Grid cols={4}>
            {benefits.map((b) => (
              <Tile key={b.title}>
                <TileIcon name={b.icon} />
                <h3 className={ui.tileTitle}>{b.title}</h3>
                <p className={ui.tileText}>{b.description}</p>
              </Tile>
            ))}
          </Grid>
        </Section>

        <Section tone="red" width="narrow" title="Ihr Ansprechpartner">
          <Person
            name="Michael Didion"
            role="Sponsorenbeauftragter"
            image="/dateien/vorstand/web/Michael.Didion.jpg"
            email="michael.didion@dckirrberg.de"
            phone="+49 173 132 5417">
            <p>
              Sie haben Fragen zu unseren Sponsoring-Möglichkeiten oder möchten den
              passenden Umfang besprechen? Ich freue mich auf Ihre Nachricht.
            </p>
          </Person>
        </Section>
      </main>
    </Layout>
  );
}
