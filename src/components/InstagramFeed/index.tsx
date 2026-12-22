import React from 'react';
import styles from './InstagramFeed.module.css';

/**
 * Die letzten Beiträge von @dckirrberg.
 * Bewusst als reine iFrames (instagram.com/p/<id>/embed) statt mit Instagrams
 * embed.js: Das Skript lief pro Beitrag erneut und warf im Browser Fehler
 * ("Script error."). Fehler im iFrame bleiben im iFrame.
 */
const postIds = ['DTgLzlZDHa-', 'DMXHMHxsJPg', 'DJ1RWCYIJcP'];

export default function InstagramFeed(): JSX.Element {
  return (
    <div className={styles.feed}>
      {postIds.map((id, idx) => (
        <div key={id} className={styles.post}>
          <iframe
            src={`https://www.instagram.com/p/${id}/embed/`}
            title={`Instagram-Beitrag ${idx + 1} von @dckirrberg`}
            loading="lazy"
            scrolling="no"
          />
        </div>
      ))}
    </div>
  );
}
