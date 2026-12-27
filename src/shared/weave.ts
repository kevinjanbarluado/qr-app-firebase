import { REGIONS } from './regions';

/**
 * Each region gets its own weave, after the dyed patterns of banig sleeping mats:
 * six pairs of dyes times three motifs makes exactly eighteen.
 */
const DYES = { green: '#0b6b4a', magenta: '#b81d5b', yellow: '#efb21a', violet: '#55318f' };

const PAIRS = [
  [DYES.magenta, DYES.yellow],
  [DYES.green, DYES.yellow],
  [DYES.violet, DYES.yellow],
  [DYES.violet, DYES.magenta],
  [DYES.green, DYES.magenta],
  [DYES.green, DYES.violet],
];

/** X shows the warp strip on top, . shows the weft. */
const MOTIFS = [
  // Diamonds
  ['..XXXX..', '.XX..XX.', 'XX....XX', 'X..XX..X', 'X..XX..X', 'XX....XX', '.XX..XX.', '..XXXX..'],
  // Chevrons
  ['..XXXX..', 'X..XX..X', 'XX....XX', '.XX..XX.', '..XXXX..', 'X..XX..X', 'XX....XX', '.XX..XX.'],
  // Twill
  ['XX..XX..', 'X..XX..X', '..XX..XX', '.XX..XX.', 'XX..XX..', 'X..XX..X', '..XX..XX', '.XX..XX.'],
];

export type Weave = { warp: string; weft: string; motif: string[] };

export function weaveFor(code: string | null): Weave {
  const index = REGIONS.findIndex((region) => region.code === code);
  if (index < 0) return { warp: '#d8cba6', weft: '#c9b98c', motif: MOTIFS[0] };
  const [warp, weft] = PAIRS[index % 6];
  return { warp, weft, motif: MOTIFS[Math.floor(index / 6)] };
}
