/**
 * Navigation des DC Kirrberg – ersetzt die Docusaurus-Navbar.
 *
 * Eine ruhige, durchgehende Glasleiste (liquid-glass.md › functional layer):
 * - Desktop: Wappen links, Bereiche als feine Textlinks, eine dünne rote
 *   Linie gleitet unter den aktiven bzw. überfahrenen Punkt.
 * - Mobil: beschrifteter Menü-Knopf und ein Vollbild-Menü mit großen
 *   Einträgen; seltener gebrauchte Seiten stehen kleiner darunter.
 */
import React, {useCallback, useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {useLocation} from '@docusaurus/router';
import clsx from 'clsx';
import Icon from '../../components/ui/Icon';
import {moreItems, navItems, primaryAction, type NavItem} from '../../data/navigation';
import styles from './styles.module.css';

const normalize = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

function isActive(pathname: string, to: string): boolean {
  const p = normalize(pathname);
  if (to === '/') return p === '/';
  return p === to || p.startsWith(`${to}/`);
}

function useScrolled(): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return scrolled;
}

/**
 * "Mitglied werden" soll immer nur einmal zu sehen sein: Solange ein Knopf der
 * Seite (data-join) im Bild ist, bleibt der in der Leiste weg.
 */
function useJoinInView(pathname: string): boolean {
  // Auf der Startseite steht der große Knopf beim Laden im Bild
  const [inView, setInView] = useState(normalize(pathname) === '/');
  useEffect(() => {
    const buttons = document.querySelectorAll('[data-join]');
    if (buttons.length === 0) {
      setInView(false);
      return undefined;
    }
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
        setInView(visible.size > 0);
      },
      // Was unter der Leiste liegt, zählt als nicht sichtbar
      {rootMargin: '-72px 0px 0px 0px'},
    );
    buttons.forEach((b) => observer.observe(b));
    return () => observer.disconnect();
  }, [pathname]);
  return inView;
}

function NavLink({
  item,
  className,
  children,
  ...rest
}: {
  item: NavItem;
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLAnchorElement>) {
  if (item.external) {
    return (
      <a href={item.to} className={className} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
        <span className={styles.srOnly}> (öffnet in neuem Tab)</span>
      </a>
    );
  }
  return (
    <Link to={item.to} className={className} {...rest}>
      {children}
    </Link>
  );
}

function Brand({onClick}: {onClick?: () => void}) {
  return (
    <Link to="/" className={styles.brand} aria-label="DC Kirrberg e.V. – Startseite" onClick={onClick}>
      <span className={styles.logoDisc}>
        <img src="/img/logo.svg" alt="" width={48} height={48} />
      </span>
      <span className={styles.brandText}>DC Kirrberg e.V.</span>
    </Link>
  );
}

/* ------------------------------------------------------------------
   Desktop: Textlinks mit gleitender Linie
   ------------------------------------------------------------------ */

function DesktopLinks({pathname}: {pathname: string}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [bar, setBar] = useState<{x: number; w: number} | null>(null);
  const [settled, setSettled] = useState(false);
  const active = navItems.find((i) => !i.external && isActive(pathname, i.to))?.to ?? null;
  const target = hovered ?? active;

  const measure = useCallback(() => {
    const list = listRef.current;
    const el = target ? list?.querySelector<HTMLElement>(`[data-to="${target}"] > a`) : null;
    // offsetLeft bezieht sich auf <nav> (einziger positionierter Vorfahr)
    setBar(el ? {x: el.offsetLeft, w: el.offsetWidth} : null);
  }, [target]);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  // Erst gleiten, wenn die Linie einmal sitzt
  useEffect(() => {
    if (!bar || settled) return undefined;
    const id = window.requestAnimationFrame(() => setSettled(true));
    return () => window.cancelAnimationFrame(id);
  }, [bar, settled]);

  return (
    <nav aria-label="Hauptnavigation" className={styles.desktopNav}>
      <ul ref={listRef} className={styles.links} onMouseLeave={() => setHovered(null)}>
        {navItems.map((item) => {
          const on = item.to === active;
          return (
            <li key={item.to} data-to={item.to}>
              <NavLink
                item={item}
                className={clsx(styles.link, on && styles.linkActive)}
                aria-current={on ? 'page' : undefined}
                onMouseEnter={() => setHovered(item.to)}
                onFocus={() => setHovered(item.to)}
                onBlur={() => setHovered(null)}>
                {item.label}
                {item.external && <Icon name="arrowUpRight" size={12} className={styles.extIcon} />}
              </NavLink>
            </li>
          );
        })}
      </ul>
      <span
        aria-hidden="true"
        className={clsx(styles.indicator, bar && styles.indicatorOn, !settled && styles.still, hovered && hovered !== active && styles.indicatorHover)}
        style={bar ? {transform: `translateX(${bar.x}px)`, width: bar.w} : undefined}
      />
    </nav>
  );
}

/* ------------------------------------------------------------------
   Mobil: Vollbild-Menü
   ------------------------------------------------------------------ */

function MobileMenu({pathname, onClose}: {pathname: string; onClose: () => void}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    rootRef.current?.querySelector<HTMLElement>('a')?.focus({preventScroll: true});
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div ref={rootRef} id="dck-menu" className={styles.overlay}>
      <nav aria-label="Hauptnavigation" className={styles.overlayInner}>
        <ul className={styles.bigLinks}>
          {navItems.map((item) => {
            const on = !item.external && isActive(pathname, item.to);
            return (
              <li key={item.to}>
                <NavLink
                  item={item}
                  className={clsx(styles.bigLink, on && styles.bigLinkActive)}
                  aria-current={on ? 'page' : undefined}
                  onClick={onClose}>
                  {item.label}
                  <Icon name="chevronRight" size={22} />
                </NavLink>
              </li>
            );
          })}
        </ul>

        <Link to={primaryAction.to} className={styles.overlayCta} onClick={onClose}>
          {primaryAction.label}
        </Link>
        <ul className={styles.moreLinks}>
          {moreItems.map((item) => (
            <li key={item.to}>
              <NavLink item={item} className={styles.moreLink} onClick={onClose}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default function Navbar(): JSX.Element {
  const {pathname} = useLocation();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const joinInView = useJoinInView(pathname);
  // Auch das offene Menü hat einen eigenen Knopf
  const hideCta = joinInView || open;

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus({preventScroll: true});
  }, []);

  // Beim Seitenwechsel schließen
  useEffect(() => setOpen(false), [pathname]);

  // Das Menü liegt neben der Leiste: backdrop-filter würde ein fixiertes Kind
  // auf die Höhe der Leiste begrenzen.
  return (
    <>
    <header className={clsx(styles.bar, (scrolled || open) && styles.barScrolled, open && styles.barOpen)}>
      <div className={clsx(styles.inner, hideCta && styles.innerNoCta)}>
        <Brand onClick={open ? close : undefined} />
        <DesktopLinks pathname={pathname} />
        <Link
          to={primaryAction.to}
          className={clsx(styles.cta, isActive(pathname, primaryAction.to) && styles.ctaActive, hideCta && styles.ctaHidden)}>
          {primaryAction.label}
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className={clsx(styles.toggle, open && styles.toggleOpen)}
          aria-expanded={open}
          aria-controls="dck-menu"
          onClick={() => (open ? close() : setOpen(true))}>
          <span>{open ? 'Schließen' : 'Menü'}</span>
          <span className={styles.toggleIcon} aria-hidden="true">
            <span className={styles.toggleLine} />
            <span className={styles.toggleLine} />
          </span>
        </button>
      </div>
    </header>
    {open && <MobileMenu pathname={pathname} onClose={close} />}
    </>
  );
}
