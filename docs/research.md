# Research notes

Sources behind `src/lib/atlas.js`, a survey of other astrology sites, and ideas for what comes next.
Checked on 28 December 2026.

**How this was checked.** Pages could not be opened directly from the build environment, so claims were checked against search results and the excerpts they return, not against full texts. Retrograde periods and time per sign were calculated with Astronomy Engine, the library the site already uses. Meanings of planets, houses, aspects, numbers and lines are tradition; the sources show that the tradition exists, not that it is true.

## Sources by section

### PLANET_INFO

**Cycles and retrogrades.** Calculated from geocentric longitudes for 1950 to 2049 (one step per day).

| Planet | Retrograde lasts | Starts every | Typical time in a sign |
|---|---|---|---|
| Mercury | 19 to 25 days | 116 days on average | 19 days (median) |
| Venus | 40 to 44 days | 584 days | 25 days (median) |
| Mars | 60 to 81 days | 780 days | 45 days (median) |
| Jupiter | 117 to 124 days | 399 days | about 1 year |
| Saturn | 133 to 142 days | 378 days | 2.1 to 3 years, first entry to last exit |
| Uranus | 149 to 155 days | 370 days | 7 to 9 years, first entry to last exit |
| Neptune | 157 to 161 days | 368 days | 14 to 15 years, first entry to last exit |
| Pluto | 156 to 165 days | 367 days | 12 to 33 years, first entry to last exit (1822 to 2068) |

Orbital periods: [Astronomy: How long is a year on other planets?](https://www.astronomy.com/science/how-long-is-a-year-on-other-planets/), [Universe Today on Pluto](https://www.universetoday.com/articles/how-long-is-a-year-on-pluto).

**Astronomy facts**

- Sun, 99.8 percent of the mass: [NASA trading cards](https://science.nasa.gov/wp-content/uploads/2023/09/Solar_System_Trading_Cards_Complete_Set.pdf)
- Moon, 3.8 cm a year: [NASA on laser ranging](https://www.nasa.gov/missions/lro/laser-beams-reflected-between-earth-and-moon-boost-science/)
- Mercury, 430 °C and −180 °C: [NASA Mercury facts](https://science.nasa.gov/mercury/facts/)
- Venus, 243 and 225 days: [NASA Venus facts](https://science.nasa.gov/venus/venus-facts/)
- Mars, Olympus Mons: [Discover](https://www.discovermagazine.com/olympus-mons-mars-mega-volcano-41949), [PBS](https://www.pbs.org/lifebeyondearth/alone/mars_monspop.html)
- Jupiter, 9.9 hours: [NASA Jupiter facts](https://science.nasa.gov/jupiter/jupiter-facts/)
- Saturn, 0.687 g/cm³: [NASA planet compare](https://solarsystem.nasa.gov/planet-compare/)
- Uranus, 97.77 degrees and 21-year winters: [NASA Uranus facts](https://science.nasa.gov/uranus/facts/)
- Neptune, first orbit since discovery in July 2011: [NASA](https://science.nasa.gov/missions/hubble/neptune-completes-its-first-circuit-around-the-sun-since-its-discovery)
- Pluto, Venetia Burney: [NASA](https://science.nasa.gov/people/venetia-burney-phair/)

**Myths**

- [Selene](https://www.worldhistory.org/Selene) and Helios: World History Encyclopedia, [Theoi](https://theoi.com/Titan/Selene.html)
- [Mercury](https://mythopedia.com/topics/mercury/), [Mars](https://en.wikipedia.org/wiki/Mars_(mythology)), [Aphrodite](https://theoi.com/Olympios/Aphrodite.html)
- [Saturn](https://en.wikipedia.org/wiki/Saturn_(mythology)), [Saturnalia](https://www.worldhistory.org/Saturnalia/), [Ouranos](https://www.theoi.com/Protogenos/Ouranos.html)
- [Neptune](https://en.wikipedia.org/wiki/Neptune_(mythology)): springs before the sea, festival on 23 July
- [Pluto](https://www.wikipedia.org/wiki/Plouton): the name linked with wealth

### HOUSE_INFO and ASPECT_INFO

- Houses: [dictionary.com](https://www.dictionary.com/e/what-do-the-houses-mean-in-astrology/), [Cafe Astrology](https://cafeastrology.com/articles/housesofthehoroscope.html), [Wikipedia](https://en.wikipedia.org/wiki/House_(astrology)). The excerpts did not show houses 8, 9, 10 and 12; those follow the common modern reading.
- The house questions are our own wording.
- Aspects: Ptolemy, [Tetrabiblos, book 1](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/1B*.html), gives the angles and calls trine and sextile harmonious, square and opposition not.

### ZODIAC_CN and ELEMENT_CN

- Six harmonies, triangles and clashes: [The China Journey](https://www.thechinajourney.com/chinese-zodiac-compatibility-guide/), [chinesenewyear.net](https://chinesenewyear.net/zodiac/compatibility), [Wikipedia](https://en.wikipedia.com/wiki/Sheng_xiao). A script checks the index pattern.
- Character: [California Lutheran University](https://callutheran.edu/global-engagement/events/zodiac-sign.html), [Almanac](https://almanac.com/which-chinese-zodiac-sign-are-you). Trait lists differ between authors.
- Elements and last digit of the year: [PureWow](https://www.purewow.com/wellness/chinese-zodiac-elements), [chinesenewyear.net](https://chinesenewyear.net/zodiac/five-elements).
- The Chinese year starts at Lunar New Year (late January to February), so January and February births need the exact date.

### BIRTH_MOON

- Framework: Dane Rudhyar, *The Lunation Cycle* ([book page](https://books.apple.com/au/book/the-lunation-cycle/id933858178)).
- Descriptions: [Cafe Astrology](https://cafeastrology.com/natal/lunarphases.html), [Astrostyle](https://astrostyle.com/astrology/natal-moon-phase/), [Augurine](https://www.augurine.com/learn/eight-moon-phases), [Kerykeion](https://kerykeion.net/content/learn-astrology/predictive-progressed-lunation-introduction).
- Rudhyar uses eight segments of 45 degrees that start at each phase: New Moon is 0 to 45 degrees, Balsamic 315 to 360. Phase names for the sky are often centred on the phase instead. The birth moon needs its own index: `Math.floor(angle / 45)`.

### NAKSHATRA

- Symbols: [Wikipedia](https://en.wikipedia.org/wiki/List_of_Nakshatras), [Satyori](https://satyori.com/writing/27-nakshatras/), [Hindutone](https://hindutone.com/astrology/27-nakshatras-list-names-deities-lords-meaning/), [Drik Panchang](https://www.drikpanchang.com/tutorials/nakshatra/shravana-nakshatra.html).
- Many mansions have two or three traditional symbols. We name one, for example the ear for Shravana (others: three footprints) and the archway for Vishakha (others: potter's wheel).
- The one-line meanings are short paraphrases drawn from symbol and deity. They were not checked one by one.

### METEORS and METEOR_TEXT

- Dates and rates: [IMO calendar 2026](https://www.imo.net/files/meteor-shower/cal2026.pdf), [IMO calendar 2027](https://www.imo.net/files/meteor-shower/cal2027.pdf), [IMO online calendar](https://www.imo.net/resources/calendar/), [American Meteor Society](https://www.amsmeteors.org/meteor-showers/meteor-shower-calendar/).
- Where they disagree: Quadrantids are 80 at IMO's online calendar and 120 at AMS (we use 80). Geminids end on 20 December at IMO and 17 December at AMS (we use 20). The Draconid maximum in 2026 was given as 9 October UT, seen on the evening of the 8th (we use 8).
- The alpha Capricornids and Southern delta Aquariids share the peak date 31 July.
- History and radiants: [NASA Quadrantids](https://science.nasa.gov/solar-system/meteors-meteorites/quadrantids/), [NASA Lyrids](https://solarsystem.nasa.gov/asteroids-comets-and-meteors/meteors-and-meteorites/lyrids/in-depth/), [NASA Geminids](https://science.nasa.gov/solar-system/meteors-meteorites/geminids/), [Planetary Society on the Leonids](https://www.planetary.org/articles/your-guide-meteor-shower), [EarthSky](https://earthsky.org/astronomy-essentials/earthskys-meteor-shower-guide/) for the Draconids, [National Geographic](https://www.nationalgeographic.com/science/article/taurid-meteor-shower-fireballs-when-to-watch) for the Taurids.
- ZHR is the rate under a perfect dark sky with the radiant overhead. Real counts are lower, so the page should say so.

### LINE_INFO

- Jim Lewis and the 1970s: [Wikipedia](https://en.wikipedia.org/wiki/Jim_Lewis_(astrologer)), [Locational astrology](https://en.wikipedia.org/wiki/Locational_astrology). He made the method popular; earlier astrologers such as Donald Bradley had worked on similar ideas ([The Astrology Podcast](https://theastrologypodcast.com/?p=13163)).
- Meanings: [Almanac](https://www.almanac.com/astrocartography-explained-find-your-best-places-live), [mindbodygreen](https://www.mindbodygreen.com/articles/astrocartography), [Bustle](https://www.bustle.com/life/what-is-astrocartography).
- Width of a line: sources speak of 200 to 300 miles on either side, or "a few hundred". There is no fixed rule.

### MATCH

- Contacts between charts: [Cafe Astrology, synastry](https://www.cafeastrology.com/synastry.html), [Cafe Astrology, aspects between charts](https://cafeastrology.com/synastry/interchartaspects.html), [Nylon](https://www.nylon.com/life/astrology-compatibility-synastry-guide).
- The element texts are our own wording of the common tradition (fire with air, earth with water).
- Cafe Astrology publishes point tables for contacts, but they are one author's system. A score on our site should be labelled as ours.

### RETRO

- [Almanac](https://cdn.almanac.com/comment/reply/node/623461/comment_node_page), [mindbodygreen](https://mindbodygreen.com/articles/how-to-handle-retrogrades-a-planet-by-planet-guide), [Astrostyle](https://astrostyle.com/astrology/retrogrades/).

### HISTORY_MORE

- Oldest horoscopes, 410 BC: [Bryn Mawr Classical Review](https://bmcr.brynmawr.edu/2005/2005.06.29/), [Freie Universität Berlin](https://blogs.fu-berlin.de/zodiacblog/?p=342)
- Antikythera: [Scientific American](https://www.scientificamerican.com/article/decoding-an-ancient-computer/), [CBC](https://www.cbc.ca/news/technology/antikythera-mechanism-1.3628648), [Nature 2006](https://ui.adsabs.harvard.edu/abs/2006Natur.444..587F/abstract)
- Dendera: [Wikipedia](https://en.wikipedia.org/wiki/Dendera_zodiac), [Victorian Web](https://victorianweb.org/science/denderazodiac.html), [Caltech](https://calteches.library.caltech.edu/688/2/Egyptian.pdf). Linda Hall Library gives 1822 for the removal, most others 1821.
- Bologna: [University of Cambridge](https://www.sites.hps.cam.ac.uk/starry/astrology.html)
- Kepler: [St Andrews](https://mathshistory.st-andrews.ac.uk/DSB/Kepler.pdf), [Wallenstein horoscopes](https://eudml.org/doc/261911), [excerpts from Tertius Interveniens](https://faculty.umb.edu/gary_zabel/Courses/Phil%20281b/Philosophy%20of%20Magic/Arcana/Renaissance/15kep-en.html)
- Galileo: [Urania Trust](https://uraniatrust.org/celebrated-astrologers/galileo-as-astrologer), [Kollerstrom](https://meetings.iac.es/galileo/neo/cpth1si2kollerstromrev.html)
- Forer: [Colby College](https://web.colby.edu/cogblog/?p=3939), [Wikipedia](https://en.wikipedia.org/wiki/Barnum_effect). Sources give 4.26 or 4.30, so the text says about 4.3.
- Carlson: [abstract in Nature](https://ui.adsabs.harvard.edu/abs/1985Natur.318..419C/abstract), [preprint](https://escholarship.org/uc/item/0b40b045), [Wikipedia](https://en.wikipedia.org/wiki/Shawn_Carlson). Reanalysis by Ertel: [Journal of Scientific Exploration](https://journalofscientificexploration.org/index.php/jse/article/view/99/37).
- Joan Quigley: [Time](https://time.com/archive/6712247/nancy-reagans-astrologer/), [PBS](https://www.pbs.org/newshour/politics/reagan-familys-trusted-astrologer-dies-87)

A popular story we left out: that Colbert banned astrology from the French academy in 1666. [Universalis](https://www.universalis.fr/encyclopedie/astrologie/2-marginalisation-et-objectivation/) calls it a myth.

## What other sites and apps offer

Based on store listings, site pages and published critiques. Menus change, and we did not use the apps ourselves.

| Product | What it offers | How it is structured | Lesson for StarSigned |
|---|---|---|---|
| [Co-Star](https://apps.apple.com/us/app/id1264782561) | Daily reading, birth chart, comparison with friends, paid relationship reports | Critiques from [2022](https://ixd.prattsi.org/2022/02/design-critique-co-star-iphone-app/) and [2024](https://ixd.prattsi.org/2024/09/design-critique-co-star-ios-app/) describe two main places, Chart and Friends. They praise the simplicity and fault vague labels, links that do not look like links, and weak hierarchy. The chart is available as a table and as a circle. | Few, plain menu items. Offer the chart as a table as well as a wheel. |
| [CHANI](https://apps.apple.com/us/app/-/id1532791252) | Daily horoscope, Moon, birth chart, transits, meditations and journal prompts; the depth is paid | Tabs by viewpoint: Today, Me, Transits | "Today" and "Me" are the two questions people come with. |
| [TimePassages](https://apps.apple.com/us/app/timepassages-astrology/id488946918) | Chart with a text for each placement, daily horoscope, two-chart comparison, compatibility meter, glossary | A personal dashboard as the hub | Make every placement in the chart open its explanation. |
| [astro.com](https://www.astro.com/horoscopes) | The widest free range: charts, forecasts, partner and travel maps, ephemeris, chart database | A long menu: Free Horoscopes, Astro Shop, Astrology Knowledge, Ephemeris, My Astro. Free horoscopes are grouped by topic: personality, love, forecast, location | Group tools by the question they answer. A long flat menu suits experts only. |
| [Cafe Astrology](https://cafeastrology.com/siteindex.html) | Articles on every sign, planet, house and aspect, calendars, free reports | A site index with many sections and cross links | The reference depth brings people back. It needs an index and good links, not more menu items. |
| [Astro-Seek](https://horoscopes.astro-seek.com/) | Many free calculators: synastry, returns, transits, astrocartography | Tool lists | Reviews value the range. Beginners need guidance on which tool to choose. |

**Patterns**

1. The strongest structure follows three questions: *What is happening today? Who am I? How do we fit?* Reference material comes fourth.
2. The birth chart is the hub. Critics fault apps that hide it, for example [a critique of Astopia](https://ixd.prattsi.org/2025/09/design-critique-astopia/).
3. People enter their birth data once. Everything else (transits, birth moon, map lines, comparison) should reuse it.
4. Paid apps lock comparison and detail. Free, private and without an account is a real difference for StarSigned.
5. Hardly any competitor states openly what is tradition and what is astronomy. StarSigned already does.

**Suggested menu (five items)**

| Menu item | Contents |
|---|---|
| Today / Heute | Moon, planets in the sky, retrogrades, next meteor shower, daily horoscopes |
| My chart / Mein Horoskop | Birth chart, numbers, birth moon, Chinese sign, nakshatra, star line, world map |
| Match / Zu zweit | Two charts side by side |
| Sky / Himmel | 3D solar system, constellations, galaxy, zodiac wheel |
| Learn / Wissen | Signs, planets, houses, aspects, history, how it is calculated, video |

On phones these five fit into a bar at the bottom. The home page then needs only one main action, the birth date, and one card per area.

## What StarSigned could add next

Ranked by value for the effort. Effort is relative: S reuses existing data and code, M needs one new calculation or view, L needs a whole new content area.

| # | Idea | Effort | Value | Note |
|---|---|---|---|---|
| 1 | Planet, house and aspect texts inside the chart result | S | High | Copy exists in `atlas.js`. Tap a placement, read what it means. |
| 2 | "Your birth moon", Chinese sign and nakshatra in the chart result | S | High | Birth data is already there. Mind Lunar New Year and the 45-degree segments. |
| 3 | Retrograde status and next meteor shower under "Today" | S | High | Gives people a reason to come back. |
| 4 | Two-person comparison | M | High | The most common paid feature elsewhere. Show contacts and texts first; a score only if labelled as our own. |
| 5 | Astrocartography map | M | High | Rare in free, private tools. Needs a small world map and line calculation. |
| 6 | Calendar of new and full moons, sign changes and retrogrades, with .ics export | M | High | Works without an account or push messages. |
| 7 | Transit timeline for the next 30 days | M | Medium | Builds on the existing transit code. |
| 8 | Saturn return and solar return dates | S | Medium | Simple search over planet positions, very shareable. |
| 9 | Shareable picture of the big three | M | Medium | Drawn in the browser, so no data leaves the device. |
| 10 | Glossary with links from every page | S | Medium | Helps beginners and search engines. |
| 11 | Choice of house system (Placidus next to whole sign) | M | Medium | Explains why other sites show other houses. |
| 12 | Installable app with offline use | M | Medium | All calculations already run on the device. |
| 13 | Tarot, more divination systems | L | Low | Widens the topic without making the core better. |
