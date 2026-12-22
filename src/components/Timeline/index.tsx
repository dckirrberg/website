import React, {useEffect, useRef, useState} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

export type Milestone = {date: string; title: string; description: string};

/**
 * Vereinsgeschichte als Zeitleiste: Die Linie füllt sich beim Scrollen bis
 * zur Bildschirmmitte, erreichte Meilensteine werden markiert.
 */
export default function Timeline({items}: {items: Milestone[]}): JSX.Element {
  const ref = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const list = ref.current;
    if (!list) return undefined;
    let frame = 0;
    const update = () => {
      const rect = list.getBoundingClientRect();
      const mark = window.innerHeight * 0.55;
      const p = Math.max(0, Math.min(1, (mark - rect.top) / rect.height));
      setProgress(p);
      const dots = list.querySelectorAll<HTMLElement>('[data-dot]');
      let last = -1;
      dots.forEach((dot, i) => {
        if (dot.getBoundingClientRect().top < mark) last = i;
      });
      setReached(last);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <ol ref={ref} className={styles.timeline} style={{['--p' as string]: progress}}>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.fill} />
      </span>
      {items.map((m, i) => (
        <li key={`${m.date}-${m.title}`} className={clsx(styles.item, i <= reached && styles.reached)}>
          <span className={styles.dot} data-dot aria-hidden="true" />
          <span className={styles.date}>{m.date}</span>
          <span className={styles.title}>{m.title}</span>
          <span className={styles.text}>{m.description}</span>
        </li>
      ))}
    </ol>
  );
}
