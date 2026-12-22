import React from 'react';
import Layout from '@theme/Layout';
import InstagramFeed from '../components/InstagramFeed';
import Stage from '../components/stage';
import {AboutUs, Champions, Contact, Dates, InstagramGate, Partners, SponsorStrip, Training} from '../components/home';

export default function Home(): JSX.Element {
  return (
    <Layout
      title="Steeldarts in Homburg-Kirrberg"
      description="DC Kirrberg e.V. – die Sterne vom Tussberch. Steeldarts-Verein in Homburg an der Saar mit über 150 Mitgliedern, sieben Mannschaften, Jugendabteilung und offenem Training.">
      <main>
        <Stage />
        <SponsorStrip />
        <Training />
        <Dates />
        <AboutUs />
        <Champions />
        <InstagramGate>
          <InstagramFeed />
        </InstagramGate>
        <Partners />
        <Contact />
      </main>
    </Layout>
  );
}
