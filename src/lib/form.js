// Shared birth date form helpers (browser).
import { birthInfo, today } from './zodiac.js';

const pad = (n, l = 2) => String(n).padStart(l, '0');

/** ISO date from the day/month/year fields, or null if it is not a real date from 1900 until today. */
export function readDate(form) {
  const { day, month, year } = form.elements;
  if (![day, month, year].every((f) => /^\d+$/.test(f.value.trim()))) return null;
  const iso = `${pad(year.value.trim(), 4)}-${pad(month.value)}-${pad(day.value.trim())}`;
  return birthInfo(iso) && iso >= '1900' && iso <= today() ? iso : null;
}

export function writeDate(form, iso) {
  if (!birthInfo(iso)) return;
  const [y, m, d] = iso.split('-').map(Number);
  form.elements.day.value = d; form.elements.month.value = m; form.elements.year.value = y;
}

export function showError(el, text, fields = []) {
  el.textContent = text ?? '';
  el.hidden = !text;
  fields.forEach((f) => (text ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid')));
}
