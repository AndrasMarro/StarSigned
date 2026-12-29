// On-screen text: [from, to, layout, lines]. Lines starting with "#" are headlines, "=" extra large, the rest body text.
// "_word_" is set in gold italics, "{fire}" etc. at the start colours a line.
export const COPY = {
  de: [
    [2.4, 7.3, 'center top', ['=Star_Signed_', 'Dein Himmel, einfach erklärt.']],
    [8.8, 14.9, '', ['#Gib dein', '#_Geburtsdatum_', '#ein.', 'Tag, Monat, Jahr. Fertig.']],
    [15.2, 18, '', ['#Dein', '#_Sternzeichen_', 'siehst du sofort.']],
    [18.7, 22.9, '', ['#Mein', '#_Horoskop_', 'Geburtszeit und Ort', 'machen es genau.']],
    [23.9, 27.1, '', ['#{fire}Sonne', 'Wer du bist.']],
    [27.4, 30.6, '', ['#{earth}Mond', 'Was du fühlst.']],
    [30.9, 34.2, '', ['#{water}Aszendent', 'Wie andere dich sehen.']],
    [35, 43.4, 'list', ['#Heute', 'Mondphase', 'Tageshoroskop', 'Himmelskalender']],
    [44.5, 51, '', ['#Partner', 'Zwei Geburtsdaten zeigen,', 'was euch verbindet.']],
    [52, 58.2, '', ['#Entdecken', 'Sternbilder in 3D: Sieh,', 'wie fern jeder Stern ist.']],
    [59, 61.9, '', ['#Tippe auf', '#_Vollbild_', 'So drehst du', 'das Sonnensystem.']],
    [62.9, 66.1, 'center cap', ['Ein Finger dreht, zwei Finger zoomen.']],
    [67.2, 70.2, 'center', ['#Alles wird in deinem', '#Browser _berechnet_.', 'Deine Daten bleiben bei dir.']],
    [70.7, 75, 'center top', ['=Star_Signed_', 'Kostenlos und ohne Anmeldung.']],
  ],
  en: [
    [2.4, 7.3, 'center top', ['=Star_Signed_', 'Your sky, made simple.']],
    [8.8, 14.9, '', ['#Enter your', '#_birth date_', 'Day, month, year. Done.']],
    [15.2, 18, '', ['#See your', '#_star sign_', 'right away.']],
    [18.7, 22.9, '', ['#My _chart_', 'Your birth time and place', 'make it exact.']],
    [23.9, 27.1, '', ['#{fire}Sun', 'Who you are.']],
    [27.4, 30.6, '', ['#{earth}Moon', 'What you feel.']],
    [30.9, 34.2, '', ['#{water}Ascendant', 'How others see you.']],
    [35, 43.4, 'list', ['#Today', 'Moon phase', 'Daily horoscope', 'Sky calendar']],
    [44.5, 51, '', ['#Match', 'Two birth dates show', 'what connects you.']],
    [52, 58.2, '', ['#Explore', 'Constellations in 3D: see', 'how far away each star is.']],
    [59, 61.9, '', ['#Tap', '#_Full screen_', 'Then turn the', 'solar system.']],
    [62.9, 66.1, 'center cap', ['One finger turns, two fingers zoom.']],
    [67.2, 70.2, 'center', ['#Everything is calculated', '#in your _browser_.', 'Your data stays with you.']],
    [70.7, 75, 'center top', ['=Star_Signed_', 'Free, no account needed.']],
  ],
};
export const LIGHT_YEARS = { de: 'Lichtjahre', en: 'light years' };
