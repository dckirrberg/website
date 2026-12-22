// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const { themes } = require("prism-react-renderer");

const lightCodeTheme = themes.github;
const darkCodeTheme = themes.dracula;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "DC Kirrberg e.V.",
  tagline: "GOOD DARTS in Homburg an der Saar",
  url: "https://dckirrberg.de",
  baseUrl: "/",
  // Deutsch: Seitensprache für Browser und Vorlesehilfen
  i18n: { defaultLocale: "de", locales: ["de"] },
  onBrokenLinks: "throw",
  markdown: {
  hooks: {
    onBrokenMarkdownLinks: "warn",
  },
},
  favicon: "img/favicon.ico",
  organizationName: "dckirrberg", // Usually your GitHub org/user name.
  projectName: "website", // Usually your repo name.

  presets: [
    [
      "@docusaurus/preset-classic",
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          breadcrumbs: false,
          sidebarPath: require.resolve("./sidebars.js"),
          // Please change this to your repo.
          editUrl: "https://github.com/dckirrberg/website/edit/main/website/",
        },
        // Der alte Blog (2021–2023) wird nicht mehr veröffentlicht; die Beiträge
        // liegen weiter im Ordner blog/.
        blog: false,
        pages: {
          exclude: [
            "**/_*.{js,jsx,ts,tsx,md,mdx}",
            "**/_*/**",
            "**/*.test.{js,jsx,ts,tsx}",
            "**/__tests__/**",
            // Nirgends verlinkte Altseiten. Zeile löschen = Seite wieder online.
            "markdown-page.md",
            "partner.tsx",
            "forderungsrangliste_temp.tsx",
          ],
        },
        theme: {
          customCss: require.resolve("./src/css/custom.css"),
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: "dark",
        disableSwitch: true,
        respectPrefersColorScheme: false,
      },
      // Die Navigation ist eine eigene Komponente (src/theme/Navbar).
      // Menüpunkte werden in src/data/navigation.ts gepflegt.
      navbar: {
        title: "DC Kirrberg e.V.",
        items: [],
      },
      footer: {
        style: "dark",

        links: [
          {
            title: "Verein",
            items: [
              { label: "Über uns", to: "/team" },
              { label: "Mitglied werden", to: "/mitgliedwerden" },
              { label: "Jugendabteilung", to: "/jugendabteilung" },
              { label: "Termine", to: "/termine" },
              { label: "Downloads", to: "/downloads" },
              { label: "Webshop", href: "https://artikel.dckirrberg.de" },
            ],
          },
          {
            title: "Kontakt",
            items: [
              {
                label: "vorstand@dckirrberg.de",
                href: "mailto:vorstand@dckirrberg.de",
              },
              { label: "Spenden", to: "/spenden" },
              { label: "Sponsoring", to: "/sponsoring" },
            ],
          },
          {
            title: "Social Media",
            items: [
              {
                label: "Instagram",
                href: "https://instagram.com/dckirrberg",
              },
              {
                label: "Facebook",
                href: "https://facebook.com/dckirrberg",
              },
            ],
          },
          {
            title: "Links",
            items: [
              {
                label: "Impressum",
                to: "/docs/impressum",
              },
            ],
          },
        ],
        copyright: `© ${new Date().getFullYear()} DC Kirrberg e.V.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
    }),
};

module.exports = config;
