import STARS from './stars.json' with { type: 'json' };

/** Nearest and farthest named star of a constellation figure: [ra, dec, light years, magnitude, name]. */
export const figureStats = (id) => {
  const s = STARS.figures[id].stars.filter((x) => x[2] && x[4]).sort((a, b) => a[2] - b[2]);
  return { near: s[0], far: s.at(-1) };
};
