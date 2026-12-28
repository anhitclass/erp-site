import { useEffect, useState } from 'react';
import { CaretLeftIcon, CaretRightIcon, DownloadSimpleIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Notice, STATUSES, Status, TYPES, budget, dateTime, useApi } from './lib.jsx';

const who = {
  label: 'Contact',
  cell: (r) => {
    const [first, ...rest] = [r.name, r.company, r.email, r.phone].filter(Boolean);
    return (
      <span className="who">
        <b>{first || 'Not given yet'}</b>
        <small>{rest.join(', ')}</small>
      </span>
    );
  },
};
const list = (values) => (values?.length ? values.join(', ') : '');
const status = { label: 'Status', cell: (r) => <Status value={r.status} /> };
const created = { label: 'Received', cell: (r) => <time>{dateTime(r.created_at)}</time>, narrow: true };
const statusFilter = { key: 'status', label: 'Any status', options: STATUSES };

export const LISTS = {
  leads: {
    title: 'All leads',
    empty: 'No leads match.',
    columns: [who, { label: 'Came from', cell: (r) => TYPES[r.lead_type] }, { label: 'Industry', cell: (r) => r.industry }, status, created],
    filters: [{ key: 'lead_type', label: 'All sources', options: TYPES }, statusFilter],
  },
  chats: {
    title: 'Sophia chats',
    empty: 'No conversations match.',
    columns: [
      who,
      { label: 'Needs', cell: (r) => r.requirement_type },
      { label: 'Industry', cell: (r) => r.industry },
      { label: 'Problem', cell: (r) => r.problem, wide: true },
      { label: 'Messages', cell: (r) => r.messages },
      {
        label: 'Progress',
        cell: (r) => <span className={`status ${r.completed ? 'status--won' : 'status--open'}`}>{r.completed ? 'Finished' : 'Left early'}</span>,
      },
      { label: 'Last message', cell: (r) => <time>{dateTime(r.updated_at)}</time>, narrow: true },
    ],
    filters: [{ key: 'completed', label: 'All chats', options: { true: 'Finished', false: 'Left early' } }],
  },
  audits: {
    title: 'ERP audits',
    empty: 'No audits match.',
    columns: [
      who,
      { label: 'Score', cell: (r) => <b className="score-cell">{r.readiness_score}</b> },
      { label: 'Industry', cell: (r) => r.industry },
      { label: 'Problems', cell: (r) => list(r.problems), wide: true },
      { label: 'Timeline', cell: (r) => r.timeline },
      { label: 'Budget', cell: (r) => budget(r.budget) },
      status,
      created,
    ],
    filters: [statusFilter],
  },
  blueprints: {
    title: 'ERP blueprints',
    empty: 'No blueprints match.',
    columns: [
      who,
      { label: 'Needs', cell: (r) => r.requirement_type },
      { label: 'Modules', cell: (r) => list(r.modules), wide: true },
      { label: 'Platforms', cell: (r) => list(r.platforms) },
      { label: 'Timeline', cell: (r) => r.timeline },
      status,
      created,
    ],
    filters: [statusFilter],
  },
  demos: {
    title: 'Demo call requests',
    empty: 'No requests match.',
    columns: [
      who,
      { label: 'Industry', cell: (r) => r.industry },
      { label: 'Tools today', cell: (r) => list(r.tools) },
      { label: 'Biggest headache', cell: (r) => r.headache, wide: true },
      status,
      created,
    ],
    filters: [statusFilter],
  },
  partnerships: {
    title: 'Partnership enquiries',
    empty: 'No enquiries match.',
    columns: [who, { label: 'Audience', cell: (r) => r.audience }, { label: 'Idea', cell: (r) => r.idea, wide: true }, status, created],
    filters: [statusFilter],
  },
  contacts: {
    title: 'Contact requests',
    empty: 'No requests match.',
    columns: [who, { label: 'Industry', cell: (r) => r.industry }, { label: 'Message', cell: (r) => r.message, wide: true }, status, created],
    filters: [statusFilter],
  },
  signups: {
    title: 'Popup signups',
    empty: 'No signups match.',
    columns: [
      { label: 'Email', cell: (r) => <b>{r.email || 'Not given'}</b> },
      { label: 'Phone', cell: (r) => r.phone },
      { label: 'Wants to automate', cell: (r) => r.interest },
      { label: 'Times signed up', cell: (r) => r.visits },
      status,
      created,
    ],
    filters: [statusFilter],
  },
  events: {
    title: 'Automation demo runs',
    empty: 'No runs match.',
    columns: [
      { label: 'Run', cell: (r) => r.id },
      { label: 'When', cell: (r) => r.payload?.trigger || r.event_name },
      { label: 'Check', cell: (r) => r.payload?.condition, wide: true },
      { label: 'Then', cell: (r) => r.payload?.action },
      created,
    ],
    filters: [],
  },
  activity: {
    title: 'Admin activity',
    empty: 'No activity matches.',
    columns: [
      { label: 'Admin', cell: (r) => <b>{r.username}</b> },
      { label: 'Action', cell: (r) => r.action },
      { label: 'Detail', cell: (r) => r.detail, wide: true },
      { ...created, label: 'Time' },
    ],
    filters: [],
  },
};

export function Pager({ page, size, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / size));
  return (
    <div className="pager">
      <span>{total ? `${(page - 1) * size + 1} to ${Math.min(total, page * size)} of ${total}` : '0 records'}</span>
      <button type="button" className="icon-btn" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <CaretLeftIcon size={18} weight="bold" />
      </button>
      <button type="button" className="icon-btn" aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        <CaretRightIcon size={18} weight="bold" />
      </button>
    </div>
  );
}

export default function Records({ kind, initial, openLead, openChat, version }) {
  const spec = LISTS[kind];
  const [filters, setFilters] = useState(initial || {});
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  // Search while typing, after a short pause.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const query = new URLSearchParams(Object.entries({ ...filters, q }).filter(([, value]) => value));
  const { data, error, loading } = useApi(`list/${kind}?${query}${query.size ? '&' : ''}page=${page}&size=25&v=${version}`);
  const open = (row) => {
    if (row.lead_id) openLead(row.lead_id);
    else if (kind === 'chats') openChat(row.session_id);
  };
  const clickable = !['events', 'activity'].includes(kind);

  return (
    <>
      <header className="page-head">
        <h1>{spec.title}</h1>
        <a className="btn btn--secondary" href={`/api/admin/export/${kind}.csv?${query}`} download>
          <DownloadSimpleIcon size={18} weight="bold" aria-hidden="true" />
          Export CSV
        </a>
      </header>
      <div className="toolbar">
        <label className="search">
          <MagnifyingGlassIcon size={18} weight="bold" aria-hidden="true" />
          <span className="sr-only">Search {spec.title.toLowerCase()}</span>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search" />
        </label>
        {spec.filters.map(({ key, label, options }) => (
          <select
            key={key}
            className="select"
            aria-label={label}
            value={filters[key] || ''}
            onChange={(e) => {
              setFilters({ ...filters, [key]: e.target.value });
              setPage(1);
            }}
          >
            <option value="">{label}</option>
            {Object.entries(options).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        ))}
        {filters.industry && (
          <button type="button" className="chip" onClick={() => setFilters({ ...filters, industry: '' })}>
            {filters.industry}, remove
          </button>
        )}
      </div>
      <Notice>{error}</Notice>
      <div className={`table-card${loading ? ' is-loading' : ''}`}>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {spec.columns.map((column) => (
                  <th key={column.label} scope="col">
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.rows.map((row) => (
                <tr
                  key={row.id}
                  className={clickable ? 'is-clickable' : ''}
                  tabIndex={clickable ? 0 : undefined}
                  onClick={clickable ? () => open(row) : undefined}
                  onKeyDown={clickable ? (e) => e.key === 'Enter' && open(row) : undefined}
                >
                  {spec.columns.map((column) => (
                    <td key={column.label} data-label={column.label} className={column.wide ? 'is-wide' : column.narrow ? 'is-date' : ''}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && !data.rows.length && (
          <p className="empty">{data.total === 0 && !query.size ? 'Nothing here yet. New entries appear as visitors use the website.' : spec.empty}</p>
        )}
        {data && <Pager page={page} size={25} total={data.total} onPage={setPage} />}
      </div>
    </>
  );
}
