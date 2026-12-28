import { useEffect, useRef, useState } from 'react';
import { EnvelopeSimpleIcon, PhoneIcon, TrashIcon, WhatsappLogoIcon, XIcon } from '@phosphor-icons/react';
import { Notice, STATUSES, TYPES, api, budget, dateTime, useApi } from './lib.jsx';

const FACTS = {
  audit: [
    ['Readiness score', (d) => `${d.readiness_score} out of 100, ${d.maturity_level.toLowerCase()}`],
    ['Role', (d) => d.role],
    ['Current system', (d) => d.current_system],
    ['Problems', (d) => d.problems.join(', ')],
    ['Data today', (d) => d.data_availability],
    ['How work runs', (d) => d.workflow_dependency],
    ['Employees', (d) => d.employees],
    ['Sites', (d) => d.sites],
    ['Timeline', (d) => d.timeline],
    ['Priority', (d) => d.priority],
    ['Budget', (d) => budget(d.budget)],
    ['Decision stage', (d) => d.decision_stage],
  ],
  blueprint: [
    ['Needs', (d) => d.requirement_type],
    ['Current system', (d) => d.current_system],
    ['Modules', (d) => d.modules.join(', ')],
    ['Platforms', (d) => d.platforms.join(', ')],
    ['Biggest problem', (d) => d.problem],
    ['Employees', (d) => d.employees],
    ['Sites', (d) => d.sites],
    ['Timeline', (d) => d.timeline],
    ['Integrations', (d) => d.integrations],
  ],
  contact: [['Message', (d) => d.message || 'No message']],
  demo: [
    ['Tools today', (d) => d.tools.join(', ') || 'Not chosen'],
    ['Biggest daily headache', (d) => d.headache || 'Not given'],
  ],
  partnership: [
    ['Audience', (d) => d.audience || 'Not given'],
    ['Idea', (d) => d.idea || 'Not given'],
  ],
  signup: [
    ['Wants to automate', (d) => d.interest || 'Not chosen'],
    ['Agreed to be contacted', (d) => (d.consent ? 'Yes' : 'No')],
    ['Times signed up', (d) => d.visits],
  ],
};
const TITLES = {
  audit: 'Audit answers',
  blueprint: 'Blueprint answers',
  contact: 'Contact request',
  signup: 'Popup signup',
  demo: 'Demo call request',
  partnership: 'Partnership enquiry',
};

function Facts({ kind, data }) {
  const rows = FACTS[kind].map(([label, get]) => [label, get(data)]).filter(([, value]) => value !== '' && value != null);
  return (
    <section>
      <h3>{TITLES[kind]}</h3>
      <dl className="facts">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Report({ report }) {
  return (
    <section>
      <h3>Report the visitor saw</h3>
      <p>{report.summary}</p>
      {report.roadmap && (
        <ol className="phases">
          {report.roadmap.map((phase) => (
            <li key={phase.phase}>
              <b>{phase.title}</b>
              <small>{[phase.phase, phase.duration].filter(Boolean).join(', ')}</small>
              {phase.detail}
            </li>
          ))}
        </ol>
      )}
      {report.nextAction && <p>{report.nextAction}</p>}
    </section>
  );
}

function Transcript({ messages }) {
  return (
    <section>
      <h3>Conversation with Sophia</h3>
      <ol className="transcript">
        {messages.map((m) => (
          <li key={m.id} className={`is-${m.role}`}>
            <p>{m.message}</p>
            <time>{dateTime(m.created_at)}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ContactLinks({ email, phone }) {
  const digits = (phone || '').replace(/\D/g, '');
  return (
    <div className="contact-links">
      {email && (
        <a className="btn btn--secondary" href={`mailto:${email}`}>
          <EnvelopeSimpleIcon size={18} aria-hidden="true" />
          {email}
        </a>
      )}
      {phone && (
        <>
          <a className="btn btn--secondary" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
            <PhoneIcon size={18} aria-hidden="true" />
            {phone}
          </a>
          <a className="btn btn--secondary" href={`https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`} target="_blank" rel="noopener noreferrer">
            <WhatsappLogoIcon size={18} aria-hidden="true" />
            WhatsApp
          </a>
        </>
      )}
    </div>
  );
}

function LeadForm({ lead, onSaved }) {
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes);
  const [message, setMessage] = useState(null);
  const save = async (changes, text) => {
    setMessage(null);
    try {
      await api(`leads/${lead.id}`, { method: 'PATCH', body: changes });
      setMessage({ tone: 'ok', text });
      onSaved();
    } catch (error) {
      setMessage({ tone: 'error', text: error.message });
    }
  };
  return (
    <section className="lead-form">
      <div className="status-row" role="group" aria-label="Status">
        {Object.entries(STATUSES).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            className={`status-btn status-btn--${value}`}
            onClick={() => {
              setStatus(value);
              save({ status: value }, `Status saved as ${label.toLowerCase()}.`);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="field">
        <span className="field__label">Notes</span>
        <textarea
          className="input textarea"
          rows={3}
          maxLength={5000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Only admins can see these"
        />
      </label>
      <button type="button" className="btn btn--primary" onClick={() => save({ notes }, 'Notes saved.')} disabled={notes === lead.notes}>
        Save notes
      </button>
      <Notice tone={message?.tone}>{message?.text}</Notice>
    </section>
  );
}

// Side panel for one lead, or for a conversation that never became a lead.
export default function Detail({ target, onClose, onChanged, openLead }) {
  const path = target.lead ? `leads/${target.lead}` : `chats/${encodeURIComponent(target.chat)}`;
  const { data, error } = useApi(path);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState('');
  const panel = useRef(null);

  useEffect(() => {
    const before = document.activeElement;
    panel.current.showModal();
    return () => before?.focus?.();
  }, []);
  useEffect(() => setConfirming(false), [path]);

  async function remove() {
    try {
      await api(path, { method: 'DELETE' });
      onChanged();
      onClose();
    } catch (err) {
      setProblem(err.message);
    }
  }

  const person = data?.lead || data?.session;
  const chat = data?.chat || (data?.messages ? data : null);
  return (
    <dialog ref={panel} className="drawer" aria-label="Details" onClose={onClose} onClick={(e) => e.target === panel.current && panel.current.close()}>
      <div className="drawer__inner">
        <button type="button" className="icon-btn drawer__close" onClick={() => panel.current.close()} aria-label="Close details">
          <XIcon size={20} weight="bold" />
        </button>
        <Notice>{error || problem}</Notice>
        {!data && !error && <p className="loading">Loading</p>}
        {person && (
          <>
            <header>
              <h2>{person.name || person.company || person.email || person.phone || 'Unfinished chat'}</h2>
              <p>
                {[
                  person.name && person.company,
                  person.industry,
                  data.lead ? `${TYPES[data.lead.lead_type]}` : 'Left before sharing contact details',
                  dateTime(person.created_at),
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
              <ContactLinks email={person.email} phone={person.phone} />
            </header>
            {data.lead && <LeadForm key={data.lead.id} lead={data.lead} onSaved={onChanged} />}
            {['demo', 'partnership', 'audit', 'blueprint', 'contact', 'signup'].map((kind) => data[kind] && <Facts key={kind} kind={kind} data={data[kind]} />)}
            {(data.audit || data.blueprint) && <Report report={(data.audit || data.blueprint).report} />}
            {chat && <Transcript messages={chat.messages} />}
            {data.related?.length > 0 && (
              <section>
                <h3>Also from this person</h3>
                <ul className="related">
                  {data.related.map((item) => (
                    <li key={item.id}>
                      <button type="button" className="text-btn" onClick={() => openLead(item.id)}>
                        {TYPES[item.lead_type]}, {dateTime(item.created_at)}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <footer className="drawer__foot">
              {confirming ? (
                <>
                  <p>This deletes the {data.lead ? 'lead and all its answers' : 'conversation'} from the database. It cannot be undone.</p>
                  <button type="button" className="btn btn--danger" onClick={remove}>
                    Delete for good
                  </button>
                  <button type="button" className="btn btn--secondary" onClick={() => setConfirming(false)}>
                    Keep it
                  </button>
                </>
              ) : (
                <button type="button" className="text-btn text-btn--danger" onClick={() => setConfirming(true)}>
                  <TrashIcon size={18} aria-hidden="true" />
                  Delete {data.lead ? 'lead' : 'conversation'}
                </button>
              )}
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
