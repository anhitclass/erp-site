// Small helpers for talking to the FastAPI backend.

export async function postJSON(url, body) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON responses fall through to the error below.
  }

  if (!response.ok || !data || data.ok === false) {
    throw new Error(data?.error || `The server returned an error (${response.status}). Please try again.`);
  }
  return data;
}

// Marketing source from ?utm_source=..., stored with each lead.
export function utmSource() {
  try {
    return new URLSearchParams(window.location.search).get('utm_source') || '';
  } catch {
    return '';
  }
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value) {
  return EMAIL_PATTERN.test(String(value || '').trim());
}
