// Birth detail fields (browser): date, time and birthplace search. `root` is any element that holds one set of fields.
import { birthInfo, today } from './zodiac.js';
import { CHART } from './cosmos.js';
import { findPlaces, placeKey } from './fold.js';

const pad = (n, l = 2) => String(n).padStart(l, '0');
const field = (root, name) => root.querySelector(`[name="${name}"]`);

/** ISO date from the day/month/year fields, or null if it is not a real date from 1900 until today. */
export function readDate(root) {
  const [d, m, y] = ['day', 'month', 'year'].map((n) => field(root, n).value.trim());
  if (![d, m, y].every((v) => /^\d+$/.test(v))) return null;
  const iso = `${pad(y, 4)}-${pad(m)}-${pad(d)}`;
  return birthInfo(iso) && iso >= '1900' && iso <= today() ? iso : null;
}

/** Why the date was refused: a short year gets its own hint. */
export const dateError = (root, lang) => (/^\d{1,3}$/.test(field(root, 'year').value.trim()) ? CHART[lang].errYear : CHART[lang].errDate);

export function showError(el, text, fields = []) {
  el.textContent = text ?? '';
  el.hidden = !text;
  fields.forEach((f) => (text ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid')));
}

const files = {};
/** Autocomplete over 135,000 places. One small file per first two letters. onPick runs when a place is chosen. */
export function placeSearch(input, list, err, lang, base, onPick) {
  const t = CHART[lang];
  const regions = new Intl.DisplayNames([lang], { type: 'region' });
  let place = null, options = [], active = -1;
  const load = (letter) => (files[letter] ??= fetch(`${base}cities/${letter}.json`).then((r) => { if (r.status === 404) return { tz: [], places: [] }; if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { delete files[letter]; throw e; }));
  const label = ([name, cc]) => { const [c, area] = cc.split('-'); return `${name}, ${area ? area + ', ' : ''}${regions.of(c)}`; };
  const close = () => { list.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const choose = (i) => { const { city, ...rest } = options[i]; place = rest; input.value = place.name; showError(err, null, [input]); close(); onPick?.(place); };
  const mark = (i) => {
    active = i;
    [...list.children].forEach((li, k) => li.setAttribute('aria-selected', String(k === i)));
    list.children[i]?.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', `${list.id}-${i}`);
  };
  input.addEventListener('input', async () => {
    place = null;
    const raw = input.value.split(',')[0].trim(), q = placeKey(raw);
    if (raw.length < 2) { showError(err, null, [input]); return close(); }
    let data;
    try { data = await load(/^[a-z]{2}/.exec(q)?.[0] ?? '_'); } catch { return showError(err, t.errLoad); }
    if (raw !== input.value.split(',')[0].trim()) return; // a newer keystroke won
    const hits = findPlaces(data.places, raw);
    options = hits.map((p) => ({ city: p[0], name: label(p), lat: p[2], lon: p[3], tz: data.tz[p[4]] }));
    list.replaceChildren(...options.map((o, i) => {
      const li = document.createElement('li');
      li.id = `${list.id}-${i}`; li.role = 'option'; li.textContent = o.name;
      const geo = document.createElement('span');
      geo.textContent = `${Math.abs(o.lat).toFixed(1)}° ${o.lat < 0 ? 'S' : 'N'}, ${Math.abs(o.lon).toFixed(1)}° ${o.lon < 0 ? 'W' : lang === 'de' ? 'O' : 'E'}`;
      li.append(geo);
      li.addEventListener('pointerdown', (e) => e.preventDefault()); // keep focus in the field
      li.addEventListener('click', () => choose(i));
      return li;
    }));
    showError(err, hits.length ? null : t.noPlaces);
    active = -1;
    list.hidden = !hits.length;
    input.setAttribute('aria-expanded', String(!!hits.length));
  });
  input.addEventListener('keydown', (e) => {
    if (list.hidden) return;
    if (e.key === 'ArrowDown') e.preventDefault(), mark((active + 1) % options.length);
    else if (e.key === 'ArrowUp') e.preventDefault(), mark((active - 1 + options.length) % options.length);
    else if (e.key === 'Enter') e.preventDefault(), choose(Math.max(active, 0));
    else if (e.key === 'Escape') close();
  });
  input.addEventListener('blur', () => {
    // Typed the full name and moved on: take the largest place of that name. The field then shows region and country.
    const typed = placeKey(input.value.trim());
    const i = list.hidden || place ? -1 : options.findIndex((o) => [placeKey(o.city), placeKey(o.city, true)].includes(typed));
    if (i >= 0) choose(i);
    else close();
  });
  return { get: () => place, set: (p) => { place = p ?? null; input.value = place?.name ?? ''; } };
}

/** Wires up a PersonFields component. read() validates, shows errors and returns a person or null. */
export function personFields(root, lang, base) {
  const t = CHART[lang];
  const f = Object.fromEntries(['name', 'day', 'month', 'year', 'hour', 'minute', 'place'].map((n) => [n, field(root, n)]));
  const err = (id) => root.querySelector(`[data-err="${id}"]`);
  const search = placeSearch(f.place, root.querySelector('[role="listbox"]'), err('place'), lang, base);

  const readTime = () => {
    const h = f.hour.value.trim(), m = f.minute.value.trim();
    if (!h && !m) return null;
    return /^\d{1,2}$/.test(h) && /^\d{0,2}$/.test(m) && +h < 24 && +m < 60 ? { hour: +h, minute: +m } : false;
  };
  return {
    read() {
      const iso = readDate(root), time = readTime(), place = search.get(), badPlace = f.place.value.trim() && !place;
      showError(err('date'), iso ? null : dateError(root, lang), [f.day, f.month, f.year]);
      showError(err('time'), time === false ? t.errTime : null, [f.hour, f.minute]);
      showError(err('place'), badPlace ? t.errPlace : null, [f.place]);
      const bad = !iso ? f.day : time === false ? f.hour : badPlace ? f.place : null;
      if (!bad) return { name: f.name.value.trim(), iso, time, place };
      const more = bad.closest('details'); if (more) more.open = true;
      bad.focus();
      return null;
    },
    /** Fills the fields; null empties them. */
    write(p) {
      if (!p) { Object.values(f).forEach((x) => (x.value = '')); return search.set(null); }
      f.name.value = p.name ?? '';
      const [y, m, d] = p.iso.split('-').map(Number);
      f.day.value = d; f.month.value = m; f.year.value = y;
      f.hour.value = p.time ? p.time.hour : ''; f.minute.value = p.time ? pad(p.time.minute) : '';
      search.set(p.place);
    },
  };
}
