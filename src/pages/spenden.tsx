import React from 'react';
import Layout from '@theme/Layout';
import {
  Button,
  CopyButton,
  Grid,
  List,
  PageHero,
  Section,
  Tile,
  TileIcon,
  ui,
  type IconName,
} from '../components/ui';
import styles from './Spenden.module.css';

const reasons: {icon: IconName; title: string; description: string}[] = [
  {
    icon: 'target',
    title: 'Ausrüstung',
    description: 'Hochwertige Dartboards und Equipment für Training und Wettkämpfe.',
  },
  {
    icon: 'home',
    title: 'Trainingsstätte',
    description: 'Ausbau und Verbesserung unserer Trainingsräume.',
  },
  {
    icon: 'sparkle',
    title: 'Jugendförderung',
    description: 'Nachwuchsarbeit und Förderung junger Talente im Dartsport.',
  },
];

const bankDetails = [
  {label: 'Empfänger', value: 'DC Kirrberg e.V.', copy: true},
  {label: 'IBAN', value: 'DE10 5945 0010 1030 6073 92', copy: true},
  {label: 'BIC', value: 'SALADE51HOM', copy: true},
  {label: 'Bank', value: 'Kreissparkasse Saarpfalz', copy: false},
  {label: 'Verwendungszweck', value: 'Spende DC Kirrberg', copy: true},
];

export default function Spenden(): JSX.Element {
  return (
    <Layout title="Spenden" description="Unterstütze den DC Kirrberg e.V. mit einer Spende – Bankverbindung und Spendenbescheinigung.">
      <PageHero
        image="spenden"
        title="Deine Spende hilft dem Dartsport vor Ort"
        lead="Als junger Verein sind wir auf die Unterstützung unserer Mitglieder und Freunde angewiesen. Mit deiner Spende förderst du den Dartsport in der Region.">
        <Button href="#bankverbindung">Zur Bankverbindung</Button>
      </PageHero>

      <main>
        <Section id="bankverbindung" tone="red" title="Unsere Bankverbindung" width="narrow">
          <List
            items={bankDetails.map((d) => ({
              label: (
                <>
                  <span className={styles.bankLabel}>{d.label}</span>
                  <span className={styles.bankValue}>{d.value}</span>
                </>
              ),
              trailing: d.copy ? <CopyButton value={d.value} label={d.label} /> : undefined,
            }))}
          />
        </Section>

        <Section tone="fade" title="Dafür nutzen wir Spenden">
          <Grid cols={3}>
            {reasons.map((r) => (
              <Tile key={r.title}>
                <TileIcon name={r.icon} />
                <h3 className={ui.tileTitle}>{r.title}</h3>
                <p className={ui.tileText}>{r.description}</p>
              </Tile>
            ))}
          </Grid>
        </Section>

        <Section title="Gut zu wissen">
          <Grid cols={2}>
            <Tile>
              <h3 className={ui.tileTitle}>Spendenbescheinigung</h3>
              <p className={ui.tileText}>
                Als gemeinnütziger Verein stellen wir dir gerne eine Zuwendungsbescheinigung für deine
                Steuererklärung aus. Schreib einfach an Nadine Tobi-Kratz.
              </p>
              <div className={ui.tileFooter}>
                <Button href="mailto:nadine.tobi-kratz@dckirrberg.de" variant="link">
                  nadine.tobi-kratz@dckirrberg.de
                </Button>
              </div>
            </Tile>
            <Tile>
              <h3 className={ui.tileTitle}>Dauerhaft unterstützen</h3>
              <p className={ui.tileText}>
                Als Unternehmen oder Privatperson kannst du uns auch langfristig als Sponsor begleiten.
              </p>
              <div className={ui.tileFooter}>
                <Button href="/sponsoring" variant="link">
                  Sponsor werden
                </Button>
              </div>
            </Tile>
          </Grid>
        </Section>
      </main>
    </Layout>
  );
}
