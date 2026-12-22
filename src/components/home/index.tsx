/**
 * Bausteine der Startseite unterhalb des 3D-Boards (src/components/stage).
 * Alles Wichtige steht offen da: Niemand muss klicken, um etwas zu erfahren.
 */
import React, {useEffect, useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import Calendar from '../Calendar';
import TeamPhoto from '../TeamPhoto';
import {SmartLink} from '../ui';
import {club, places, titles, trainings} from '../../data/club';
import {useFixtures} from '../../data/fixtures';
import sponsorData from '../../data/sponsors.json';
import board from '../../team.json';
import styles from './home.module.css';

const NewTab = () => <span className={styles.srOnly}> (öffnet in neuem Tab)</span>;

/* ---------- Sponsoren: Leiste direkt unter dem Startbild ---------- */

function SponsorLogo({s}: {s: (typeof sponsorData.sponsors)[number]}): JSX.Element {
  const img = <img src={s.logo} alt={s.name} decoding="async" />;
  return s.url ? (
    <SmartLink href={s.url} className={styles.logo}>
      {img}
    </SmartLink>
  ) : (
    <span className={styles.logo}>{img}</span>
  );
}

export function SponsorStrip(): JSX.Element {
  return (
    <section className={styles.strip} aria-label="Unsere Sponsoren">
      <div className={clsx(styles.wrap, styles.stripInner)}>
        <p className={styles.stripLabel}>Unsere Sponsoren</p>
        <ul className={styles.stripLogos}>
          {sponsorData.sponsors.map((s) => (
            <li key={s.name}>
              <SponsorLogo s={s} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Training: eine Woche, ein Blatt pro Tag ---------- */

const WEEK = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];

const hour = (time: string) => time.replace(':00', '');

export function Training(): JSX.Element {
  useBrokenLinks().collectAnchor('training');
  // Der heutige Tag wird erst im Browser markiert
  const [today, setToday] = useState(0);
  useEffect(() => setToday(new Date().getDay()), []);

  return (
    <section id="training" className={styles.training}>
      <div className={styles.wrap}>
        <h2 className={styles.h2}>Wann wir trainieren</h2>
        <ol className={styles.week}>
          {WEEK.map((day, i) => {
            const t = trainings.find((x) => x.weekdays.includes(i + 1));
            if (!t) return null;
            return (
              <li key={day} className={clsx(styles.day, t.id !== 'offen' && styles.dayGroup)}>
                <h3 className={styles.dayName}>
                  {day}
                  {today === i + 1 && <span className={styles.today}>Heute</span>}
                </h3>
                <div className={styles.dayBody}>
                  <p className={styles.dayTime}>
                    {t.end ? `${hour(t.start)} bis ${hour(t.end)} Uhr` : `ab ${hour(t.start)} Uhr`}
                  </p>
                  <p className={styles.dayTitle}>{t.title}</p>
                  <p className={styles.dayPlace}>{t.place.name}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className={styles.trainingNote}>
          Zum offenen Training kann jeder kommen, einfach vorbeischauen und mitwerfen. Beim Jugendtraining leihen wir
          Darts aus.
        </p>
        <ul className={styles.places}>
          {Object.values(places).map((p) => (
            <li key={p.name}>
              <p>
                <strong>{p.name}</strong>
                <br />
                {p.address}
              </p>
              <a className={styles.buttonLine} href={p.map} target="_blank" rel="noopener noreferrer">
                Weg anzeigen
                <span className={styles.srOnly}> zum {p.name}</span>
                <NewTab />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Der Verein: Mannschaftsfoto in voller Farbe ---------- */

export function AboutUs(): JSX.Element {
  return (
    <section className={styles.about}>
      <TeamPhoto />
      <div className={styles.wrap}>
        <div className={styles.aboutText}>
          <h2 className={styles.h2}>Das sind wir</h2>
          <div>
            <p className={styles.lead}>
              Im November 2021 haben 15 Freunde des Dartsports den Verein gegründet. Heute sind wir über 150
              Mitglieder, davon {club.activePlayers} aktive Spieler in sieben Mannschaften. Dazu kommt unsere eigene
              Jugendabteilung.
            </p>
            <div className={styles.buttons}>
              <Link className={styles.buttonLight} to="/team">
                Mehr über uns
              </Link>
              <Link className={styles.buttonLine} to="/jugendabteilung">
                Zur Jugendabteilung
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Monatskalender mit allen Spieltagen ---------- */

export function Dates(): JSX.Element {
  const {status, fixtures} = useFixtures();
  useBrokenLinks().collectAnchor('termine');
  return (
    <section id="termine" className={styles.dates}>
      <div className={styles.wrap}>
        <h2 className={styles.h2}>Unsere Spieltermine</h2>
        <div className={styles.datesBox}>
          <Calendar status={status} fixtures={fixtures} />
        </div>
        <div className={styles.buttons}>
          <Link className={styles.buttonLight} to="/ergebnisse">
            Mannschaften und Tabellen
          </Link>
          <Link className={styles.buttonLine} to="/downloads#kalender">
            Termine in den eigenen Kalender
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Meistertitel ---------- */

export function Champions(): JSX.Element {
  return (
    <section className={styles.champions}>
      <picture>
        <source media="(max-width: 899px)" srcSet="/img/home/meister-hoch.webp" width={1100} height={1096} />
        <img
          className={styles.championsImage}
          src="/img/home/meister-breit.webp"
          width={2400}
          height={1350}
          alt="Dartboard mit vier Pfeilen, auf jedem steht eine Meistersaison"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <div className={styles.wrap}>
        <div className={styles.championsText}>
          <h2 className={styles.h2}>Viermal in Folge Meister</h2>
          <ol className={styles.titleList}>
            {titles.map((t) => (
              <li key={t.season}>
                <span className={styles.season}>20{t.season}</span>
                <span className={styles.league}>{t.league}</span>
                <span className={styles.note}>{t.note.replace('&', 'und')}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Instagram: lädt erst nach Klick, vorher fließen keine Daten zu Meta ---------- */

export function InstagramGate({children}: {children: React.ReactNode}): JSX.Element {
  const [on, setOn] = useState(false);
  return (
    <section className={styles.insta}>
      <div className={styles.wrap}>
        <h2 className={styles.h2}>Neues aus dem Verein</h2>
        {on ? (
          <div className={styles.instaFeed}>{children}</div>
        ) : (
          <p className={styles.lead}>
            Bilder von Spieltagen und Turnieren zeigen wir auf Instagram.
            Beim Anzeigen werden Daten an Instagram übertragen.
          </p>
        )}
        <div className={styles.buttons}>
          {!on && (
            <button type="button" className={styles.buttonLight} onClick={() => setOn(true)}>
              Beiträge hier anzeigen
            </button>
          )}
          <a
            className={styles.buttonLine}
            href="https://www.instagram.com/dckirrberg"
            target="_blank"
            rel="noopener noreferrer">
            Instagram öffnen
            <NewTab />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Partner ---------- */

export function Partners(): JSX.Element {
  return (
    <section className={styles.partners}>
      <div className={styles.wrap}>
        <h2 className={styles.h2}>Unsere Sponsoren</h2>
        <ul className={styles.logos}>
          {sponsorData.sponsors.map((s) => (
            <li key={s.name}>
              <SponsorLogo s={s} />
            </li>
          ))}
        </ul>
        <div className={styles.buttons}>
          <Link className={styles.buttonLight} to="/sponsoring">
            Sponsor werden
          </Link>
          <Link className={styles.buttonLine} to="/spenden">
            Spenden
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ---------- Kontakt: Gesichter, Namen, Adressen ---------- */

const CONTACTS = ['Markus Didion', 'Michael Boscolo', 'Carsten Dietz'];

export function Contact(): JSX.Element {
  const people = CONTACTS.map((name) => board.find((p) => p.name === name)).filter(
    (p): p is (typeof board)[number] => Boolean(p),
  );
  return (
    <section id="kontakt" className={styles.contact}>
      <div className={styles.wrap}>
        <h2 className={styles.h2}>Noch Fragen? Schreib uns</h2>
        <ul className={styles.people}>
          {people.map((p) => (
            <li key={p.name} className={styles.person}>
              <img src={p.image_url} alt="" width={480} height={480} loading="lazy" decoding="async" />
              <div>
                <h3 className={styles.personName}>{p.name}</h3>
                <p>{p.title}</p>
                <a href={`mailto:${p.email}`}>
                  E-Mail schreiben
                  <span className={styles.srOnly}> an {p.name}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.join}>
          <p className={styles.lead}>
            Allgemeine Fragen beantwortet der Vorstand: <a href="mailto:vorstand@dckirrberg.de">vorstand@dckirrberg.de</a>
          </p>
          <Link className={styles.buttonLight} to="/mitgliedwerden">
            Mitglied werden
          </Link>
        </div>
      </div>
    </section>
  );
}
