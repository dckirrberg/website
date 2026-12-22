/**
 * Kopf der Startseite: Begrüßung, zwei klare Wege und ein 3D-Dartboard.
 * Wer aufs Board tippt, wirft einen Dart dorthin.
 */
import React, {useCallback, useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import BoardPoster from './BoardPoster';
import {pointOn} from './board';
import type {StageEngine} from './engine';
import styles from './stage.module.css';

const T20 = pointOn(20, 1.03);

/** Board über statt neben dem Text; gleiche Bedingung wie in stage.module.css */
const STACKED = '(max-width: 599px), (orientation: portrait)';

export default function Stage(): JSX.Element {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<StageEngine | null>(null);
  const [ready, setReady] = useState(false);

  /* 3D erst laden, wenn die Seite steht */
  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    (async () => {
      const font = document.fonts.load('700 40px "Sofia Sans Condensed Variable"').catch(() => {});
      const [{StageEngine: Engine}] = await Promise.all([
        import('./engine'),
        Promise.race([font, new Promise((r) => setTimeout(r, 1500))]),
      ]);
      const canvas = canvasRef.current;
      if (cancelled || !canvas) return;

      const engine = new Engine(canvas, {reducedMotion});
      engineRef.current = engine;
      setReady(true);

      // Dem Board gehört der Streifen zwischen Menüleiste und Text (oder Unterkante)
      const measure = () => {
        if (engineRef.current !== engine) return;
        const frame = canvas.getBoundingClientRect();
        const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dck-nav-offset')) || 0;
        const beside = !window.matchMedia(STACKED).matches;
        const floor = beside || !textRef.current ? frame.height : textRef.current.getBoundingClientRect().top - frame.top;
        engine.setZone({top: nav + 12, bottom: floor - 12, beside});
      };
      measure();
      const resize = new ResizeObserver(() => requestAnimationFrame(measure));
      resize.observe(canvas);
      let onScreen = true;
      const update = () => (onScreen && !document.hidden ? engine.start() : engine.stop());
      const seen = new IntersectionObserver(([e]) => {
        onScreen = e.isIntersecting;
        update();
      });
      seen.observe(canvas);
      document.addEventListener('visibilitychange', update);
      update();

      // Der erste Pfeil fliegt von selbst
      const first = window.setTimeout(() => engine.throwAim(T20, 0), reducedMotion ? 100 : 1500);

      cleanup = () => {
        window.clearTimeout(first);
        resize.disconnect();
        seen.disconnect();
        document.removeEventListener('visibilitychange', update);
        engine.dispose();
        engineRef.current = null;
      };
    })().catch((err) => {
      // Kein WebGL: Das Standbild bleibt stehen
      console.warn('3D-Board nicht verfügbar:', err);
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    engineRef.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  }, []);

  return (
    <section ref={rootRef} className={styles.stage} onPointerMove={onPointerMove}>
      <BoardPoster className={clsx(styles.poster, ready && styles.posterOff)} />
      <canvas
        ref={canvasRef}
        className={clsx(styles.canvas, ready && styles.canvasOn)}
        aria-hidden="true"
        onClick={(e) => engineRef.current?.throwAt(e.clientX, e.clientY)}
      />

      <div className={styles.layer}>
        <div ref={textRef}>
          <h1 className={styles.title}>Die Sterne vom Tussberch</h1>
          <p className={styles.lead}>
            Wir sind der Dartverein in Homburg-Kirrberg. Ob erster Wurf oder Liga: Bei uns ist jeder willkommen.
          </p>
          <div className={styles.actions}>
            <Link to="/mitgliedwerden" className={styles.primary} data-join>
              Mitglied werden
            </Link>
            <a href="#training" className={styles.secondary}>
              Trainingszeiten
            </a>
          </div>
          <p className={styles.hint}>Erst mal reinschnuppern? Komm einfach beim Training vorbei.</p>
        </div>
      </div>
    </section>
  );
}
