// Turns a calculated chart into HTML. Browser only, loaded when the form is submitted.
import { chart, inSign, positions, starContacts, transits, PLANET_GLYPH } from './astro.js';
import { numerology } from './numerology.js';
import { UI, TERMS, SIGN_TEXT, INFO } from './content.js';
import { CHART, POINTS, ASPECT, NUMBERS, LINEAGE, ARCHETYPE, STAR_TEXT, MAYA } from './cosmos.js';
import { SIGNS, byId, glyph } from './zodiac.js';
import { LEARN } from './lore.js';

const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (g) => g + '\uFE0E'; // text, not emoji
const CONSTELLATION = { Ari: 'aries', Tau: 'taurus', Gem: 'gemini', Cnc: 'cancer', Leo: 'leo', Vir: 'virgo', Lib: 'libra', Sco: 'scorpio', Sgr: 'sagittarius', Cap: 'capricorn', Aqr: 'aquarius', Psc: 'pisces' };
const dm = (deg) => { const m = Math.floor(deg * 60 + 1e-6); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′`; };

function wheelSVG(lang, c) {
  const asc = c.points.find((p) => p.id === 'asc')?.lon ?? 0;
  const at = (lon, r) => { const a = ((180 + lon - asc) * Math.PI) / 180; return [r * Math.cos(a), -r * Math.sin(a)].map((v) => v.toFixed(1)); };
  const line = (lon, r1, r2, cls = '') => { const [a, b] = at(lon, r1), [x, y] = at(lon, r2); return `<line class="${cls}" x1="${a}" y1="${b}" x2="${x}" y2="${y}"/>`; };
  // Push glyphs apart so close planets stay readable.
  const shown = c.points.filter((p) => p.id !== 'asc' && p.id !== 'mc').map((p) => ({ ...p, show: p.lon })).sort((a, b) => a.lon - b.lon);
  for (let k = 0; k < 60; k++) shown.forEach((p, i) => {
    const q = shown[(i + 1) % shown.length], gap = (((q.show - p.show + 540) % 360) + 360) % 360 - 180;
    if (gap < 10) { p.show -= (10 - gap) / 2; q.show += (10 - gap) / 2; }
  });
  const lon = Object.fromEntries(c.points.map((p) => [p.id, p.lon]));
  return `<svg class="natal" viewBox="-250 -250 500 500" role="img" aria-label="${CHART[lang].title}">
  <circle r="240"/><circle r="196"/><circle r="112"/>
  ${SIGNS.map((s, i) => { const [x, y] = at(i * 30 + 15, 218); return line(i * 30, 196, 240) + (c.exact ? line(i * 30, 112, 196, 'house') : '') + `<text class="natal-sign ${s.element}" x="${x}" y="${y}">${glyph(s)}</text>`; }).join('')}
  ${c.aspects.filter((a) => a.type !== 'conjunction').map((a) => { const [x1, y1] = at(lon[a.a], 112), [x2, y2] = at(lon[a.b], 112); return `<line class="asp ${a.type}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; }).join('')}
  ${shown.map((p) => { const [x, y] = at(p.show, 164); const [a, b] = at(p.lon, 196), [d, e] = at(p.show, 180); return `<line class="tick" x1="${a}" y1="${b}" x2="${d}" y2="${e}"/><text class="natal-planet ${p.sign.element}" x="${x}" y="${y}">${text(PLANET_GLYPH[p.id])}</text>`; }).join('')}
  ${c.exact ? ['asc', 'mc'].map((id) => { const [x, y] = at(lon[id] + 7, 128); return line(lon[id], 112, 240, 'axis') + `<text class="natal-axis" x="${x}" y="${y}">${PLANET_GLYPH[id]}</text>`; }).join('') : ''}
</svg>`;
}

export function chartHTML(lang, base, { name, iso, time, place }) {
  const t = CHART[lang], P = POINTS[lang], T = TERMS[lang], L = LINEAGE[lang];
  const now = new Date();
  const c = chart({ iso, time, place });
  const n = numerology(iso, name, now.getFullYear());
  const sign = (s) => SIGN_TEXT[lang][s.id].name;
  const signs = (p) => (p.alt ? `${sign(p.sign)} ${t.or} ${sign(p.alt)}` : sign(p.sign));
  const dateText = new Date(iso + 'T12:00:00').toLocaleDateString(UI[lang].locale, { day: 'numeric', month: 'long', year: 'numeric' });
  const clock = time && `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
  const point = (id) => c.points.find((p) => p.id === id);
  const offset = c.exact && `${c.offset < 0 ? '−' : '+'}${Math.floor(Math.abs(c.offset) / 60)}:${String(Math.round(Math.abs(c.offset) % 60)).padStart(2, '0')}`;

  const big = ['sun', 'moon', 'asc'].map(point).filter(Boolean);
  const [first, second] = c.lineages;
  const arch = ARCHETYPE[lang][c.archetype.join('.')];
  const [mayaName, mayaWord, mayaKey] = MAYA[lang][c.tzolkin.sign];
  const cons = CONSTELLATION[c.sunConstellation];
  const total = c.balance.fire + c.balance.earth + c.balance.air + c.balance.water;
  const bar = (k, cls = '') => `<div class="bar ${cls}"><dt>${T[k]}</dt><dd><span style="--w:${c.balance[k] / total}"></span><b>${Math.round((c.balance[k] / total) * 100)}%</b></dd></div>`;
  const weather = starContacts(positions(now).filter((p) => p.id !== 'node'), now).slice(0, 4);
  const today = transits(c, now).slice(0, 4);
  const numbers = ['lifePath', 'expression', 'soulUrge', 'personality', 'birthday', 'maturity', 'personalYear'].filter((k) => n[k]);

  return `<header class="chart-head">
  <p class="eyebrow">${dateText}${clock ? ` · ${clock}` : ''}${place ? ` · ${esc(place.name)}` : ''}</p>
  <h2 tabindex="-1" data-focus>${name ? esc(name) : t.title}</h2>
</header>

<section aria-label="${t.bigThree}">
  <div class="big-three stagger" data-reveal>
    ${big.map((p) => `<article class="deep-card ${p.sign.element}"><span class="glyph" aria-hidden="true">${glyph(p.sign)}</span><p class="eyebrow">${P[p.id][0]}</p><h3>${signs(p)}</h3><p>${P[p.id][1]}: ${SIGN_TEXT[lang][p.sign.id].keywords.join(', ').toLocaleLowerCase(lang)}.</p>${p.id === 'sun' ? `<p class="small"><a href="${base}${lang}/${p.sign.id}/?d=${iso}">${t.toSign(sign(p.sign))}</a></p>` : ''}</article>`).join('')}
  </div>
  ${c.exact ? `<p class="muted small note">${t.zone(offset)}</p>` : `<p class="note hint">${t.needTime}</p>`}
</section>

<section class="chart-cols">
  <div data-reveal>${wheelSVG(lang, c)}</div>
  <div>
    <h3>${t.planetsTitle}</h3>
    <ul class="planets">
      ${c.points.map((p) => `<li class="${p.sign.element}"><span class="glyph" aria-hidden="true">${PLANET_GLYPH[p.id].length > 1 ? PLANET_GLYPH[p.id] : text(PLANET_GLYPH[p.id])}</span><span><strong>${P[p.id][0]}</strong><span class="muted small">${P[p.id][1]}</span></span><span class="where">${signs(p)}<span class="muted small">${[p.alt ? '' : p.id === 'moon' && !c.exact ? `≈ ${Math.round(p.deg)}°` : dm(p.deg), p.house && !['asc', 'mc'].includes(p.id) ? t.inHouse(p.house) : '', p.retro ? t.retro : ''].filter(Boolean).join(' · ')}</span></span></li>`).join('')}
    </ul>
  </div>
</section>

<section class="chart-cols">
  <div data-reveal><h3>${t.balance}</h3><dl class="bars">${['fire', 'earth', 'air', 'water'].map((k) => bar(k, k)).join('')}</dl><dl class="bars">${['cardinal', 'fixed', 'mutable'].map((k) => bar(k)).join('')}</dl></div>
  <div><h3>${t.aspectsTitle}</h3><ul class="plain">${c.aspects.slice(0, 7).map((a) => `<li><strong>${P[a.a][0]} · ${ASPECT[lang][a.type][0]} · ${P[a.b][0]}</strong><span class="muted small">${ASPECT[lang][a.type][1]} (${dm(a.orb)})</span></li>`).join('')}</ul></div>
</section>

<section>
  <h2>${t.transitsTitle}</h2>
  ${today.length ? `<ul class="plain cols">${today.map((a) => `<li><strong>${P[a.now][0]} · ${ASPECT[lang][a.type][0]} · ${P[a.natal][0]}</strong><span class="muted">${INFO[lang].planet[a.now].split('. ')[0].replace(/\.$/, '')}. ${ASPECT[lang][a.type][1]}.</span></li>`).join('')}</ul>` : `<p class="muted">${t.noTransits}</p>`}
</section>

<section>
  <h2>${t.numbersTitle}</h2>
  <div class="numbers stagger" data-reveal>
    ${numbers.map((k) => `<article class="deep-card"><p class="num">${n[k]}</p><h3>${typeof t[k] === 'function' ? t[k](now.getFullYear()) : t[k]}</h3><p>${NUMBERS[lang][n[k]]}</p><p class="muted small">${t.numberHints[k]}</p></article>`).join('')}
  </div>
  ${!name ? `<p class="note hint">${t.needName}</p>` : n.expression ? (n.missing.length ? `<p class="muted small note">${t.missing(n.missing.join(', '))}</p>` : '') : `<p class="note hint">${t.errName}</p>`}
</section>

<section class="galactic">
  <h2>${t.galacticTitle}</h2>
  <div class="chart-cols">
    <figure class="scene"><canvas data-figure="${first.id}" tabindex="0" role="img" aria-label="${t.figureAlt(L[first.id][0])}"></canvas><figcaption class="muted small">${t.orbit}. ${t.depth}</figcaption></figure>
    <div>
      <p class="eyebrow">${t.lineage}</p>
      <p class="hero-line">${L[first.id][0]}</p>
      <p class="lead">${L[first.id][1]}</p>
      <p>${L[first.id][2]}</p>
      <p class="muted small">${t.lineageWhy(STAR_TEXT[lang][first.star]?.[0] ?? first.star, P[first.point][0], dm(first.orb))}</p>
      <p>${t.second}: <strong>${L[second.id][0]}</strong>, ${L[second.id][1]}</p>
      <p><a href="${base}${lang}/galaxy/">${t.toGalaxy}</a></p>
    </div>
  </div>
  <div class="deeper three stagger" data-reveal>
    <article class="deep-card ${c.archetype[0]}"><p class="eyebrow">${t.archetype}</p><h3>${arch[0]}</h3><p>${arch[1]}</p><p><strong>${t.shadow}:</strong> ${arch[2]}</p><p><strong>${t.task}:</strong> ${arch[3]}</p><p class="muted small">${t.archetypeWhy(T[c.archetype[0]], T[c.archetype[1]])}</p></article>
    <article class="deep-card"><p class="eyebrow">${t.maya}</p><h3>${c.tzolkin.tone} ${mayaName}</h3><p>${mayaWord}: ${mayaKey}.</p><p class="muted small">${t.tone} ${c.tzolkin.tone} / 13</p><p class="eyebrow gap">${t.sunBefore}</p><h3>${cons ? sign(byId(cons)) : LEARN[lang].ophiuchus}</h3></article>
    <article class="deep-card"><p class="eyebrow">${t.contacts}</p>${c.contacts.length ? c.contacts.slice(0, 3).map((x) => `<p><strong>${t.contact(STAR_TEXT[lang][x.star][0], P[x.point][0])}</strong> <span class="muted small">(${dm(x.orb)})</span><br>${STAR_TEXT[lang][x.star][1].split(/(?<=[.?!]) /).at(-1)}</p>`).join('') : `<p>${t.noContacts}</p>`}
    <p class="eyebrow gap">${t.weather}</p>${weather.length ? weather.map((x) => `<p>${t.weatherLine(P[x.point][0], STAR_TEXT[lang][x.star][0])} <span class="muted small">(${dm(x.orb)})</span></p>`).join('') : `<p>${t.noWeather}</p>`}</article>
  </div>
</section>

<section>
  <h2>${t.solarTitle}</h2>
  <figure class="scene wide"><canvas data-orrery="${+c.date}" tabindex="0" role="img" aria-label="${t.orbitAlt}"></canvas><figcaption class="muted small">${t.orbit}. ${dateText}.</figcaption></figure>
</section>
<p class="muted small note">${t.fun}</p>`;
}
