// HTML for the comparison of two people. Browser only.
import { chart } from './astro.js';
import { esc, dm } from './chart-view.js';
import { match } from './match.js';
import { chinese } from './traditions.js';
import { MATCH, ZODIAC_CN } from './atlas.js';
import { SIGN_TEXT } from './content.js';
import { ASPECT, NUMBERS, POINTS } from './cosmos.js';
import { PAIR, ME } from './ui.js';
import { glyph, lifePath } from './zodiac.js';

const ring = (v, label, sub) => `<div class="score"><svg viewBox="0 0 120 120" aria-hidden="true"><circle r="52" cx="60" cy="60"/><circle class="v" r="52" cx="60" cy="60" pathLength="100" stroke-dasharray="${v} 100"/></svg><b>${v}</b><strong>${label}</strong>${sub ? `<span class="muted small">${sub}</span>` : ''}</div>`;

export function matchHTML(lang, one, two) {
  const t = PAIR[lang], P = POINTS[lang], M = MATCH[lang];
  const a = chart(one), b = chart(two), r = match(a, b);
  const names = [one, two].map((p, i) => esc(p.name.split(' ')[0]) || [t.first, t.second][i]);
  const suns = [a, b].map((c) => c.points[0].sign);
  // Pairs are stored once, in alphabetical order of the two planets, except where the text exists the other way round.
  const pair = (x, y) => M.pairs[`${x}-${y}`] ?? M.pairs[`${y}-${x}`];
  const contacts = r.contacts.filter((c) => pair(c.a, c.b)).slice(0, 6);
  const cn = [one, two].map((p) => chinese(p.iso).animal), Z = ZODIAC_CN[lang];
  const animal = cn[0] === cn[1] ? t.animalSame : Z[cn[0]].best.includes(cn[1]) ? t.animalBest : Z[cn[0]].clash === cn[1] ? t.animalClash : t.animalOk;
  const rank = Object.keys(r.areas).sort((x, y) => r.areas[y] - r.areas[x]);
  const paths = [one, two].map((p) => lifePath(p.iso));
  return `<header class="match-head">
  <div class="match-signs">${suns.map((s, i) => `<div class="${s.element}"><span class="glyph" aria-hidden="true">${glyph(s)}</span><strong>${names[i]}</strong><span class="muted">${SIGN_TEXT[lang][s.id].name}</span></div>`).join('<i aria-hidden="true"></i>')}</div>
  <h2 tabindex="-1" data-focus>${t.of(...names)}</h2>
  <p class="lead">${t.best[rank[0]]}${r.areas[rank[2]] < 65 ? ` ${t.care[rank[2]]}` : ''}</p>
  <p class="measure">${M.elements[r.elements]}</p>
</header>
<div class="scores">${ring(r.total, t.overall)}${Object.entries(r.areas).map(([k, v]) => ring(v, ...t.areas[k])).join('')}</div>
<section class="block"><h2>${t.contacts}</h2>${contacts.length ? `<ul class="plain cols">${contacts.map((c) => `<li><span>${pair(c.a, c.b)} ${ASPECT[lang][c.type][1]}.</span><span class="muted small">${P[c.a][0]} (${names[0]}) · ${ASPECT[lang][c.type][0]} · ${P[c.b][0]} (${names[1]}), ${dm(c.orb)}</span></li>`).join('')}</ul>` : `<p>${t.none}</p>`}
${a.exact && b.exact ? '' : `<p class="muted small note">${ME[lang].pairTime}</p>`}</section>
<div class="big-three two block">
  <article class="deep-card"><p class="muted">${t.numbers}</p><h3>${paths.join(' + ')}</h3>${[...new Set(paths)].map((n) => `<p><strong>${n}:</strong> ${NUMBERS[lang][n]}</p>`).join('')}</article>
  <article class="deep-card"><p class="muted">${t.animals}</p><h3>${cn.map((i) => Z[i].name).join(' + ')}</h3><p>${animal}</p></article>
</div>
<p class="more"><button type="button" class="ghost" data-again>${t.again}</button></p>`;
}
