import React from 'react';
import Layout from '@theme/Layout';
import {
  Button,
  Callout,
  Grid,
  PageHero,
  Section,
  Tile,
  TileIcon,
  ui,
  type IconName,
} from '../components/ui';

const benefits: {icon: IconName; title: string; description: string}[] = [
  {
    icon: 'target',
    title: 'Regelmäßiges Training',
    description:
      'Trainiere mit erfahrenen Spielern wie Jens Kniest und Björn Quoiffy und verbessere dein Spiel.',
  },
  {
    icon: 'trophy',
    title: 'Ligaspiele & Turniere',
    description: 'Nimm an offiziellen Wettkämpfen und Turnieren teil.',
  },
  {
    icon: 'euro',
    title: 'Ligagebühren übernommen',
    description:
      'Die vom Verband für jeden Spieler berechnete Ligagebühr übernehmen wir zu 100 %.',
  },
  {
    icon: 'heart',
    title: 'Starke Gemeinschaft',
    description: 'Werde Teil einer leidenschaftlichen Darts-Familie.',
  },
];

export default function Mitgliedwerden(): JSX.Element {
  return (
    <Layout
      title="Mitglied werden"
      description="Werde Mitglied beim DC Kirrberg e.V. – online, per PDF-Antrag oder direkt beim Training.">
      <PageHero
        image="mitglied"
        title="Werde Teil der Sterne vom Tussberch"
        lead="Du liebst Darts und suchst einen Verein, in dem du dich sportlich weiterentwickeln und neue Freundschaften schließen kannst? Dann bist du bei uns genau richtig.">
        <Button href="https://antrag.dckirrberg.de">Online-Antrag ausfüllen</Button>
        <Button href="/#training" variant="secondary">
          Erst mal zum Training
        </Button>
      </PageHero>

      <main>
        <Section id="wege" tone="red" title="Zwei Wege in den Verein">
          <Grid cols={2}>
            <Tile>
              <h3 className={ui.tileTitle}>Online-Antrag</h3>
              <p className={ui.tileText}>
                Fülle unser digitales Anmeldeformular aus und werde direkt Mitglied. Schnell,
                einfach und papierlos.
              </p>
              <div className={ui.tileFooter}>
                <Button href="https://antrag.dckirrberg.de">Online-Antrag ausfüllen</Button>
              </div>
            </Tile>
            <Tile>
              <h3 className={ui.tileTitle}>Persönlich beim Training</h3>
              <p className={ui.tileText}>
                Komm einfach zu einem unserer Trainingsabende vorbei. Du kannst den Antrag auch
                direkt im Vereinsheim unterschreiben.
              </p>
              <div className={ui.tileFooter}>
                <Button href="/dateien/Mitgliederantrag.pdf" variant="secondary">
                  Antrag als PDF
                </Button>
              </div>
            </Tile>
          </Grid>
        </Section>

        <Section tone="fade" title="Das erwartet dich als Mitglied">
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

        <Callout title="Noch Fragen?" text="Der Vorstand hilft dir gern weiter.">
          <Button href="mailto:vorstand@dckirrberg.de">E-Mail an den Vorstand</Button>
          <Button href="/dateien/Beitragsordnung.pdf" variant="secondary">
            Beitragsordnung
          </Button>
        </Callout>
      </main>
    </Layout>
  );
}
