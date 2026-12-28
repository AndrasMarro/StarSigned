import { LANGS } from '../lib/content.js';
import { EXPLORE } from '../lib/ui.js';
import { SIGNS } from '../lib/zodiac.js';

export function GET({ site }) {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const url = (l, p) => new URL(`${base}${l}/${p}`, site).href;
  const paths = ['', 'today/', 'chart/', 'match/', 'explore/', ...Object.keys(EXPLORE.en.cards).map((id) => `${id}/`), ...SIGNS.map((s) => `${s.id}/`)];
  const entries = paths.flatMap((p) => LANGS.map((l) => `<url><loc>${url(l, p)}</loc>${LANGS.map((o) => `<xhtml:link rel="alternate" hreflang="${o}" href="${url(o, p)}"/>`).join('')}</url>`));
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
}
