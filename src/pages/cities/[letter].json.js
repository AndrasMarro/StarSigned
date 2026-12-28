// Birthplace search data, one file per first two letters, so the browser loads only what is typed.
// Places: GeoNames (CC BY 4.0) via all-the-cities. Time zones are looked up at build time.
import cities from 'all-the-cities';
import tzlookup from 'tz-lookup';
import { fold, placeKey } from '../../lib/fold.js';

// Names people type that differ from the ones GeoNames uses.
const ALIAS = {
  DE: { Munich: 'München', Köln: 'Cologne', Nürnberg: 'Nuremberg', Hannover: 'Hanover' },
  AT: { Vienna: 'Wien' },
  CH: { Genève: 'Genf,Geneva', Luzern: 'Lucerne', Neuchâtel: 'Neuenburg', Lausanne: 'Losanna', 'Biel/Bienne': 'Bienne' },
  IT: { Rome: 'Rom,Roma', Milan: 'Mailand,Milano', Naples: 'Neapel,Napoli', Turin: 'Torino', Venice: 'Venedig,Venezia', Florence: 'Florenz,Firenze', Genoa: 'Genua,Genova', Bolzano: 'Bozen' },
  CZ: { Prague: 'Prag,Praha' }, PL: { Warsaw: 'Warschau,Warszawa', Kraków: 'Krakau', Wrocław: 'Breslau', Gdańsk: 'Danzig' },
  RO: { Bucharest: 'Bukarest,București', 'Cluj-Napoca': 'Klausenburg,Kolozsvár', Timişoara: 'Temeswar,Temesvár', Sibiu: 'Hermannstadt', Braşov: 'Kronstadt' },
  RS: { Belgrade: 'Belgrad,Beograd' }, GR: { Athens: 'Athen,Athina' }, RU: { Moscow: 'Moskau,Moskva', 'Saint Petersburg': 'Sankt Petersburg' },
  DK: { Copenhagen: 'Kopenhagen,København' }, PT: { Lisbon: 'Lissabon,Lisboa' }, BE: { Brussels: 'Brüssel,Bruxelles', Antwerpen: 'Antwerp' },
  UA: { Kyiv: 'Kiew,Kiev' }, CN: { Beijing: 'Peking' }, JP: { Tokyo: 'Tokio' }, EG: { Cairo: 'Kairo' }, IR: { Tehran: 'Teheran' }, SI: { Ljubljana: 'Laibach' },
  LU: { Luxembourg: 'Luxemburg' }, NL: { 'The Hague': 'Den Haag' }, SY: { Damascus: 'Damaskus' }, SG: { Singapore: 'Singapur' }, MX: { 'Mexico City': 'Mexiko-Stadt,Ciudad de México' },
  CU: { Havana: 'Havanna,La Habana' }, FR: { Nice: 'Nizza', Strasbourg: 'Straßburg' }, SK: { Bratislava: 'Pressburg' },
};

const shards = {};
const add = (name, c) => {
  const keys = [fold(name), fold(name, true), placeKey(name)].map((k) => /^[a-z]{2}/.exec(k)?.[0] ?? '_');
  for (const key of new Set(keys)) (shards[key] ??= []).push([name, c]);
};
for (const c of cities) {
  add(c.name, c);
  // Aliases belong to the largest place of that name in the country.
  const alias = c.population > 40000 && ALIAS[c.country]?.[c.name];
  if (alias) alias.split(',').forEach((a) => add(a, c));
}

export const getStaticPaths = () => Object.keys(shards).map((letter) => ({ params: { letter } }));

export function GET({ params }) {
  const tz = [];
  const zone = (id) => (tz.includes(id) ? tz.indexOf(id) : tz.push(id) - 1);
  const places = shards[params.letter]
    .sort((a, b) => b[1].population - a[1].population)
    .map(([name, c]) => {
      const [lon, lat] = c.loc.coordinates;
      const country = ['US', 'CA', 'AU'].includes(c.country) && /^[A-Z]{2,3}$/.test(c.adminCode) ? `${c.country}-${c.adminCode}` : c.country;
      return [name, country, +lat.toFixed(2), +lon.toFixed(2), zone(tzlookup(lat, lon))];
    });
  return new Response(JSON.stringify({ tz, places }));
}
