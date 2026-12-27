/** The 18 regions of the Philippines, north to south. Keep in step with firestore.rules. */
export const REGIONS = [
  { code: 'ilocos', name: 'Ilocos Region' },
  { code: 'cordillera', name: 'Cordillera' },
  { code: 'cagayan-valley', name: 'Cagayan Valley' },
  { code: 'central-luzon', name: 'Central Luzon' },
  { code: 'metro-manila', name: 'Metro Manila' },
  { code: 'calabarzon', name: 'Calabarzon' },
  { code: 'mimaropa', name: 'Mimaropa' },
  { code: 'bicol', name: 'Bicol Region' },
  { code: 'western-visayas', name: 'Western Visayas' },
  { code: 'negros-island', name: 'Negros Island Region' },
  { code: 'central-visayas', name: 'Central Visayas' },
  { code: 'eastern-visayas', name: 'Eastern Visayas' },
  { code: 'zamboanga-peninsula', name: 'Zamboanga Peninsula' },
  { code: 'northern-mindanao', name: 'Northern Mindanao' },
  { code: 'davao', name: 'Davao Region' },
  { code: 'soccsksargen', name: 'Soccsksargen' },
  { code: 'caraga', name: 'Caraga' },
  { code: 'bangsamoro', name: 'Bangsamoro' },
] as const;

export type RegionCode = (typeof REGIONS)[number]['code'];

export const isRegion = (value: unknown): value is RegionCode => REGIONS.some(({ code }) => code === value);

export const regionName = (code: string | null) => REGIONS.find((region) => region.code === code)?.name ?? 'Not set';
