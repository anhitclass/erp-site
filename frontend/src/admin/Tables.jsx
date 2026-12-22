import { useState } from 'react';
import { TableIcon } from '@phosphor-icons/react';
import { Notice, dateTime, useApi } from './lib.jsx';
import { Pager } from './Records.jsx';

function show(name, value) {
  if (value === null || value === '') return <span className="nil">empty</span>;
  if (typeof value === 'boolean') return value ? 'yes' : 'no';
  if (/_at$/.test(name)) return dateTime(value);
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function Table({ name }) {
  const [page, setPage] = useState(1);
  const { data, error, loading } = useApi(`tables/${name}?page=${page}&size=25`);
  return (
    <>
      <Notice>{error}</Notice>
      {data && (
        <div className={`table-card${loading ? ' is-loading' : ''}`}>
          <div className="table-scroll">
            <table className="raw">
              <thead>
                <tr>
                  {data.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row, i) => (
                  <tr key={row.id ?? i}>
                    {data.columns.map((column) => (
                      <td key={column}>
                        <div>{show(column, row[column])}</div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!data.rows.length && <p className="empty">This table has no rows yet.</p>}
          <Pager page={page} size={25} total={data.total} onPage={setPage} />
        </div>
      )}
    </>
  );
}

export default function Tables() {
  const { data, error } = useApi('tables');
  const [name, setName] = useState('leads');
  return (
    <>
      <h1>Database tables</h1>
      <p className="page-intro">The rows exactly as they are stored. Your database viewer shows the same tables.</p>
      <Notice>{error}</Notice>
      <div className="table-picker" role="group" aria-label="Table">
        {data?.tables.map((table) => (
          <button key={table.name} type="button" aria-pressed={table.name === name} onClick={() => setName(table.name)}>
            <TableIcon size={18} weight={table.name === name ? 'fill' : 'regular'} aria-hidden="true" />
            {table.name}
            <b>{table.rows}</b>
          </button>
        ))}
      </div>
      <Table key={name} name={name} />
    </>
  );
}
