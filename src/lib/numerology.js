// Pythagorean numerology.
import { fold } from './fold.js';
import { lifePath } from './zodiac.js';

const MASTER = [11, 22, 33];
export const reduce = (n) => { while (n > 9 && !MASTER.includes(n)) n = [...String(n)].reduce((a, c) => a + +c, 0); return n; };

/** Numbers from a birth date and (optionally) a full name. Name numbers are null without Latin letters. */
export function numerology(iso, name = '', year = new Date().getFullYear()) {
  const [, m, d] = iso.split('-').map(Number);
  const letters = fold(name, true).replace(/[^a-z]/g, '');
  const value = (c) => ((c.charCodeAt(0) - 97) % 9) + 1; // a=1 ... i=9, j=1 ...
  // Y counts as a vowel when no vowel stands next to it (Yvonne, Lynn), else as a consonant (Maya).
  const vowel = (c, i) => 'aeiou'.includes(c) || (c === 'y' && !/[aeiou]/.test((letters[i - 1] ?? '') + (letters[i + 1] ?? '')));
  const sum = (test) => { const n = [...letters].reduce((a, c, i) => a + (test(c, i) ? value(c) : 0), 0); return n ? reduce(n) : null; };
  const path = lifePath(iso);
  const expression = sum(() => true);
  const used = new Set([...letters].map(value));
  return {
    lifePath: path, birthday: reduce(d), personalYear: reduce(reduce(m) + reduce(d) + reduce(year)),
    expression, soulUrge: sum(vowel), personality: sum((c, i) => !vowel(c, i)),
    maturity: expression && reduce(path + expression),
    missing: letters ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !used.has(n)) : [],
  };
}
