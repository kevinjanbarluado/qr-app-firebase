type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly { code: T; label: string }[];
  onChange: (value: T) => void;
};

export function Select<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
