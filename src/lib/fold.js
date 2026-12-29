/** Lower-case, accent-free form of a name. With de = true, ä/ö/ü become ae/oe/ue. */
export const fold = (s, de = false) =>
  (de ? s.replace(/[äÄ]/g, 'ae').replace(/[öÖ]/g, 'oe').replace(/[üÜ]/g, 'ue') : s)
    .normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i').replace(/^[^\p{L}]+/u, '');

/** Search form of a place name: like fold, and "St.", "Sankt" and "Saint" count as the same word. */
export const placeKey = (s, de) => fold(s, de).replace(/^(?:st|sankt|sainte?)(?:[.\s-]+)/, 'st ');
const words = (s) => s.split(/[^\p{L}\d]+/u).filter(Boolean);
/** Places (rows with the name first) that fit what was typed. "Frankfurt Main" finds "Frankfurt am Main". */
export function findPlaces(rows, typed, max = 8) {
  const q = placeKey(typed), [first, ...rest] = words(q);
  const fits = (n) => { const w = words(n); return n.startsWith(q) || (w[0]?.startsWith(first) && rest.length && rest.every((r) => w.slice(1).some((x) => x.startsWith(r)))); };
  const hits = rows.filter((p) => fits(placeKey(p[0])) || fits(placeKey(p[0], true)));
  // Someone who types an accent means it: "Kö" is Köln before Kolkata.
  if (/[^\x00-\x7f]/.test(typed)) { const exact = (p) => p[0].toLowerCase().startsWith(typed.toLowerCase()); hits.sort((a, b) => exact(b) - exact(a)); }
  if (!hits.length && rest.length) return findPlaces(rows, typed.trim().replace(/[\s-]+\S*$/, ''), max); // "Berlin Mitte": offer Berlin
  return hits.slice(0, max);
}
