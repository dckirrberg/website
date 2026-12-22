import React, {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import clsx from 'clsx';
import Icon, {type IconName} from './Icon';
import styles from './ui.module.css';

export {Icon, styles as ui};
export type {IconName};

/* ------------------------------------------------------------------
   Links
   ------------------------------------------------------------------ */

const isExternal = (href: string) => /^(https?:)?\/\//.test(href);
const isProtocol = (href: string) => /^(mailto|tel):/.test(href);
const isStaticFile = (href: string) => /\.[a-z0-9]{2,4}$/i.test(href.split(/[?#]/)[0]);
const opensNewTab = (href: string) => isExternal(href) || /\.pdf$/i.test(href);

type SmartLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
};

/**
 * Interne Seiten über den Docusaurus-Router, alles andere als normaler Link.
 * Externe Ziele und PDFs öffnen in einem neuen Tab und sagen das auch
 * Screenreadern.
 */
export function SmartLink({href, className, children, ...rest}: SmartLinkProps): JSX.Element {
  if (!isExternal(href) && !isProtocol(href) && !isStaticFile(href)) {
    return (
      <Link to={href} className={className} {...rest}>
        {children}
      </Link>
    );
  }
  const newTab = opensNewTab(href);
  return (
    <a
      href={href}
      className={className}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      {...rest}>
      {children}
      {newTab && <span className={styles.srOnly}> (öffnet in neuem Tab)</span>}
    </a>
  );
}

/* ------------------------------------------------------------------
   Kopieren-Knopf mit Rückmeldung im Knopf selbst (feedback.md)
   ------------------------------------------------------------------ */

export function CopyButton({value, label}: {value: string; label: string}): JSX.Element {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value.replace(/\s+/g, label === 'IBAN' ? '' : ' '));
    } catch {
      // Fallback für ältere Browser
      const area = document.createElement('textarea');
      area.value = value;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      type="button"
      className={clsx(styles.copy, copied && styles.copied)}
      onClick={copy}
      aria-label={copied ? `${label} kopiert` : `${label} kopieren`}>
      <Icon name={copied ? 'check' : 'copy'} size={15} />
      <span aria-live="polite">{copied ? 'Kopiert' : 'Kopieren'}</span>
    </button>
  );
}

/* ------------------------------------------------------------------
   Seitenkopf: Text links, rechts ein 3D-Motiv vom Vereinsboard
   ------------------------------------------------------------------ */

type PageHeroProps = {
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  /** Motiv aus static/img/seiten, z. B. "jugend" */
  image?: string;
};

export function PageHero({title, lead, children, image}: PageHeroProps): JSX.Element {
  return (
    <header className={clsx(styles.hero, image && styles.heroWithImage)}>
      {image && (
        <img className={styles.heroImage} src={`/img/seiten/${image}.webp`} alt="" width={1300} height={1000} />
      )}
      <div className={styles.container}>
        <div className={styles.heroText}>
          <h1 className={styles.heroTitle}>{title}</h1>
          {lead && <p className={styles.heroLead}>{lead}</p>}
          {children && <div className={styles.heroActions}>{children}</div>}
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------
   Abschnitte & Raster. Der Ton setzt die Farben für alles darin:
   schwarz, dunkelrot oder ein Verlauf dazwischen
   ------------------------------------------------------------------ */

type SectionProps = {
  id?: string;
  title?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  tone?: 'black' | 'red' | 'fade';
  width?: 'default' | 'narrow';
};

const TONES = {black: styles.toneBlack, red: styles.toneRed, fade: styles.toneFade};

export function Section({
  id,
  title,
  intro,
  children,
  tone = 'black',
  width = 'default',
}: SectionProps): JSX.Element {
  // Sprungmarken (#training usw.) für den Link-Checker von Docusaurus registrieren
  useBrokenLinks().collectAnchor(id);
  return (
    <section id={id} className={clsx(styles.section, TONES[tone])}>
      <div className={styles.container}>
        {title && (
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>{title}</h2>
            {intro && <p className={styles.sectionIntro}>{intro}</p>}
          </div>
        )}
        <div className={width === 'narrow' ? styles.narrow : undefined}>{children}</div>
      </div>
    </section>
  );
}

export function Grid({
  cols = 3,
  children,
  className,
}: {
  cols?: 2 | 3 | 4 | 5;
  children: ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <div className={clsx(styles.grid, styles[`cols${cols}`], className)}>{children}</div>
  );
}

/* ------------------------------------------------------------------
   Kacheln
   ------------------------------------------------------------------ */

type TileProps = {
  href?: string;
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
};

export function Tile({href, children, className, ...rest}: TileProps): JSX.Element {
  if (href) {
    return (
      <SmartLink href={href} className={clsx(styles.tile, styles.tileLink, className)} {...rest}>
        {children}
      </SmartLink>
    );
  }
  return <div className={clsx(styles.tile, className)}>{children}</div>;
}

export function TileIcon({name}: {name: IconName}): JSX.Element {
  return (
    <span className={styles.tileIcon}>
      <Icon name={name} size={40} />
    </span>
  );
}

/* ------------------------------------------------------------------
   Buttons
   ------------------------------------------------------------------ */

type ButtonProps = {
  href: string;
  variant?: 'primary' | 'secondary' | 'link';
  icon?: IconName;
  children: ReactNode;
  className?: string;
};

export function Button({
  href,
  variant = 'primary',
  icon,
  children,
  className,
}: ButtonProps): JSX.Element {
  let trailing: IconName | undefined;
  if (variant === 'link' && !isProtocol(href)) {
    trailing = isExternal(href) ? 'arrowUpRight' : 'chevronRight';
  }
  return (
    <SmartLink
      href={href}
      className={clsx(
        variant === 'link' ? styles.textLink : styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        className,
      )}>
      {icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
      {trailing && <Icon name={trailing} size={16} className={styles.textLinkIcon} />}
    </SmartLink>
  );
}

/* ------------------------------------------------------------------
   Kennzahlen des Vereins
   ------------------------------------------------------------------ */

export function Facts({items}: {items: {value: ReactNode; label: ReactNode}[]}): JSX.Element {
  return (
    <ul className={styles.facts}>
      {items.map((item, idx) => (
        <li key={idx} className={styles.fact}>
          <strong>{item.value}</strong> <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------
   Gruppierte Liste (lists-and-tables.md)
   ------------------------------------------------------------------ */

export type ListItem = {
  label: ReactNode;
  detail?: ReactNode;
  icon?: IconName;
  href?: string;
  trailing?: ReactNode;
};

function accessoryFor(href: string): IconName {
  if (isExternal(href)) return 'arrowUpRight';
  if (/\.(ics|pdf)$/i.test(href)) return 'download';
  return 'chevronRight';
}

export function List({items, className}: {items: ListItem[]; className?: string}): JSX.Element {
  const withIcons = items.some((i) => i.icon);
  return (
    <ul className={clsx(styles.list, withIcons && styles.listWithIcons, className)}>
      {items.map((item, idx) => {
        const body = (
          <>
            {item.icon && (
              <span className={styles.listIcon}>
                <Icon name={item.icon} size={18} />
              </span>
            )}
            <span className={styles.listText}>
              <span className={styles.listLabel}>{item.label}</span>
              {item.detail && <span className={styles.listDetail}>{item.detail}</span>}
            </span>
            {item.trailing && <span className={styles.listTrailing}>{item.trailing}</span>}
            {item.href && (
              <Icon name={accessoryFor(item.href)} size={18} className={styles.listAccessory} />
            )}
          </>
        );
        return (
          <li key={idx} className={styles.listItem}>
            {item.href ? (
              <SmartLink href={item.href} className={clsx(styles.listRow, styles.listRowLink)}>
                {body}
              </SmartLink>
            ) : (
              <div className={styles.listRow}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------
   Aufklappbare Fragen (disclosure-controls.md)
   ------------------------------------------------------------------ */

export function Disclosures({
  items,
}: {
  items: {q: ReactNode; a: ReactNode}[];
}): JSX.Element {
  return (
    <div className={styles.list}>
      {items.map((item, idx) => (
        <details key={idx} className={styles.disclosure}>
          <summary className={styles.disclosureSummary}>
            <span>{item.q}</span>
            <Icon name="chevronDown" size={18} className={styles.disclosureIcon} />
          </summary>
          <div className={styles.disclosureBody}>{item.a}</div>
        </details>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------
   Personen
   ------------------------------------------------------------------ */

type PersonProps = {
  name: string;
  role: ReactNode;
  image?: string;
  email?: string;
  phone?: string;
  children?: ReactNode;
};

export function Person({name, role, image, email, phone, children}: PersonProps): JSX.Element {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <article className={clsx(styles.tile, styles.person)}>
      {image && !imageFailed ? (
        <img
          className={styles.personPhoto}
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span className={clsx(styles.personPhoto, styles.personPlaceholder)} aria-hidden="true">
          <img src="/img/logo.svg" alt="" width={150} height={150} loading="lazy" />
        </span>
      )}
      <div className={styles.personBody}>
      <h3 className={styles.personName}>{name}</h3>
      <p className={styles.personRole}>{role}</p>
      {children && <div className={styles.personText}>{children}</div>}
      {(email || phone) && (
        <div className={styles.personContact}>
          {email && (
            <a href={`mailto:${email}`} className={styles.personLink}>
              <Icon name="mail" size={16} />
              {/* Umbruch, wenn nötig, nur vor dem @ */}
              <span>
                {email.split('@')[0]}
                <wbr />@{email.split('@')[1]}
              </span>
            </a>
          )}
          {phone && (
            <a href={`tel:${phone.replace(/\s+/g, '')}`} className={styles.personLink}>
              <Icon name="phone" size={16} />
              <span>{phone}</span>
            </a>
          )}
        </div>
      )}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------
   Abschluss-Aufruf am Seitenende
   ------------------------------------------------------------------ */

export function Callout({
  title,
  text,
  children,
}: {
  title: ReactNode;
  text?: ReactNode;
  children?: ReactNode;
}): JSX.Element {
  return (
    <section className={styles.callout}>
      <div className={clsx(styles.container, styles.calloutInner)}>
        <div>
          <h2 className={styles.sectionTitle}>{title}</h2>
          {text && <p className={styles.sectionIntro}>{text}</p>}
        </div>
        {children && <div className={styles.calloutActions}>{children}</div>}
      </div>
    </section>
  );
}
