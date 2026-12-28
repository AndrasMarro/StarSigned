/** Lower-case, accent-free form of a name. With de = true, ä/ö/ü become ae/oe/ue. */
export const fold = (s, de = false) =>
  (de ? s.replace(/[äÄ]/g, 'ae').replace(/[öÖ]/g, 'oe').replace(/[üÜ]/g, 'ue') : s)
    .normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i').replace(/^[^\p{L}]+/u, '');
