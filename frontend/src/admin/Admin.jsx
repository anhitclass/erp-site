import { useEffect, useState } from 'react';
import {
  CalendarCheckIcon,
  ChartBarIcon,
  ChatsCircleIcon,
  ClipboardTextIcon,
  ClockCounterClockwiseIcon,
  DatabaseIcon,
  EnvelopeSimpleIcon,
  GearSixIcon,
  HandshakeIcon,
  LightningIcon,
  ListIcon,
  MegaphoneSimpleIcon,
  SignOutIcon,
  TreeStructureIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react';
import Logo from '../components/Logo.jsx';
import { TextField } from '../components/form.jsx';
import Detail from './Detail.jsx';
import Overview from './Overview.jsx';
import Records, { LISTS } from './Records.jsx';
import Settings from './Settings.jsx';
import Tables from './Tables.jsx';
import { Notice, api } from './lib.jsx';

const MENU = [
  ['overview', 'Overview', ChartBarIcon],
  ['leads', 'All leads', UsersThreeIcon],
  ['demos', 'Demo calls', CalendarCheckIcon],
  ['partnerships', 'Partnerships', HandshakeIcon],
  ['chats', 'Sophia chats', ChatsCircleIcon],
  ['audits', 'ERP audits', ClipboardTextIcon],
  ['blueprints', 'Blueprints', TreeStructureIcon],
  ['contacts', 'Contact requests', EnvelopeSimpleIcon],
  ['signups', 'Popup signups', MegaphoneSimpleIcon],
  ['events', 'Automation runs', LightningIcon],
  ['tables', 'Database tables', DatabaseIcon],
  ['activity', 'Admin activity', ClockCounterClockwiseIcon],
  ['settings', 'Settings', GearSixIcon],
];
const pageFromHash = () => {
  const page = window.location.hash.slice(1);
  return MENU.some(([id]) => id === page) ? page : 'overview';
};

function SignIn({ onDone }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      onDone((await api('login', { method: 'POST', body: form })).username);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <main className="sign-in">
      <form onSubmit={submit}>
        <Logo />
        <h1>Admin sign in</h1>
        <TextField label="Username" autoComplete="username" value={form.username} onChange={(v) => setForm({ ...form, username: v })} required autoFocus />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={(v) => setForm({ ...form, password: v })}
          required
        />
        <Notice>{error}</Notice>
        <button type="submit" className="btn btn--primary btn--lg" disabled={busy}>
          {busy ? 'Signing in' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}

export default function Admin() {
  const [user, setUser] = useState(undefined); // undefined while checking, null when signed out
  const [page, setPage] = useState(pageFromHash);
  const [filters, setFilters] = useState({});
  const [target, setTarget] = useState(null);
  const [version, setVersion] = useState(0);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const signedOut = () => {
      setUser(null);
      setTarget(null);
    };
    const onHash = () => {
      setPage(pageFromHash());
      setMenu(false);
    };
    window.addEventListener('admin-signed-out', signedOut);
    window.addEventListener('hashchange', onHash);
    api('me')
      .then((data) => setUser(data.username))
      .catch(signedOut);
    return () => {
      window.removeEventListener('admin-signed-out', signedOut);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  if (user === undefined) return <p className="loading loading--page">Loading</p>;
  if (user === null) return <SignIn onDone={setUser} />;

  const go = (next, nextFilters = {}) => {
    setFilters(nextFilters);
    window.location.hash = next;
  };
  const openLead = (id) => setTarget({ lead: id });
  return (
    <div className="admin">
      <aside className={`side${menu ? ' is-open' : ''}`}>
        <div className="side__top">
          <a href="/" aria-label="Open the website">
            <Logo />
          </a>
          <button type="button" className="icon-btn side__toggle" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}>
            <ListIcon size={22} weight="bold" />
          </button>
        </div>
        <nav aria-label="Admin">
          {MENU.map(([id, label, Icon]) => (
            <a key={id} href={`#${id}`} aria-current={page === id ? 'page' : undefined} onClick={() => setFilters({})}>
              <Icon size={21} weight={page === id ? 'fill' : 'regular'} aria-hidden="true" />
              {label}
            </a>
          ))}
        </nav>
        <div className="side__user">
          <span>{user}</span>
          <button type="button" onClick={() => api('logout', { method: 'POST' }).finally(() => setUser(null))}>
            <SignOutIcon size={19} aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>
      <main className="main">
        {page === 'overview' && <Overview key={version} go={go} openLead={openLead} />}
        {LISTS[page] && (
          <Records
            key={`${page}-${JSON.stringify(filters)}`}
            kind={page}
            initial={filters}
            version={version}
            openLead={openLead}
            openChat={(id) => setTarget({ chat: id })}
          />
        )}
        {page === 'tables' && <Tables />}
        {page === 'settings' && <Settings me={user} />}
      </main>
      {target && <Detail target={target} openLead={openLead} onClose={() => setTarget(null)} onChanged={() => setVersion((n) => n + 1)} />}
    </div>
  );
}
