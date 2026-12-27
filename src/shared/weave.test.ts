import { expect, it } from 'vitest';
import { REGIONS } from './regions';
import { weaveFor } from './weave';

it('gives every region its own weave', () => {
  const weaves = REGIONS.map(({ code }) => JSON.stringify(weaveFor(code)));
  expect(new Set(weaves).size).toBe(REGIONS.length);
});
