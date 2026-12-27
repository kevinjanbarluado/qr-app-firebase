import { expect, it } from 'vitest';
import { REGIONS, regionName } from './regions';

it('lists the 18 Philippine regions with unique codes', () => {
  expect(REGIONS).toHaveLength(18);
  expect(new Set(REGIONS.map((region) => region.code)).size).toBe(18);
});

it('names a region, and says "Not set" when there is none', () => {
  expect(regionName('central-visayas')).toBe('Central Visayas');
  expect(regionName(null)).toBe('Not set');
  expect(regionName('atlantis')).toBe('Not set');
});
