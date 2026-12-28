// Turns a calculated chart into HTML: one panel per tab. Browser only, loaded when a chart is needed.
import { chart, linesNear, longitude, positions, starContacts, transits, PLANETS, PLANET_GLYPH } from './astro.js';
import { solarReturn } from './almanac.js';
import { BIRTH_MOON, ELEMENT_CN, LINE_INFO, NAKSHATRA, ZODIAC_CN } from './atlas.js';
import { chinese, moonType, nakshatra } from './traditions.js';
import { ME } from './ui.js';
import { numerology } from './numerology.js';
import { UI, TERMS, SIGN_TEXT, INFO } from './content.js';
import { CHART, POINTS, ASPECT, NUMBERS, LINEAGE, ARCHETYPE, STAR_TEXT, MAYA } from './cosmos.js';
import { SIGNS, byId, glyph } from './zodiac.js';
import { LEARN } from './lore.js';

export const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (g) => g + '\uFE0E'; // text, not emoji
const CONSTELLATION = { Ari: 'aries', Tau: 'taurus', Gem: 'gemini', Cnc: 'cancer', Leo: 'leo', Vir: 'virgo', Lib: 'libra', Sco: 'scorpio', Sgr: 'sagittarius', Cap: 'capricorn', Aqr: 'aquarius', Psc: 'pisces' };
export const dm = (deg) => { const m = Math.floor(deg * 60 + 1e-6); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′`; };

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

/** Today's transits to a birth chart. person: {iso, time, place}. */
export function transitsHTML(lang, person, c = chart(person), now = new Date()) {
  const t = CHART[lang], P = POINTS[lang];
  const list = transits(c, now).slice(0, 6);
  return list.length ? `<ul class="plain cols">${list.map((a) => `<li><strong>${P[a.now][0]} · ${ASPECT[lang][a.type][0]} · ${P[a.natal][0]}</strong><span class="muted">${INFO[lang].planet[a.now].split('. ')[0].replace(/\.$/, '')}. ${ASPECT[lang][a.type][1]}.</span></li>`).join('')}</ul>` : `<p class="muted">${t.noTransits}</p>`;
}

export function nearHTML(lang, place, date) {
  const m = ME[lang], I = LINE_INFO[lang];
  const near = linesNear(place, date);
  return `<h3>${m.worldNear(esc(place.name.split(',')[0]))}</h3>${near.length ? `<ul class="plain">${near.map((l) => `<li><strong>${POINTS[lang][l.id][0]} ${l.angle.toUpperCase()}</strong> <span class="muted small inline">${Math.round(l.km / 10) * 10} ${m.km}</span><span class="muted">${I.planets[l.id]}</span></li>`).join('')}</ul>` : `<p class="muted">${m.worldNone}</p>`}`;
}

export function chartHTML(lang, base, person, guest = false) {
  const { name, iso, time, place } = person;
  const t = CHART[lang], m = ME[lang], P = POINTS[lang], T = TERMS[lang], L = LINEAGE[lang];
  const now = new Date();
  const c = chart(person);
  const n = numerology(iso, name, now.getFullYear());
  const url = (p) => `${base}${lang}/${p}`;
  const sign = (s) => SIGN_TEXT[lang][s.id].name;
  const signs = (p) => (p.alt ? `${sign(p.sign)} ${t.or} ${sign(p.alt)}` : sign(p.sign));
  const long = (d) => d.toLocaleDateString(UI[lang].locale, { day: 'numeric', month: 'long', year: 'numeric' });
  const dateText = long(new Date(iso + 'T12:00:00'));
  const clock = time && `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
  const point = (id) => c.points.find((p) => p.id === id);
  const offset = c.exact && `${c.offset < 0 ? '−' : '+'}${Math.floor(Math.abs(c.offset) / 60)}:${String(Math.round(Math.abs(c.offset) % 60)).padStart(2, '0')}`;
  const missing = !time && !place ? t.needTime : time ? t.needPlace : t.needClock;
  const add = `<button type="button" class="ghost" data-edit>${m.addDetails}</button>`;
  const more = (path, label) => `<p class="more"><a href="${url(path)}">${label}</a></p>`;

  const big = ['sun', 'moon', 'asc'].map(point).filter(Boolean);
  const [first, second] = c.lineages;
  const arch = ARCHETYPE[lang][c.archetype.join('.')];
  const [mayaName, mayaWord, mayaKey] = MAYA[lang][c.tzolkin.sign];
  const cons = CONSTELLATION[c.sunConstellation];
  const total = c.balance.fire + c.balance.earth + c.balance.air + c.balance.water;
  const bar = (k, cls = '') => `<div class="bar ${cls}"><dt>${T[k]}</dt><dd><span style="--w:${c.balance[k] / total}"></span><b>${Math.round((c.balance[k] / total) * 100)}%</b></dd></div>`;
  const weather = starContacts(positions(now).filter((p) => p.id !== 'node'), now).slice(0, 4);
  const numbers = ['lifePath', 'expression', 'soulUrge', 'personality', 'birthday', 'maturity', 'personalYear'].filter((k) => n[k]);

  // Moon-based traditions: without a birth time the Moon may have changed mansion or type during the day.
  const moonAt = [c.exact ? 0 : -0.5, c.exact ? 0 : 0.5].map((d) => { const at = new Date(+c.date + d * 86400000); const moon = longitude('moon', at); return { nak: nakshatra(moon, at), type: moonType(moon, longitude('sun', at)) }; });
  const either = (key, list) => [...new Set(moonAt.map((x) => x[key]))].map((i) => list[i]);
  const naks = either('nak', NAKSHATRA[lang]), types = either('type', BIRTH_MOON[lang]);
  const cn = chinese(iso), animal = ZODIAC_CN[lang][cn.animal], element = ELEMENT_CN[lang][cn.element];
  const back = solarReturn(point('sun').lon, now);

  const panels = {
    overview: `
  <div class="big-three">
    ${big.map((p) => `<article class="deep-card ${p.sign.element}"><span class="glyph" aria-hidden="true">${glyph(p.sign)}</span><p class="muted">${P[p.id][0]}</p><h3>${signs(p)}</h3><p>${P[p.id][1]}: ${SIGN_TEXT[lang][p.sign.id].keywords.join(', ').toLocaleLowerCase(lang)}.</p>${p.id === 'sun' ? `<p class="small"><a href="${url(p.sign.id + '/?d=' + iso)}">${t.toSign(sign(p.sign))}</a></p>` : ''}</article>`).join('')}
  </div>
  ${c.exact ? `<p class="muted small note">${t.zone(offset)}</p>` : `<div class="hint-box"><p>${missing}</p>${add}</div>`}
  <div class="chart-cols">
    <div>${wheelSVG(lang, c)}</div>
    <div><h3>${t.balance}</h3><dl class="bars">${['fire', 'earth', 'air', 'water'].map((k) => bar(k, k)).join('')}</dl><dl class="bars">${['cardinal', 'fixed', 'mutable'].map((k) => bar(k)).join('')}</dl></div>
  </div>
  <p class="more"><a class="ghost" href="${url('match/')}">${m.toMatch}</a></p>`,

    planets: `
  <div class="chart-cols top">
    <div><h3>${t.planetsTitle}</h3>
    <ul class="planets">
      ${c.points.map((p) => `<li class="${p.sign.element}"><span class="glyph" aria-hidden="true">${PLANET_GLYPH[p.id].length > 1 ? PLANET_GLYPH[p.id] : text(PLANET_GLYPH[p.id])}</span><span><strong>${P[p.id][0]}</strong><span class="muted small">${P[p.id][1]}</span></span><span class="where">${signs(p)}<span class="muted small">${[p.alt ? '' : p.id === 'moon' && !c.exact ? `≈ ${Math.round(p.deg)}°` : dm(p.deg), p.house && !['asc', 'mc'].includes(p.id) ? t.inHouse(p.house) : '', p.retro ? t.retro : ''].filter(Boolean).join(' · ')}</span></span></li>`).join('')}
    </ul>${more('planets/', m.toPlanets)}</div>
    <div><h3>${t.aspectsTitle}</h3><ul class="plain">${c.aspects.slice(0, 8).map((a) => `<li><strong>${P[a.a][0]} · ${ASPECT[lang][a.type][0]} · ${P[a.b][0]}</strong><span class="muted small">${ASPECT[lang][a.type][1]} (${dm(a.orb)})</span></li>`).join('')}</ul>${more('houses/', m.toHouses)}</div>
  </div>
  <h2>${t.solarTitle}</h2>
  <figure class="scene wide" data-orrery="${+c.date}"><canvas tabindex="0" role="img" aria-label="${t.orbitAlt}"></canvas><figcaption class="muted small">${dateText}</figcaption></figure>`,

    today: `
  <h2>${t.transitsTitle}</h2>
  ${transitsHTML(lang, person, c, now)}
  <div class="big-three">
    ${back ? `<article class="deep-card"><p class="muted">${m.return}</p><h3>${long(back)}</h3><p>${m.returnText}</p></article>` : ''}
    <article class="deep-card"><p class="muted">${t.weather}</p>${weather.length ? weather.map((x) => `<p>${t.weatherLine(P[x.point][0], STAR_TEXT[lang][x.star][0])} <span class="muted small">(${dm(x.orb)})</span></p>`).join('') : `<p>${t.noWeather}</p>`}</article>
  </div>`,

    numbers: `
  <div class="numbers">
    ${numbers.map((k) => `<article class="deep-card"><p class="num">${n[k]}</p><h3>${typeof t[k] === 'function' ? t[k](now.getFullYear()) : t[k]}</h3><p>${NUMBERS[lang][n[k]]}</p><p class="muted small">${t.numberHints[k]}</p></article>`).join('')}
  </div>
  ${!name ? `<div class="hint-box"><p>${t.needName}</p>${add}</div>` : n.expression ? (n.missing.length ? `<p class="muted note">${t.missing(n.missing.join(', '))}</p>` : '') : `<p class="note hint">${t.errName}</p>`}
  ${more('numbers/', m.toNumbers)}`,

    galaxy: `
  <div class="chart-cols">
    <figure class="scene" data-figure="${first.id}"><canvas tabindex="0" role="img" aria-label="${t.figureAlt(L[first.id][0])}"></canvas><figcaption class="muted small">${t.depth}</figcaption></figure>
    <div>
      <p class="muted">${t.lineage}</p>
      <h2 class="hero-line">${L[first.id][0]}</h2>
      <p class="lead">${L[first.id][1]}</p>
      <p>${L[first.id][2]}</p>
      <p class="muted small">${t.lineageWhy(STAR_TEXT[lang][first.star]?.[0] ?? first.star, P[first.point][0], dm(first.orb))}</p>
      <p>${t.second}: <strong>${L[second.id][0]}</strong>, ${L[second.id][1]}</p>
    </div>
  </div>
  <div class="big-three">
    <article class="deep-card ${c.archetype[0]}"><p class="muted">${t.archetype}</p><h3>${arch[0]}</h3><p>${arch[1]}</p><p><strong>${t.shadow}:</strong> ${arch[2]}</p><p><strong>${t.task}:</strong> ${arch[3]}</p><p class="muted small">${t.archetypeWhy(T[c.archetype[0]], T[c.archetype[1]])}</p></article>
    <article class="deep-card"><p class="muted">${t.contacts}</p>${c.contacts.length ? c.contacts.slice(0, 3).map((x) => `<p><strong>${t.contact(STAR_TEXT[lang][x.star][0], P[x.point][0])}</strong> <span class="muted small">(${dm(x.orb)})</span><br>${STAR_TEXT[lang][x.star][1].split(/(?<=[.?!]) /).at(-1)}</p>`).join('') : `<p>${t.noContacts}</p>`}</article>
    <article class="deep-card"><p class="muted">${t.sunBefore}</p><h3>${cons ? sign(byId(cons)) : LEARN[lang].ophiuchus}</h3></article>
  </div>
  ${more('galaxy/', t.toGalaxy)}`,

    world: c.exact ? `
  <h2>${m.worldTitle}</h2>
  <p class="measure">${LINE_INFO[lang].intro}</p>
  <div class="chart-cols top">
    <div>
      <div class="field combo world-search"><label for="world-place">${m.checkPlace}</label><input id="world-place" type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="world-places" aria-autocomplete="list" /><ul id="world-places" role="listbox" aria-label="${m.checkPlace}" hidden></ul><p class="error" role="alert" data-world-error hidden></p></div>
      <figure class="scene" data-globe><canvas tabindex="0" role="img" aria-label="${m.worldTitle}"></canvas><figcaption class="muted small">${m.worldKey}</figcaption></figure>
    </div>
    <div>
      <div class="filters start" role="group" aria-label="${m.planetsShown}">${PLANETS.map((id) => `<button type="button" data-planet="${id}" aria-pressed="false"><i aria-hidden="true"></i>${P[id][0]}</button>`).join('')}</div>
      <div data-near aria-live="polite">${nearHTML(lang, place, c.date)}</div>
    </div>
  </div>
  <dl class="facts-list angles">${Object.entries(LINE_INFO[lang].angles).map(([k, v]) => `<div><dt>${k.toUpperCase()}</dt><dd>${v}</dd></div>`).join('')}</dl>` : `<h2>${m.worldTitle}</h2><p class="measure">${LINE_INFO[lang].intro}</p><div class="hint-box"><p>${!time && !place ? m.needForWorld : missing}</p>${add}</div>`,

    more: `
  <div class="big-three two">
    <article class="deep-card"><p class="muted">${m.cn}</p><h3>${element.name} · ${animal.name}</h3><p>${animal.text}</p><p>${element.text}</p><p class="small"><strong>${m.best}:</strong> ${animal.best.map((i) => ZODIAC_CN[lang][i].name).join(', ')}<br><strong>${m.clash}:</strong> ${ZODIAC_CN[lang][animal.clash].name}</p><p class="muted small">${m.cnYear(cn.year)}</p></article>
    <article class="deep-card"><p class="muted">${m.moonType}</p>${types.map((x) => `<h3>${x.title}</h3><p>${x.text}</p>`).join(`<p class="muted">${t.or}</p>`)}</article>
    <article class="deep-card"><p class="muted">${m.nak}</p>${naks.map((x) => `<h3>${x.name}</h3><p>${x.text}</p><p class="small">${m.symbol}: ${x.symbol}</p>`).join(`<p class="muted">${t.or}</p>`)}<p class="muted small">${naks.length > 1 ? m.nakMaybe : m.nakText}</p></article>
    <article class="deep-card"><p class="muted">${t.maya}</p><h3>${c.tzolkin.tone} ${mayaName}</h3><p>${mayaWord}: ${mayaKey}.</p><p class="muted small">${t.tone} ${c.tzolkin.tone} / 13</p></article>
  </div>
  ${more('traditions/', m.toTraditions)}`,
  };

  const ids = Object.keys(panels);
  return { date: c.date, html: `<header class="chart-head">
  <div><h1 tabindex="-1" data-focus>${name ? esc(name) : t.title}</h1>
  <p class="muted">${dateText}${clock ? `, ${clock}` : ''}${place ? `, ${esc(place.name)}` : ''}</p></div>
  <button type="button" class="ghost" data-edit>${m.edit}</button>
</header>
${guest ? `<div class="hint-box guest"><p>${m.guest}</p><p class="actions-inline"><button type="button" class="ghost" data-mine>${m.mine}</button><button type="button" class="link" data-adopt>${m.adopt}</button></p></div>` : ''}
<div class="tabs" role="tablist" aria-label="${m.tabsLabel}">${ids.map((id) => `<button type="button" role="tab" id="tab-${id}" aria-controls="p-${id}" data-tab="${id}">${m.tabs[id]}</button>`).join('')}</div>
${ids.map((id, i) => `<section class="tab-panel" role="tabpanel" id="p-${id}" aria-labelledby="tab-${id}" tabindex="-1" hidden>${/^\s*<h2/.test(panels[id]) ? '' : `<h2 class="sr-only">${m.tabs[id]}</h2>`}${panels[id]}${ids[i + 1] ? `<p class="next-tab"><button type="button" class="ghost" data-goto="${ids[i + 1]}">${m.next}: ${m.tabs[ids[i + 1]]}</button></p>` : `<p class="muted small note">${t.fun}</p>`}</section>`).join('')}${guest ? '' : `<p class="chart-foot"><button type="button" class="link" data-forget>${m.forget}</button></p>`}` };
}
