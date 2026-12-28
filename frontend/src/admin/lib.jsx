import { useCallback, useEffect, useState } from 'react';

export class SignedOut extends Error {}

/** Calls /api/admin/... and returns the JSON, or throws an Error with a readable message. */
export async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api/admin/${path}`, {
      method,
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('The server is not reachable. Check that it is running, then try again.');
  }
  const data = await response.json().catch(() => null);
  if (response.status === 401 && path !== 'login') {
    window.dispatchEvent(new Event('admin-signed-out'));
    throw new SignedOut('Sign in to continue.');
  }
  if (!response.ok || !data?.ok) throw new Error(data?.error || `The server returned an error (${response.status}).`);
  return data;
}

/** Loads a path and reloads it when the path changes. */
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, loading: true, error: '' }));
    api(path)
      .then((data) => !cancelled && setState({ data, error: '', loading: false }))
      .catch((error) => !cancelled && setState((current) => ({ ...current, error: error.message, loading: false })));
    return () => {
      cancelled = true;
    };
  }, [path, version]);
  return { ...state, reload: useCallback(() => setVersion((n) => n + 1), []) };
}

export const TYPES = {
  erp_audit: 'ERP audit',
  erp_blueprint: 'Blueprint',
  chat: 'Sophia chat',
  contact: 'Contact form',
  popup: 'Popup',
  demo: 'Demo call',
  partnership: 'Partnership',
};
export const STATUSES = { new: 'New', contacted: 'Contacted', qualified: 'Qualified', won: 'Won', lost: 'Lost' };

// Stored budget values, shown as plain figures.
const BUDGETS = {
  'Under ₹5 lakh': 'Under ₹5,00,000',
  '₹5-15 lakh': '₹5,00,000 to ₹15,00,000',
  '₹15-50 lakh': '₹15,00,000 to ₹50,00,000',
  '₹50 lakh+': '₹50,00,000 or more',
};
export const budget = (value) => BUDGETS[value] || value;

export function dateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export const Status = ({ value }) => <span className={`status status--${value}`}>{STATUSES[value] || value}</span>;

export function Notice({ children, tone = 'error' }) {
  return children ? (
    <p className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  ) : null;
}
