import { axisTop, type Bucket, type Row } from './stats';

const plural = (count: number, unit: string) => `${count.toLocaleString()} ${unit}${count === 1 ? '' : 's'}`;

/** Counts over time. Hover for each value; the same numbers are in the table below. */
export function Columns({ title, unit, buckets }: { title: string; unit: string; buckets: Bucket[] }) {
  const total = buckets.reduce((sum, { count }) => sum + count, 0);
  const top = axisTop(Math.max(...buckets.map(({ count }) => count)));

  return (
    <figure className="chart">
      <figcaption>
        <h2>{title}</h2>
        <p className="muted">{plural(total, unit)} in this period</p>
      </figcaption>
      <div className="columns" aria-hidden="true">
        <span className="gridline" style={{ bottom: '100%' }}>
          {top.toLocaleString()}
        </span>
        <span className="gridline" style={{ bottom: '50%' }}>
          {(top / 2).toLocaleString()}
        </span>
        {buckets.map(({ start, label, count }) => (
          <div key={+start} className="column">
            <i style={{ height: `${(count / top) * 100}%` }} />
            <span className="tooltip">
              <b>{plural(count, unit)}</b>
              {label}
            </span>
          </div>
        ))}
      </div>
      <p className="ends" aria-hidden="true">
        <span>{buckets[0].label}</span>
        <span>{buckets.at(-1)!.label}</span>
      </p>
      <details>
        <summary>Show as table</summary>
        <table>
          <tbody>
            {buckets.map(({ start, label, count }) => (
              <tr key={+start}>
                <th scope="row">{label}</th>
                <td>{count.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/** How members are spread across groups. It is a real table, with a bar in each row. */
export function BarTable({ title, total, rows }: { title: string; total: number; rows: Row[] }) {
  const max = Math.max(...rows.map(({ count }) => count), 1);

  return (
    <section className="chart">
      <h2>{title}</h2>
      <p className="muted">{plural(total, 'member')}</p>
      <table className="bars">
        <thead className="visually-hidden">
          <tr>
            <th scope="col">Group</th>
            <th scope="col">Members</th>
            <th scope="col">Share</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, count }) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td className="bar">
                <i style={{ width: `calc((100% - 3rem) * ${count / max})` }} />
                <span>{count.toLocaleString()}</span>
              </td>
              <td>{total ? Math.round((count / total) * 100) : 0}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
