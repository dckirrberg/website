import React from 'react';
import sponsorData from '../../data/sponsors.json';
import {ui} from '../ui';

type Sponsor = {
  name: string;
  url: string;
  logo: string;
};

/** Logo-Raster aller Sponsoren aus src/data/sponsors.json. */
export default function SponsorLogos(): JSX.Element {
  return (
    <ul className={ui.logos}>
      {(sponsorData.sponsors as Sponsor[]).map((sponsor) => (
        <li key={sponsor.name}>
          {sponsor.url ? (
            <a
              href={sponsor.url}
              target="_blank"
              rel="noopener noreferrer"
              className={ui.logoTile}
              aria-label={`${sponsor.name} (öffnet in neuem Tab)`}>
              <img src={sponsor.logo} alt="" loading="lazy" decoding="async" />
            </a>
          ) : (
            <div className={ui.logoTile}>
              <img src={sponsor.logo} alt={sponsor.name} loading="lazy" decoding="async" />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
