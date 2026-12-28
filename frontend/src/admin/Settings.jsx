import { useEffect, useState } from 'react';
import { TextArea, TextField } from '../components/form.jsx';
import { Notice, api, dateTime, useApi } from './lib.jsx';

function useSave() {
  const [state, setState] = useState(null);
  const run = async (work, done) => {
    setState(null);
    try {
      await work();
      setState({ tone: 'ok', text: done });
      return true;
    } catch (error) {
      setState({ tone: 'error', text: error.message });
      return false;
    }
  };
  return [state, run];
}

function PopupForm({ initial }) {
  const [form, setForm] = useState(initial);
  const [state, run] = useSave();
  const set = (key) => (value) => setForm({ ...form, [key]: value });
  return (
    <form
      className="card form-card"
      onSubmit={(e) => {
        e.preventDefault();
        run(
          () => api('settings/popup', { method: 'PUT', body: { ...form, delaySeconds: Number(form.delaySeconds) } }),
          'Popup saved. The website uses it from the next visit.',
        );
      }}
    >
      <h2>Welcome popup</h2>
      <label className="consent">
        <input type="checkbox" checked={form.enabled} onChange={(e) => set('enabled')(e.target.checked)} />
        <span>Show the popup to new visitors</span>
      </label>
      <TextField label="Heading" value={form.title} onChange={set('title')} maxLength={90} />
      <TextArea label="Text" value={form.text} onChange={set('text')} rows={2} maxLength={240} />
      <TextField label="Seconds before it opens" type="number" min={0} max={120} value={form.delaySeconds} onChange={set('delaySeconds')} />
      <button type="submit" className="btn btn--primary">
        Save popup
      </button>
      <Notice tone={state?.tone}>{state?.text}</Notice>
    </form>
  );
}

function PasswordForm() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
  const [state, run] = useSave();
  return (
    <form
      className="card form-card"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await run(() => api('password', { method: 'POST', body: form }), 'Password changed. Other devices were signed out.'))
          setForm({ currentPassword: '', newPassword: '' });
      }}
    >
      <h2>Your password</h2>
      <TextField
        label="Current password"
        type="password"
        autoComplete="current-password"
        value={form.currentPassword}
        onChange={(v) => setForm({ ...form, currentPassword: v })}
      />
      <TextField
        label="New password, at least 10 characters"
        type="password"
        autoComplete="new-password"
        value={form.newPassword}
        onChange={(v) => setForm({ ...form, newPassword: v })}
      />
      <button type="submit" className="btn btn--primary">
        Change password
      </button>
      <Notice tone={state?.tone}>{state?.text}</Notice>
    </form>
  );
}

function Users({ users, me, reload }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [removing, setRemoving] = useState(null);
  const [state, run] = useSave();
  return (
    <section className="card form-card">
      <h2>Admin users</h2>
      <ul className="users">
        {users.map((user) => (
          <li key={user.id}>
            <span>
              <b>{user.username}</b>
              <small>{user.last_login_at ? `Last sign in ${dateTime(user.last_login_at)}` : 'Has not signed in yet'}</small>
            </span>
            {user.username !== me &&
              (removing === user.id ? (
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={async () => {
                    await run(() => api(`users/${user.id}`, { method: 'DELETE' }), `${user.username} removed.`);
                    setRemoving(null);
                    reload();
                  }}
                >
                  Confirm removal
                </button>
              ) : (
                <button type="button" className="text-btn text-btn--danger" onClick={() => setRemoving(user.id)}>
                  Remove
                </button>
              ))}
          </li>
        ))}
      </ul>
      <form
        className="form-card__row"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run(() => api('users', { method: 'POST', body: form }), `${form.username} can now sign in.`)) {
            setForm({ username: '', password: '' });
            reload();
          }
        }}
      >
        <TextField label="New username" autoComplete="off" value={form.username} onChange={(v) => setForm({ ...form, username: v })} />
        <TextField label="Password" type="password" autoComplete="new-password" value={form.password} onChange={(v) => setForm({ ...form, password: v })} />
        <button type="submit" className="btn btn--secondary">
          Add admin
        </button>
      </form>
      <Notice tone={state?.tone}>{state?.text}</Notice>
    </section>
  );
}

export default function Settings({ me }) {
  const { data, error, reload } = useApi('settings');
  const [popup, setPopup] = useState(null);
  useEffect(() => {
    if (data) setPopup((current) => current || data.popup);
  }, [data]);
  return (
    <>
      <h1>Settings</h1>
      <Notice>{error}</Notice>
      {data && popup && (
        <div className="settings">
          <PopupForm initial={popup} />
          <div>
            <Users users={data.users} me={me} reload={reload} />
            <PasswordForm />
          </div>
        </div>
      )}
    </>
  );
}
