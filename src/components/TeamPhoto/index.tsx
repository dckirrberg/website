import React from 'react';
import styles from './styles.module.css';

/** Aktuelles Vereinsfoto über die ganze Breite; am Handy enger zugeschnitten */
export default function TeamPhoto(): JSX.Element {
  return (
    <picture className={styles.photo}>
      <source media="(max-width: 899px)" srcSet="/dateien/team/web/team-hoch.webp" width={1240} height={628} />
      <img
        src="/dateien/team/web/team-2000.webp"
        srcSet="/dateien/team/web/team-1200.webp 1200w, /dateien/team/web/team-2000.webp 2000w"
        sizes="100vw"
        width={2000}
        height={868}
        alt="Mitglieder des DC Kirrberg in Vereinsjacken jubeln auf der Tribüne im Sportpark"
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}
