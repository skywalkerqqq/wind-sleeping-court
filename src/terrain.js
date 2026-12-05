export const GROUND_BASE = -332;

export const LEVEL = {
  start: 450,
  end: 9120,
  pavilion: 8760,
  courtStart: 7150,
  hillsStart: 2900,
  hillsEnd: 5650,
  tokenXs: [980, 3650, 4780, 6100, 7460],
  wisteriaGate: 5330,
};

export function groundHeight(x) {
  let h = GROUND_BASE;
  const u = (x - LEVEL.hillsStart) / (LEVEL.hillsEnd - LEVEL.hillsStart);
  if (u > 0 && u < 1) {
    const env = Math.pow(Math.sin(Math.PI * u), 0.7);
    h += Math.sin(u * Math.PI * 2.6) * 48 * env;
    h += Math.sin(x * 0.0031) * 5;
  } else {
    h += Math.sin(x * 0.0031) * 3;
  }
  const inCourt = x > LEVEL.courtStart;
  if (inCourt) {
    const t = Math.min(1, (x - LEVEL.courtStart) / 700);
    h += 10 * t;
  }
  return h;
}
