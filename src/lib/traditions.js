// Other ways to read a birth date: Chinese year, lunar mansion, moon type.
const norm = (x) => ((x % 360) + 360) % 360;

/** Chinese year animal (Rat = 0) and element (Wood = 0). The year starts at Chinese New Year, not on 1 January. */
export function chinese(iso) {
  const parts = new Intl.DateTimeFormat('en-u-ca-chinese', { year: 'numeric', timeZone: 'UTC' }).formatToParts(new Date(iso + 'T12:00:00Z'));
  const year = +parts.find((p) => p.type === 'relatedYear').value;
  return { year, animal: (year - 4) % 12, element: Math.floor(((year - 4) % 10) / 2), yang: year % 2 === 0 };
}

/** Lahiri ayanamsa: the gap between the tropical and sidereal zodiac, in degrees. */
export const ayanamsa = (date) => 23.857 + (1.3969 * (date - Date.UTC(2000, 0, 1, 12))) / (36525 * 86400000);
/** Nakshatra 0-26 (Ashwini = 0) from the tropical longitude of the Moon. */
export const nakshatra = (moonLon, date) => Math.floor(norm(moonLon - ayanamsa(date)) / (360 / 27));
/** Moon type 0-7 (new moon = 0): how far the Moon was ahead of the Sun, in steps of 45 degrees. */
export const moonType = (moonLon, sunLon) => Math.floor(norm(moonLon - sunLon) / 45);
