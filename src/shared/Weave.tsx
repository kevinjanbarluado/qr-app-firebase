import { useId } from 'react';
import type { RegionCode } from './regions';
import { weaveFor } from './weave';

/** A strip of the region's weave. Decorative: always show the region's name beside it. */
export function Weave({ region, className }: { region: RegionCode | null; className?: string }) {
  const id = useId();
  const { warp, weft, motif } = weaveFor(region);
  const side = motif.length;

  return (
    <svg className={className} aria-hidden="true">
      <pattern id={id} width={side * 5} height={side * 5} patternUnits="userSpaceOnUse">
        <g transform="scale(5)">
          <rect width={side} height={side} fill={weft} />
          {motif.flatMap((row, y) =>
            [...row].map((strip, x) =>
              strip === 'X' ? (
                <rect key={`${x}-${y}`} x={x + 0.06} y={y} width={0.88} height={1} fill={warp} />
              ) : (
                <rect key={`${x}-${y}`} x={x} y={y + 0.88} width={1} height={0.12} fill={warp} />
              ),
            ),
          )}
        </g>
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
