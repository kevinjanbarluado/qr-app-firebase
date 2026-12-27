import { AGE_GROUPS } from '../shared/age';
import { GENDERS } from '../shared/profile';
import { REGIONS } from '../shared/regions';
import { Select } from './Select';
import type { Filters as Values } from './stats';

const REGION_OPTIONS = [
  { code: 'all', label: 'All regions' },
  ...REGIONS.map(({ code, name }) => ({ code, label: name })),
  { code: 'unset', label: 'Not set' },
] as const;
const AGE_OPTIONS = [{ code: 'all', label: 'All ages' }, ...AGE_GROUPS, { code: 'unset', label: 'Not set' }] as const;
const GENDER_OPTIONS = [{ code: 'all', label: 'All genders' }, ...GENDERS, { code: 'unset', label: 'Not set' }] as const;

type Props = { values: Values; onChange: (values: Values) => void; showRegion: boolean };

export function Filters({ values, onChange, showRegion }: Props) {
  return (
    <>
      {showRegion && <Select label="Region" value={values.region} options={REGION_OPTIONS} onChange={(region) => onChange({ ...values, region })} />}
      <Select label="Age group" value={values.age} options={AGE_OPTIONS} onChange={(age) => onChange({ ...values, age })} />
      <Select label="Gender" value={values.gender} options={GENDER_OPTIONS} onChange={(gender) => onChange({ ...values, gender })} />
    </>
  );
}
