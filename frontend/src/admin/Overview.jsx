import { useState } from 'react';
import { Notice, STATUSES, Status, TYPES, dateTime, useApi } from './lib.jsx';

const day = (value, options = { day: 'numeric', month: 'short' }) => new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', options);

function Daily({ rows }) {
  const [active, setActive] = useState(null);
  const top = Math.max(4, ...rows.map((row) => row.count));
  const shown = rows[active ?? rows.length - 1];
  return (
    <section className="card card--wide">
      <header className="card__head">
        <h2>New leads, last 30 days</h2>
        <p aria-live="polite">
          {day(shown.day)}: <b>{shown.count}</b> {shown.count === 1 ? 'lead' : 'leads'}
        </p>
      </header>
      <div className="daily" onMouseLeave={() => setActive(null)}>
        <div className="daily__grid" aria-hidden="true">
          <span>{top}</span>
          <span>{Math.round(top / 2)}</span>
          <span>0</span>
        </div>
        <div className="daily__bars" role="img" aria-label={`Leads per day. Total ${rows.reduce((sum, row) => sum + row.count, 0)} in 30 days.`}>
          {rows.map((row, i) => (
            <span key={row.day} className={i === active ? 'is-active' : ''} onMouseEnter={() => setActive(i)}>
              <i style={{ height: `${(row.count / top) * 100}%` }} />
            </span>
          ))}
        </div>
        <div className="daily__axis" aria-hidden="true">
          <span>{day(rows[0].day)}</span>
          <span>{day(rows[15].day)}</span>
          <span>Today</span>
        </div>
      </div>
    </section>
  );
}

function Breakdown({ title, rows, labels = {}, onPick }) {
  const top = Math.max(1, ...rows.map((row) => row.count));
  return (
    <section className="card">
      <h2>{title}</h2>
      {rows.length ? (
        <ul className="breakdown">
          {rows.map((row) => (
            <li key={row.label}>
              <button type="button" onClick={() => onPick(row.label)}>
                <span>{labels[row.label] || row.label}</span>
                <b>{row.count}</b>
                <i style={{ width: `${(row.count / top) * 100}%` }} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">Nothing yet.</p>
      )}
    </section>
  );
}

export default function Overview({ go, openLead }) {
  const { data, error } = useApi('overview');
  if (error) return <Notice>{error}</Notice>;
  if (!data) return <p className="loading">Loading</p>;
  const { totals, chats, audits } = data;
  const change = totals.week - totals.previous_week;
  const tiles = [
    ['All leads', totals.leads, `${totals.new} not contacted yet`, () => go('leads')],
    [
      'This week',
      totals.week,
      change === 0 ? 'Same as the week before' : `${Math.abs(change)} ${change > 0 ? 'more' : 'fewer'} than the week before`,
      () => go('leads'),
    ],
    ['Sophia chats', chats.total, `${chats.completed} finished with contact details`, () => go('chats')],
    ['Average audit score', audits.average ?? 'None', `${audits.total} ${audits.total === 1 ? 'audit' : 'audits'} completed`, () => go('audits')],
  ];
  return (
    <>
      <h1>Overview</h1>
      <ul className="tiles">
        {tiles.map(([label, value, note, onClick]) => (
          <li key={label}>
            <button type="button" onClick={onClick}>
              <span>{label}</span>
              <b>{value}</b>
              <small>{note}</small>
            </button>
          </li>
        ))}
      </ul>
      <Daily rows={data.daily} />
      <div className="cards">
        <Breakdown title="Where leads come from" rows={data.byType} labels={TYPES} onPick={(value) => go('leads', { lead_type: value })} />
        <Breakdown title="Industry" rows={data.byIndustry} onPick={(value) => go('leads', { industry: value })} />
        <Breakdown title="Status" rows={data.byStatus} labels={STATUSES} onPick={(value) => go('leads', { status: value })} />
      </div>
      <section className="card card--wide">
        <h2>Latest leads</h2>
        {data.latest.length ? (
          <ul className="latest">
            {data.latest.map((lead) => (
              <li key={lead.id}>
                <button type="button" onClick={() => openLead(lead.id)}>
                  <span>
                    <b>{lead.name || lead.company || lead.email || lead.phone}</b>
                    <small>{[lead.name, lead.company, lead.email, lead.phone].filter(Boolean).slice(1, 3).join(', ')}</small>
                  </span>
                  <span>{TYPES[lead.lead_type]}</span>
                  <Status value={lead.status} />
                  <time>{dateTime(lead.created_at)}</time>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">No leads yet. They appear here as soon as someone uses a form, the popup or Sophia on the website.</p>
        )}
      </section>
    </>
  );
}
