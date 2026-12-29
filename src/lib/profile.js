// The visitor's own birth details: {name, iso, time, place}. Kept for the tab, or on the device if they ask for it.
import { birthInfo } from './zodiac.js';
const KEY = 'chart';

export function loadProfile() {
  try {
    const p = JSON.parse(sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY));
    return p && birthInfo(p.iso) ? p : null;
  } catch { return null; }
}
export const isRemembered = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } };
export function saveProfile(p, remember) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(p));
    remember ? localStorage.setItem(KEY, JSON.stringify(p)) : localStorage.removeItem(KEY);
  } catch {} // storage blocked: the page still works, it just forgets
}
export function clearProfile() { try { sessionStorage.removeItem(KEY); sessionStorage.removeItem('match'); localStorage.removeItem(KEY); localStorage.removeItem('sign'); } catch {} }
