// Copy for navigation, home, today, match and explore. Long-form texts live in atlas.js, cosmos.js and lore.js.

export const NAV = {
  en: { home: 'Home', today: 'Today', chart: 'My chart', match: 'Match', explore: 'Explore', main: 'Main menu', crumbs: 'You are here', language: 'Language', skip: 'Skip to content', noscript: 'Your browser has JavaScript turned off. The texts work without it, but calculations need it.' },
  de: { home: 'Start', today: 'Heute', chart: 'Horoskop', match: 'Partner', explore: 'Entdecken', main: 'Hauptmenü', crumbs: 'Du bist hier', language: 'Sprache', skip: 'Zum Inhalt', noscript: 'In deinem Browser ist JavaScript ausgeschaltet. Die Texte funktionieren auch so, zum Rechnen wird es gebraucht.' },
};

export const SCENE = {
  en: { open: 'Full screen', close: 'Close', zoomIn: 'Zoom in', zoomOut: 'Zoom out', touchHint: 'One finger turns, two fingers zoom', mouseHint: 'Drag to turn, scroll to zoom' },
  de: { open: 'Vollbild', close: 'Schließen', zoomIn: 'Vergrößern', zoomOut: 'Verkleinern', touchHint: 'Ein Finger dreht, zwei Finger zoomen', mouseHint: 'Ziehen dreht, Scrollen zoomt' },
};

export const HOME = {
  en: {
    sub: 'Enter your birth date and see your sign, your planets and what today holds.', cta: 'Show my chart',
    hello: (n) => (n ? `Welcome back, ${n}.` : 'Welcome back.'), resume: 'Open my chart', resumeToday: 'My day', other: 'Use another birth date',
    doorsTitle: 'What would you like to know?',
    doors: { today: ['Today', 'What is the sky doing, and what does it mean for my sign?'], chart: ['My chart', 'Who am I? Planets, ascendant, numbers and star line.'], match: ['Match', 'How do two people fit together?'], explore: ['Explore', 'Signs, planets, stars, numbers and traditions.'] },
    videoTitle: 'StarSigned in one minute', videoSub: 'A short 3D tour: what you can do here and how to read your chart.', play: 'Play video', chapters: 'Chapters', videoNote: 'Music only, no voice. All text is on screen and in the chapters.',
    solarTitle: 'The solar system right now', solarSub: 'Every planet at its real position. Pick one below to learn what it stands for, or move the slider to travel in time.',
    signsTitle: 'Find your sign',
  },
  de: {
    sub: 'Gib dein Geburtsdatum ein und sieh dein Zeichen, deine Planeten und was der Tag bringt.', cta: 'Horoskop zeigen',
    hello: (n) => (n ? `Schön, dass du da bist, ${n}.` : 'Schön, dass du wieder da bist.'), resume: 'Mein Horoskop öffnen', resumeToday: 'Mein Tag', other: 'Anderes Geburtsdatum',
    doorsTitle: 'Was möchtest du wissen?',
    doors: { today: ['Heute', 'Was macht der Himmel, und was heißt das für mein Zeichen?'], chart: ['Mein Horoskop', 'Wer bin ich? Planeten, Aszendent, Zahlen und Sternenlinie.'], match: ['Partner', 'Wie passen zwei Menschen zusammen?'], explore: ['Entdecken', 'Zeichen, Planeten, Sterne, Zahlen und Traditionen.'] },
    videoTitle: 'StarSigned in einer Minute', videoSub: 'Eine kurze 3D-Tour: was du hier machen kannst und wie du dein Horoskop liest.', play: 'Video abspielen', chapters: 'Kapitel', videoNote: 'Nur Musik, keine Stimme. Alle Texte stehen im Bild und in den Kapiteln.',
    solarTitle: 'Das Sonnensystem jetzt', solarSub: 'Jeder Planet an seiner echten Position. Wähle unten einen aus, um zu lesen, wofür er steht, oder reise mit dem Regler durch die Zeit.',
    signsTitle: 'Finde dein Zeichen',
  },
};

export const TODAY = {
  en: {
    title: 'Today', sub: 'Your daily horoscope, the Moon, the planets and what is coming up in the sky.', choose: 'Choose your sign', profile: 'More about this sign', personal: 'Today in your own chart',
    moon: 'The Moon', planets: 'Where the planets are', planetsSub: 'Seen from Earth, right now.', retro: 'retrograde', direct: 'direct', retroNow: 'Retrograde right now', noRetro: 'No planet is retrograde right now.',
    calendar: 'Coming up in the sky', calendarSub: 'All dates in your time zone.', all: 'All', moons: 'Moon', turns: 'Planets', shows: 'Sky shows', more: 'Show more',
    ev: { new: (s) => ['New moon', `in ${s}. A good time to begin.`], full: (s) => ['Full moon', `in ${s}. Things come to light.`], solar: (k) => [`Solar eclipse (${k})`, 'The Moon passes in front of the Sun.'], lunar: (k) => [`Lunar eclipse (${k})`, 'The Moon passes through Earth’s shadow.'],
      ingress: (s) => [`Sun enters ${s}`, 'A new sign season begins.'], retro: (p, s) => [`${p} turns retrograde`, `in ${s}.`], direct: (p, s) => [`${p} turns direct`, `in ${s}.`], meteor: (n) => [n, ''] },
    kinds: { total: 'total', partial: 'partial', annular: 'annular', hybrid: 'hybrid' }, zhr: (n) => `up to ${n} per hour under a perfect sky`,
  },
  de: {
    title: 'Heute', sub: 'Dein Tageshoroskop, der Mond, die Planeten und was als Nächstes am Himmel passiert.', choose: 'Wähle dein Zeichen', profile: 'Mehr zu diesem Zeichen', personal: 'Heute in deinem eigenen Horoskop',
    moon: 'Der Mond', planets: 'Wo die Planeten stehen', planetsSub: 'Von der Erde aus gesehen, genau jetzt.', retro: 'rückläufig', direct: 'direktläufig', retroNow: 'Gerade rückläufig', noRetro: 'Gerade ist kein Planet rückläufig.',
    calendar: 'Bald am Himmel', calendarSub: 'Alle Termine in deiner Zeitzone.', all: 'Alle', moons: 'Mond', turns: 'Planeten', shows: 'Himmelsschauspiele', more: 'Mehr anzeigen',
    ev: { new: (s) => ['Neumond', `im Zeichen ${s}. Eine gute Zeit für Anfänge.`], full: (s) => ['Vollmond', `im Zeichen ${s}. Dinge kommen ans Licht.`], solar: (k) => [`Sonnenfinsternis (${k})`, 'Der Mond zieht vor der Sonne vorbei.'], lunar: (k) => [`Mondfinsternis (${k})`, 'Der Mond wandert durch den Schatten der Erde.'],
      ingress: (s) => [`Die Sonne wechselt ins Zeichen ${s}`, 'Eine neue Zeichenzeit beginnt.'], retro: (p, s) => [`${p} wird rückläufig`, `im Zeichen ${s}.`], direct: (p, s) => [`${p} wird direktläufig`, `im Zeichen ${s}.`], meteor: (n) => [n, ''] },
    kinds: { total: 'total', partial: 'partiell', annular: 'ringförmig', hybrid: 'hybrid' }, zhr: (n) => `bis zu ${n} pro Stunde bei perfektem Himmel`,
  },
};

export const ME = {
  en: {
    cancel: 'Cancel', guest: 'You are looking at another birth date. Your own chart is still saved.', mine: 'Back to my chart', adopt: 'Save as my chart',
    edit: 'Edit details', forget: 'Delete my data', forgotten: 'Your data has been deleted from this device.', remember: 'Remember me on this device', rememberHint: 'Then “Today” and “Match” know you next time. Stored only in this browser.',
    tabs: { overview: 'Overview', planets: 'Planets', today: 'Today', numbers: 'Numbers', galaxy: 'Galaxy', world: 'World map', more: 'Traditions' }, tabsLabel: 'Parts of your chart',
    next: 'Next', return: 'Your next solar return', returnText: 'The moment the Sun is exactly where it was at your birth: your astrological birthday.',
    needForWorld: 'Your world map needs the time and place of birth.', worldTitle: 'Your planets around the world', worldNear: (p) => `Lines near ${p}`, worldNone: 'No planet line passes within 700 km. That is common.', km: 'km', worldKey: 'Solid: highest point (MC) and rising (ASC). Dotted: lowest point (IC). Dashed: setting (DSC).', planetsShown: 'Choose planets', checkPlace: 'Check any place',
    cn: 'Chinese zodiac', cnYear: (y) => `Year ${y} of the Chinese calendar count, starting at Chinese New Year`, best: 'Gets along with', clash: 'Friction with', nak: 'Lunar mansion (Nakshatra)', nakText: 'India divides the Moon’s path into 27 mansions. Yours is where the Moon stood at birth.', nakMaybe: 'The Moon changed mansions that day. With time and place of birth we know which one.', moonType: 'Your Moon type', symbol: 'Symbol',
    toHouses: 'What do the houses mean?', toPlanets: 'What do the planets mean?', toNumbers: 'How the numbers work', toTraditions: 'More about these traditions', addDetails: 'Add details', toMatch: 'Compare with someone', pairTime: 'With birth time and place for both people, the Moon counts too.',
  },
  de: {
    cancel: 'Abbrechen', guest: 'Du siehst gerade ein anderes Geburtsdatum. Dein eigenes Horoskop bleibt gespeichert.', mine: 'Zurück zu meinem Horoskop', adopt: 'Als mein Horoskop speichern',
    edit: 'Angaben ändern', forget: 'Meine Daten löschen', forgotten: 'Deine Daten wurden von diesem Gerät gelöscht.', remember: 'Auf diesem Gerät merken', rememberHint: 'Dann kennen dich „Heute“ und „Partner“ beim nächsten Mal. Gespeichert nur in diesem Browser.',
    tabs: { overview: 'Überblick', planets: 'Planeten', today: 'Heute', numbers: 'Zahlen', galaxy: 'Galaxie', world: 'Weltkarte', more: 'Traditionen' }, tabsLabel: 'Bereiche deines Horoskops',
    next: 'Weiter', return: 'Deine nächste Sonnenrückkehr', returnText: 'Der Moment, in dem die Sonne genau dort steht wie bei deiner Geburt: dein astrologischer Geburtstag.',
    needForWorld: 'Für deine Weltkarte brauchst du Geburtszeit und Geburtsort.', worldTitle: 'Deine Planeten rund um die Welt', worldNear: (p) => `Linien in der Nähe von ${p}`, worldNone: 'Keine Planetenlinie liegt näher als 700 km. Das ist häufig so.', km: 'km', worldKey: 'Durchgezogen: höchster Stand (MC) und Aufgang (ASC). Gepunktet: tiefster Stand (IC). Gestrichelt: Untergang (DSC).', planetsShown: 'Planeten wählen', checkPlace: 'Anderen Ort prüfen',
    cn: 'Chinesisches Sternzeichen', cnYear: (y) => `Chinesisches Jahr ${y}, ab dem chinesischen Neujahr gezählt`, best: 'Versteht sich mit', clash: 'Reibung mit', nak: 'Mondhaus (Nakshatra)', nakText: 'Indien teilt die Mondbahn in 27 Häuser. Deins ist das, in dem der Mond bei deiner Geburt stand.', nakMaybe: 'Der Mond hat an dem Tag das Mondhaus gewechselt. Mit Geburtszeit und Geburtsort wissen wir, welches es ist.', moonType: 'Dein Mondtyp', symbol: 'Symbol',
    toHouses: 'Was bedeuten die Häuser?', toPlanets: 'Was bedeuten die Planeten?', toNumbers: 'So funktionieren die Zahlen', toTraditions: 'Mehr zu diesen Traditionen', addDetails: 'Angaben ergänzen', toMatch: 'Mit jemandem vergleichen', pairTime: 'Mit Geburtszeit und Geburtsort bei beiden zählt auch der Mond.',
  },
};

export const PAIR = {
  en: {
    title: 'Do you match?', sub: 'Two birth dates are enough. For partners, friends, family or colleagues.', you: 'You', other: 'The other person', name: 'First name', submit: 'Compare', again: 'Compare someone else',
    areas: { heart: ['Heart', 'Feeling and closeness'], talk: ['Talk', 'Thinking and understanding'], spark: ['Spark', 'Attraction and friction'] }, overall: 'Overall', best: { heart: 'Your greatest strength is how you feel about each other.', talk: 'Your greatest strength is conversation.', spark: 'Your greatest strength is attraction.' }, care: { heart: 'Closeness needs a little more attention.', talk: 'Asking twice pays off when you talk.', spark: 'The spark needs some care.' }, contacts: 'What connects you', of: (a, b) => `${a} and ${b}`,
    none: 'No close contacts between your personal planets. You meet on neutral ground.', numbers: 'Life path numbers', animals: 'Chinese zodiac', animalBest: 'Traditionally a very good pair.', animalClash: 'Traditionally opposites. That takes patience.', animalSame: 'The same animal. You know each other’s tricks.', animalOk: 'No special bond and no special friction.',
    how: 'How the score is made', howText: 'We compare the Sun, Mercury, Venus and Mars of both people. If a birth time and place is known, the Moon counts too. Flowing angles (conjunction, sextile, trine) add points, tense ones take some away. For the spark, tension counts as a plus. The elements of both Sun signs set the starting value. This rule is our own and meant as a conversation starter, not a verdict on a relationship.',
    privacy: 'Both dates stay in your browser.', first: 'Person 1', second: 'Person 2', self: 'Filled in from your chart.', details: 'Add time and place (optional)',
  },
  de: {
    title: 'Passt ihr zusammen?', sub: 'Zwei Geburtsdaten genügen. Für Partner, Freunde, Familie oder Kollegen.', you: 'Du', other: 'Die andere Person', name: 'Vorname', submit: 'Vergleichen', again: 'Jemand anderen vergleichen',
    areas: { heart: ['Herz', 'Gefühl und Nähe'], talk: ['Gespräch', 'Denken und Verstehen'], spark: ['Funke', 'Anziehung und Reibung'] }, overall: 'Gesamt', best: { heart: 'Eure größte Stärke ist das Gefühl füreinander.', talk: 'Eure größte Stärke ist das Gespräch.', spark: 'Eure größte Stärke ist die Anziehung.' }, care: { heart: 'Nähe braucht bei euch etwas mehr Aufmerksamkeit.', talk: 'Im Gespräch lohnt es sich, noch einmal nachzufragen.', spark: 'Der Funke braucht bei euch etwas Pflege.' }, contacts: 'Was euch verbindet', of: (a, b) => `${a} und ${b}`,
    none: 'Keine engen Verbindungen zwischen euren persönlichen Planeten. Ihr trefft euch auf neutralem Boden.', numbers: 'Lebenszahlen', animals: 'Chinesische Sternzeichen', animalBest: 'Gilt traditionell als sehr gutes Paar.', animalClash: 'Gelten traditionell als Gegensätze. Das braucht Geduld.', animalSame: 'Dasselbe Tier. Ihr kennt die Tricks des anderen.', animalOk: 'Keine besondere Verbindung und keine besondere Reibung.',
    how: 'So entsteht das Ergebnis', howText: 'Wir vergleichen Sonne, Merkur, Venus und Mars von euch beiden. Sind Geburtszeit und Geburtsort bekannt, zählt auch der Mond. Fließende Winkel (Konjunktion, Sextil, Trigon) geben Punkte, spannungsvolle ziehen etwas ab. Beim Funken zählt Spannung als Plus. Die Elemente eurer Sonnenzeichen bestimmen den Startwert. Diese Regel stammt von uns und ist als Gesprächsanlass gedacht, nicht als Urteil über eine Beziehung.',
    privacy: 'Beide Daten bleiben in deinem Browser.', first: 'Person 1', second: 'Person 2', self: 'Aus deinem Horoskop übernommen.', details: 'Zeit und Ort ergänzen (optional)',
  },
};

export const EXPLORE = {
  en: {
    title: 'Explore', sub: 'Everything behind your chart, sorted by topic. Start anywhere.', open: 'Open', signs: 'The twelve signs',
    cards: {
      wheel: ['The zodiac wheel', 'Spin all twelve signs, filter by element, open the one you want.'], planets: ['Planets', 'A 3D solar system, and what each planet stands for in your chart.'], houses: ['Houses and aspects', 'Twelve areas of life, and the angles that connect your planets.'],
      galaxy: ['Stars and galaxy', 'Sirius, star lines, soul archetypes and the centre of the Milky Way.'], numbers: ['Numerology', 'What the numbers 1 to 33 stand for and how yours are calculated.'], traditions: ['World traditions', 'Chinese zodiac, lunar mansions, Maya day signs and Moon types.'], learn: ['History and method', 'From Babylon to today, and how this site calculates.'],
    },
    back: 'All topics', nextTopic: 'Next topic',
    planetsTitle: 'The planets', planetsSub: 'In astrology, Sun and Moon count as planets too. Pick one below the model or in the list.', rules: 'Rules', period: 'Path', retro: 'Retrograde', myth: 'Myth', fact: 'Astronomy', pickPlanet: 'Choose a planet', retroTitle: 'What does retrograde mean?', retroText: 'Seen from Earth, a planet sometimes seems to move backwards. It does not really: Earth overtakes it, or is overtaken, like two cars on a motorway. Tradition reads these weeks as a time to review and repair.',
    housesTitle: 'Houses and aspects', housesSub: 'Signs say how, planets say what, houses say where in life.', houseIntro: 'The twelve houses', houseNote: 'The sign of your ascendant is your first house, the next sign is the second, and so on. That is why the exact time and place of birth matter.', aspectIntro: 'The five aspects', aspectNote: 'An aspect is the angle between two planets, seen from Earth.', degrees: 'degrees',
    numbersTitle: 'Numerology', numbersSub: 'Letters and dates become single digits, each with a character of its own.', tryIt: 'Try a name', result: 'Expression number', meaning: 'What the numbers stand for', howNum: 'How it works', letters: 'A is 1, B is 2, up to I which is 9. Then it starts again: J is 1. Add all letters, then add the digits of the sum until one digit is left. 11, 22 and 33 stay as they are.', numOrigin: 'The system is called Pythagorean, but in this form it is only about a hundred years old.',
    traditionsTitle: 'World traditions', traditionsSub: 'Many cultures read the sky. Here are four other ways to look at your birthday.', cnTitle: 'Chinese zodiac', cnSub: 'Twelve animals and five elements make a cycle of 60 years. The year begins at Chinese New Year, between 21 January and 20 February.', nakTitle: 'The 27 lunar mansions', nakSub: 'The Nakshatras are part of Indian astrology. The Moon spends about one day in each.', moonTitle: 'The eight Moon types', moonSub: 'Which phase was the Moon in when you were born? The astrologer Dane Rudhyar described eight types.', recent: 'Recent years', yourOwn: 'See your own in your chart', showAll: 'Show all',
    more: 'More stories from history',
  },
  de: {
    title: 'Entdecken', sub: 'Alles, was hinter deinem Horoskop steckt, nach Themen sortiert. Fang an, wo du magst.', open: 'Öffnen', signs: 'Die zwölf Zeichen',
    cards: {
      wheel: ['Das Tierkreis-Rad', 'Dreh alle zwölf Zeichen, filtere nach Element und öffne deins.'], planets: ['Planeten', 'Ein 3D-Sonnensystem und wofür jeder Planet in deinem Horoskop steht.'], houses: ['Häuser und Aspekte', 'Zwölf Lebensbereiche und die Winkel, die deine Planeten verbinden.'],
      galaxy: ['Sterne und Galaxie', 'Sirius, Sternenlinien, Seelenarchetypen und das Zentrum der Milchstraße.'], numbers: ['Numerologie', 'Wofür die Zahlen 1 bis 33 stehen und wie deine berechnet werden.'], traditions: ['Traditionen der Welt', 'Chinesische Sternzeichen, Mondhäuser, Maya-Tageszeichen und Mondtypen.'], learn: ['Geschichte und Methode', 'Von Babylon bis heute, und wie diese Seite rechnet.'],
    },
    back: 'Alle Themen', nextTopic: 'Nächstes Thema',
    planetsTitle: 'Die Planeten', planetsSub: 'In der Astrologie zählen auch Sonne und Mond als Planeten. Wähle einen unter dem Modell oder in der Liste.', rules: 'Herrscht über', period: 'Umlauf', retro: 'Rückläufig', myth: 'Mythos', fact: 'Astronomie', pickPlanet: 'Planet wählen', retroTitle: 'Was heißt rückläufig?', retroText: 'Von der Erde aus scheint ein Planet manchmal rückwärts zu laufen. Das tut er nicht wirklich: Die Erde überholt ihn oder wird überholt, wie zwei Autos auf der Autobahn. Die Tradition deutet diese Wochen als Zeit zum Überprüfen und Reparieren.',
    housesTitle: 'Häuser und Aspekte', housesSub: 'Zeichen sagen wie, Planeten sagen was, Häuser sagen wo im Leben.', houseIntro: 'Die zwölf Häuser', houseNote: 'Das Zeichen deines Aszendenten ist dein erstes Haus, das nächste Zeichen das zweite und so weiter. Darum sind genaue Geburtszeit und Geburtsort so wichtig.', aspectIntro: 'Die fünf Aspekte', aspectNote: 'Ein Aspekt ist der Winkel zwischen zwei Planeten, von der Erde aus gesehen.', degrees: 'Grad',
    numbersTitle: 'Numerologie', numbersSub: 'Aus Buchstaben und Daten werden einzelne Ziffern, jede mit eigenem Charakter.', tryIt: 'Probier einen Namen', result: 'Ausdruckszahl', meaning: 'Wofür die Zahlen stehen', howNum: 'So funktioniert es', letters: 'A ist 1, B ist 2, bis I mit der 9. Dann geht es von vorn los: J ist 1. Alle Buchstaben addieren, dann die Ziffern der Summe addieren, bis eine Ziffer übrig bleibt. 11, 22 und 33 bleiben stehen. Umlaute werden zu ae, oe und ue.', numOrigin: 'Das System heißt pythagoreisch, ist in dieser Form aber nur rund hundert Jahre alt.',
    traditionsTitle: 'Traditionen der Welt', traditionsSub: 'Viele Kulturen lesen den Himmel. Hier sind vier andere Blicke auf deinen Geburtstag.', cnTitle: 'Chinesische Sternzeichen', cnSub: 'Zwölf Tiere und fünf Elemente ergeben einen Kreis von 60 Jahren. Das Jahr beginnt mit dem chinesischen Neujahr, zwischen dem 21. Januar und dem 20. Februar.', nakTitle: 'Die 27 Mondhäuser', nakSub: 'Die Nakshatras gehören zur indischen Astrologie. Der Mond bleibt etwa einen Tag in jedem.', moonTitle: 'Die acht Mondtypen', moonSub: 'In welcher Phase war der Mond, als du geboren wurdest? Der Astrologe Dane Rudhyar beschrieb acht Typen.', recent: 'Letzte Jahre', yourOwn: 'Deine eigenen ansehen', showAll: 'Alle anzeigen',
    more: 'Noch mehr Geschichten',
  },
};
