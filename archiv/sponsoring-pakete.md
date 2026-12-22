# Sponsoring-Pakete Single, Double, Triple

Vorübergehend von der Seite Sponsoring genommen (22. Dezember 2026). Zum
Wiederherstellen Daten und Abschnitt in `src/pages/sponsoring.tsx` einsetzen und
die Stile als `src/pages/Sponsoring.module.css` anlegen.

```tsx
const packages = [
  {
    name: 'Single',
    features: ['Logo auf der Website', 'Erwähnung in Social Media', 'Nennung in Spieltagsankündigungen'],
  },
  {
    name: 'Double',
    features: ['Alle Single-Leistungen', 'Erwähnung in Vereinsnewslettern'],
  },
  {
    name: 'Triple',
    features: ['Alle Double-Leistungen', 'Anzeige im Vereinsgelände', 'Plakat- und Leinwandwerbung'],
    featured: true,
  },
];

        <Section
          tone="fade"
          title="Single, Double, Triple"
          intro="Drei Pakete als Ausgangspunkt. Den passenden Umfang finden wir gemeinsam.">
          <Grid cols={3}>
            {packages.map((pkg) => (
              <Tile key={pkg.name} className={pkg.featured ? styles.featured : undefined}>
                <h3 className={styles.packageName}>{pkg.name}</h3>
                <ul className={styles.features}>
                  {pkg.features.map((f) => (
                    <li key={f}>
                      <Icon name="check" size={20} className={styles.featureIcon} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </Tile>
            ))}
          </Grid>
        </Section>

```

```css
.featured.featured {
  background: var(--dck-deep);
  color: #fff;
  --dck-label: #fff;
  --dck-red-text: #fff;
}

.packageName {
  margin: 0 0 1.25rem;
  font-size: clamp(2.25rem, 1.8rem + 1.4vw, 3rem);
  line-height: 1;
  color: var(--dck-label);
}

.features {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.features li {
  display: flex;
  align-items: flex-start;
  gap: 0.625rem;
  font-size: 1.0625rem;
  line-height: 1.4;
}

.featureIcon {
  flex: none;
  margin-top: 0.15rem;
  color: var(--dck-red-text);
}
```
