// HTML for the Today page that needs the full ephemeris. Browser only.
import { inSign, longitude, PLANETS, PLANET_GLYPH } from './astro.js';
import { events, isRetro, stations } from './almanac.js';
import { METEOR_TEXT, RETRO } from './atlas.js';
import { UI, SIGN_TEXT } from './content.js';
import { POINTS } from './cosmos.js';
import { TODAY } from './ui.js';
import { byId, glyph } from './zodiac.js';

const text = (g) => g + '\uFE0E';
const dayMonth = (lang, d, opts = { day: 'numeric', month: 'long' }) => d.toLocaleDateString(UI[lang].locale, opts);

export function planetsHTML(lang, now) {
  const t = TODAY[lang];
  const retro = PLANETS.filter((id) => isRetro(id, now));
  const turns = Object.fromEntries(retro.map((id) => [id, stations(id, now, new Date(+now + 200 * 86400000))[0]]));
  return `<ul class="now-planets">${PLANETS.map((id) => { const { sign, deg } = inSign(longitude(id, now)); return `<li class="${sign.element}"><span class="glyph" aria-hidden="true">${text(PLANET_GLYPH[id])}</span><strong>${POINTS[lang][id][0]}</strong><span>${SIGN_TEXT[lang][sign.id].name} ${Math.floor(deg)}°</span>${retro.includes(id) ? `<span class="badge">${t.retro}</span>` : ''}</li>`; }).join('')}</ul>
<div class="retro-now"><h3>${t.retroNow}</h3>${retro.length ? `<ul class="plain">${retro.map((id) => `<li><strong>${POINTS[lang][id][0]}</strong>${turns[id] ? ` <span class="muted">${lang === 'de' ? 'bis' : 'until'} ${dayMonth(lang, turns[id].date)}</span>` : ''}<span class="muted">${RETRO[lang][id]}</span></li>`).join('')}</ul>` : `<p class="muted">${t.noRetro}</p>`}</div>`;
}

const GROUP = { new: 'moons', full: 'moons', lunar: 'shows', solar: 'shows', meteor: 'shows', ingress: 'turns', retro: 'turns', direct: 'turns' };
const MARK = { new: '●', full: '○', lunar: '◐', solar: '◉', meteor: '☄', ingress: '☉', retro: '℞', direct: '→' };

export function calendarHTML(lang, now, days = 120) {
  const t = TODAY[lang];
  const sign = (id) => (id ? SIGN_TEXT[lang][id].name : '');
  let month = '';
  return events(now, days).map((e) => {
    const name = e.id && (e.type === 'meteor' ? METEOR_TEXT[lang][e.id].name : POINTS[lang][e.id][0]);
    let [title, sub] = e.type === 'solar' || e.type === 'lunar' ? t.ev[e.type](t.kinds[e.kind] ?? e.kind) : e.type === 'meteor' ? t.ev.meteor(name) : e.id ? t.ev[e.type](name, sign(e.sign)) : t.ev[e.type](sign(e.sign));
    if (e.type === 'meteor') sub = `${METEOR_TEXT[lang][e.id].text} ${t.zhr(e.zhr)[0].toUpperCase()}${t.zhr(e.zhr).slice(1)}.`;
    const m = dayMonth(lang, e.date, { month: 'long', year: 'numeric' });
    const head = m === month ? '' : `<li class="cal-month"><h3>${(month = m)}</h3></li>`;
    const el = e.sign ? byId(e.sign).element : '';
    return `${head}<li class="cal ${el}" data-group="${GROUP[e.type]}"><time datetime="${e.date.toISOString()}"><b>${e.date.getDate()}</b>${dayMonth(lang, e.date, { weekday: 'short' })}</time><span class="cal-mark" aria-hidden="true">${e.type === 'ingress' ? glyph(byId(e.sign)) : text(MARK[e.type])}</span><span><strong>${title}</strong><span class="muted">${sub}</span></span></li>`;
  }).join('');
}
