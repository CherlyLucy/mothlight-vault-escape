// Deterministic seeded randomness: the same seed always hides the same
// keypad code and dial order, so a run can be replayed, tested and shot
// for screenshots exactly. A fresh seed is a fresh room.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Four moths carry 2..9 pale wing spots each; the counts, left to right,
// are the safe code. Distinct counts keep the painting readable at a glance.
export function rollCode(rng) {
  return shuffled(rng, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
}
