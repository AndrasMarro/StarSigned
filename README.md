# StarSigned

**Your zodiac sign, birth chart and place in the galaxy.** A fast, bilingual (English / Deutsch) astrology site with full birth charts, numerology, fixed stars, 3D skies and fresh readings every day.

**Live:** https://andrasmarro.github.io/StarSigned/

---

## Features

- **Birth chart.** Name, date, time and birthplace give you the ascendant, midheaven, houses, all planets, aspects, element balance and today's transits. Over 135,000 places are searchable, with historical time zones and summer time.
- **Numerology.** Life path, birthday, personal year, expression, soul urge, personality and maturity numbers, plus the numbers missing in your name.
- **Galactic horoscope.** Star line (Sirius, Pleiades, Arcturus, Orion, Andromeda, Lyra, Alpha Centauri, Draco), one of twelve soul archetypes, contacts between your planets and bright fixed stars or the Galactic Center, and your Maya day sign. A galaxy page explains them all.
- **3D.** A solar system with planets at their real positions and a time slider, every constellation as a turnable model with real star distances, and an armillary sphere in the hero. About 8 KB of own code instead of a 3D framework.
- **Easy date entry.** Day, month and year are plain fields, so nobody scrolls through decades in a mobile date picker.
- **Private.** The chart is calculated in the browser. Name, time and place are never sent anywhere. The place search only downloads a file named after the first two letters typed. Input is kept in `sessionStorage` until the tab closes.
- **Birthday finder.** Enter a date and get your sun sign, decan (with co-ruling sign), cusp detection, numerology life path number and the weekday you were born.
- **Interactive zodiac wheel.** A round overview of all twelve signs that slowly rotates, spins when dragged (with momentum), pauses on hover and filters by element. On touch screens the first tap previews a sign, the second opens it. Each element has its own colour.
- **12 in-depth sign profiles.** Element, modality, ruling planet, house, gemstone, lucky day and numbers, body area, opposite sign, strengths, weaknesses, love, career and best matches. A "closer look" section explains what the element, quality, ruling planet, house, body area and polarity actually mean for the sign.
- **Nice to know.** Every sign page has its mythology, its constellation in the night sky and a fun fact. Birthday results also show the sidereal (Vedic) sign and the constellation the Sun was actually in, including Ophiuchus.
- **Learn page.** History of the zodiac from Babylon to newspaper horoscopes, how sun signs are calculated, why signs are not constellations (precession) and exactly how this site computes everything.
- **The sky today.** Live moon phase with illumination, the sign the Moon and Sun are in, plus the next full and new moon.
- **Daily horoscopes.** A new reading for every sign each day, with love / career / wellbeing ratings, mood, lucky number and colour. Every visitor sees the same reading for the same day.
- **Motion.** Staggered spring-eased scroll reveals, and native cross-page View Transitions: the sign glyph morphs from the grid into the sign page. All motion respects `prefers-reduced-motion`.
- **English and German.** Every page exists in both languages, with `hreflang` links and automatic language detection on the start page.
- **Accessible and calm.** Semantic HTML, keyboard friendly, 44px touch targets, works without JavaScript (except the finder) and respects `prefers-reduced-motion`.

## Why Astro

The site is built with [Astro](https://astro.build), the best fit for a content site on GitHub Pages:

| | |
|---|---|
| **Static HTML** | All 35 pages are pre-rendered at build time. No server, no framework runtime. |
| **Tiny JavaScript** | Only the date-dependent parts run in the browser. The ephemeris, 3D scenes and place data load only when they are needed. React/Vue/Angular/Blazor would ship a whole runtime for the same result. |
| **Self-hosted fonts** | Instrument Serif and Geist are bundled via Fontsource. No third-party requests. |
| **Zero-cost hosting** | Plain files, deployed to GitHub Pages by a GitHub Action. |

Daily content is computed in the browser from the visitor's local date, so it stays current without nightly rebuilds. The pages also contain a build-time version as a no-JS fallback.

## Project structure

```
src/
  lib/
    zodiac.js     astrology math: sign lookup, decans, cusps, life path, moon phase, seeded PRNG
    content.js    English and German UI copy, sign profiles, explanations
    lore.js       mythology, astronomy facts, history and the learn page copy
    render.js     HTML for date-dependent blocks (used at build time and in the browser)
    astro.js      birth chart: planets, ascendant, houses, aspects, transits, fixed stars, star lines, Tzolk'in
    numerology.js name and date numbers
    cosmos.js     copy for the birth chart and galaxy pages
    chart-view.js turns a chart into HTML and SVG
    scene3d.js    small 3D engine on canvas; orrery.js and figure3d.js are the scenes
    stars.json    star positions and distances, generated by scripts/stars.mjs
    form.js       birth date fields; fold.js: accent-free names
  components/              BirthDate (date fields), Orrery (solar system with time slider)
  layouts/Base.astro       document shell, nav, language switch, SEO tags
  pages/index.astro        redirects to /en/ or /de/ based on browser language
  pages/[lang]/index.astro home: hero, sky today, daily horoscopes, sign grid
  pages/[lang]/[sign].astro sign profile with personal, daily and closer-look panels
  pages/[lang]/wheel.astro  rotating, draggable zodiac wheel and element overview
  pages/[lang]/learn.astro  history, calculation and quick facts
  pages/[lang]/chart.astro  birth chart form and result
  pages/[lang]/galaxy.astro star lines, archetypes, fixed stars, Maya day signs
  pages/404.astro, pages/sitemap.xml.js
  pages/cities/             birthplace search files, generated at build time
  styles/global.css
test/                      node:test checks for the calculations
```

## Development

Requires Node.js 22.22 or newer.

```bash
npm install
npm run dev       # http://localhost:4321/StarSigned/
npm test          # calculation tests
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
```

### Adding a language

1. Add the code to `LANGS` in `src/lib/content.js`.
2. Add a matching entry to `UI`, `TERMS`, `SIGN_TEXT`, `DAILY` and `INFO`, plus `SIGN_LORE` and `LEARN` in `src/lib/lore.js` and every export in `src/lib/cosmos.js`.

Pages for the new language are generated automatically.

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: tests, build, then publish `dist/` to the `gh-pages` branch. Pull requests run the same tests and build without publishing.
In the repository settings, **Pages → Build and deployment → Source** must be set to *Deploy from a branch*, branch `gh-pages`, folder `/ (root)`.

## Accuracy notes

- Sign dates use the common tropical ranges; the exact Sun ingress shifts by a day in some years, which is why the site flags cusp birthdays.
- Birth charts use [Astronomy Engine](https://github.com/cosinekitty/astronomy) (about one arcminute). Houses are whole sign houses. The tests check that the ascendant really lies on the eastern horizon.
- Without a birth time and place, a chart is calculated for noon. Bodies that changed sign that day show both signs, and Moon aspects are left out.
- Time zones come from the browser's IANA database. For births before 1970 some regions share simplified rules, so the UTC offset used is always shown.
- The sky today uses a shorter formula (Moon within about half a degree).
- Star lines, soul archetypes and numerology are spiritual traditions, not science. The rule behind each result is explained on the galaxy page.
- The sidereal sign uses a fixed 24-day shift (Lahiri ayanamsa), so it can differ near a boundary.
- Daily readings are generated from text fragments with a date-seeded random generator. They are for entertainment, not prediction.

## Data sources

- Places: [GeoNames](https://www.geonames.org) (CC BY 4.0) via `all-the-cities`
- Stars: [HYG database](https://github.com/astronexus/HYG-Database) v4.1 (CC BY-SA 4.0). `src/lib/stars.json` is derived from it and shares that license.
- Constellation lines: [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn (BSD)

## License

[MIT](LICENSE)
