import React from 'react';
import Layout from '@theme/Layout';
import {places} from '../data/club';
import {
  Button,
  Callout,
  Disclosures,
  Grid,
  PageHero,
  Person,
  Section,
  Tile,
  TileIcon,
  ui,
  type IconName,
} from '../components/ui';

const pillars: {icon: IconName; title: string; description: string}[] = [
  {
    icon: 'target',
    title: 'Technik & Fokus',
    description:
      'Saubere Grundlagen, Wurftechnik und ein ruhiger Kopf – Schritt für Schritt, ohne Druck.',
  },
  {
    icon: 'users',
    title: 'Respekt & Miteinander',
    description:
      'Darts ist Sport – bei uns zählen Fairness, Rücksicht und ein gutes Teamgefühl.',
  },
  {
    icon: 'brain',
    title: 'Mentale Stärke',
    description:
      'Umgang mit Nervosität, Konzentration und Routinen – wichtig fürs Spiel und darüber hinaus.',
  },
  {
    icon: 'trophy',
    title: 'Turniere & Entwicklung',
    description:
      'Erste Talente spielen bereits SADV-Jugendranglistenturniere und wachsen in den Spielbetrieb hinein.',
  },
];

const training = [
  {
    icon: 'clock' as const,
    label: 'Mittwochs von 17 bis 19 Uhr',
    detail: 'Jede Woche Jugendtraining',
  },
  {
    icon: 'mapPin' as const,
    label: 'Sportheim im Sportpark Lerchenhübel',
    detail: places.sportpark.address,
  },
  {
    icon: 'sparkle' as const,
    label: 'Reinschnuppern jederzeit',
    detail: 'Wir zeigen alles in Ruhe – auch ohne eigene Darts.',
  },
  {
    icon: 'bag' as const,
    label: 'Mitbringen: gute Laune',
    detail: 'Eigene Darts, wenn vorhanden. Sonst haben wir Leih-Darts vor Ort.',
  },
];

const contacts = [
  {
    name: 'Michael Boscolo („Bossi“)',
    role: 'Jugendleiter (DCK Blackout)',
    image: '/dateien/vorstand/web/Michael.Boscolo.jpg',
    mail: 'jugendleitung@dckirrberg.de',
    text: 'Bossi leitet das Jugendtraining mit viel Herzblut und Geduld – und sorgt für eine positive Trainingsatmosphäre.',
  },
  {
    name: 'Marc Schmitt',
    role: 'Co-Coach Technik (1. Mannschaft)',
    image: '/dateien/vorstand/web/Marc.Schmitt.jpg',
    mail: 'jugendleitung@dckirrberg.de',
    text: 'Marc unterstützt vor allem in der technischen Ausbildung: Wurftechnik, Zielroutine und zielgerichtete Trainingsmethoden.',
  },
];

const faqs = [
  {
    q: 'Braucht mein Kind eigene Darts?',
    a: 'Nein. Fürs Probetraining haben wir Leih-Darts da. Wenn später eigene Darts gewünscht sind, beraten wir gern.',
  },
  {
    q: 'Wie läuft ein Probetraining ab?',
    a: 'Wir starten mit den Basics (Stand, Griff, Wurf), dann folgen kleine Spiele – entspannt und ohne Leistungsdruck.',
  },
  {
    q: 'Gibt es Turniere?',
    a: 'Ja – wer möchte, kann an SADV-Jugendranglistenturnieren teilnehmen. Das ist aber kein Muss.',
  },
];

export default function Jugendabteilung(): JSX.Element {
  return (
    <Layout
      title="Jugendabteilung"
      description="Jugendabteilung des DC Kirrberg e.V. – Darts für Kinder und Jugendliche, mittwochs von 17 bis 19 Uhr.">
      <PageHero
        image="jugend"
        title="Darts für Kinder und Jugendliche"
        lead="Ein sportlicher, sozialer und respektvoller Zugang zum Dartsport, fernab von Klischees. Rund 15 Kinder und Jugendliche trainieren bereits regelmäßig bei uns.">
        <Button href="mailto:jugendleitung@dckirrberg.de">Probetraining anfragen</Button>
        <Button href="#training" variant="secondary">
          Trainingszeiten
        </Button>
      </PageHero>

      <main>
        <Section id="training" tone="red" title="So startest du bei uns">
          <Grid cols={4}>
            {training.map((t) => (
              <Tile key={t.label}>
                <TileIcon name={t.icon} />
                <h3 className={ui.tileTitle}>{t.label}</h3>
                <p className={ui.tileText}>{t.detail}</p>
              </Tile>
            ))}
          </Grid>
        </Section>

        <Section tone="fade" title="Das lernst du beim Training">
          <Grid cols={4}>
            {pillars.map((p) => (
              <Tile key={p.title}>
                <TileIcon name={p.icon} />
                <h3 className={ui.tileTitle}>{p.title}</h3>
                <p className={ui.tileText}>{p.description}</p>
              </Tile>
            ))}
          </Grid>
        </Section>

        <Section title="Eure Ansprechpartner">
          <Grid cols={2}>
            {contacts.map((c) => (
              <Person key={c.name} name={c.name} role={c.role} image={c.image} email={c.mail}>
                <p>{c.text}</p>
              </Person>
            ))}
          </Grid>
        </Section>

        <Section width="narrow" title="Was Eltern oft fragen">
          <Disclosures items={faqs} />
        </Section>

        <Callout title="Lust auf ein Probetraining?" text="Schreib uns kurz, wir melden uns mit allen Infos.">
          <Button href="mailto:jugendleitung@dckirrberg.de">Probetraining anfragen</Button>
        </Callout>
      </main>
    </Layout>
  );
}
