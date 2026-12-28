import { useEffect, useRef, useState } from 'react';
import { CheckCircleIcon, CircleNotchIcon, XIcon } from '@phosphor-icons/react';
import { popup } from '../content.jsx';
import { isEmail, postJSON, utmSource } from '../lib/api.js';
import { isSophiaOpen } from '../site/sophia.js';
import { FormError, TextField } from './form.jsx';

const KEY = 'erp_ai_popup';
const WAIT_DAYS = 7; // after closing without signing up

function dismissed() {
  try {
    return Number(window.localStorage.getItem(KEY) || 0) > Date.now();
  } catch {
    return false;
  }
}

function dismiss(days) {
  try {
    window.localStorage.setItem(KEY, String(Date.now() + days * 86400000));
  } catch {
    // Storage is blocked: the popup may show again on the next visit.
  }
}

// Welcome popup. Heading, text, delay and on/off are set in the admin panel (Settings).
export default function Popup() {
  const ref = useRef(null);
  const [config, setConfig] = useState(null);
  const [form, setForm] = useState({ email: '', phone: '', interest: '', consent: false });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (dismissed()) return undefined;
    let timer;
    let cancelled = false;
    fetch('/api/site-config')
      .then((response) => response.json())
      .then((data) => {
        if (cancelled || !data.popup?.enabled) return;
        setConfig(data.popup);
        timer = window.setTimeout(() => {
          // Never interrupt a conversation or someone who is already typing in a form.
          const typing = document.activeElement?.matches('input, textarea, select');
          if (!isSophiaOpen() && !typing && ref.current && !ref.current.open) ref.current.showModal();
        }, data.popup.delaySeconds * 1000);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  if (!config) return null;

  const update = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError('');
  };

  async function submit(event) {
    event.preventDefault();
    const email = form.email.trim();
    const phone = form.phone.trim();
    if (!email && !phone) return setError('Enter your email or your WhatsApp number.');
    if (email && !isEmail(email)) return setError('Enter a valid email, such as name@company.com.');
    if (phone && (phone.replace(/\D/g, '').length < 8 || /[^\d\s().+-]/.test(phone)))
      return setError('Enter a valid number with country code, such as +91 98765 43210.');
    if (!form.consent) return setError('Tick the box so we can contact you.');
    setSending(true);
    try {
      const utm = utmSource();
      await postJSON('/api/popup', { email, phone, interest: form.interest, consent: true, source: utm ? `Website popup, ${utm}` : 'Website popup' });
      dismiss(3650);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
    return undefined;
  }

  const close = () => ref.current.close();

  return (
    <dialog
      ref={ref}
      className="popup"
      aria-labelledby="popup-title"
      onClose={() => !sent && dismiss(WAIT_DAYS)}
      onClick={(event) => event.target === ref.current && close()}
    >
      <div className="popup__inner">
        <button type="button" className="popup__close" onClick={close} aria-label="Close">
          <XIcon size={20} weight="bold" aria-hidden="true" />
        </button>
        <div className="popup__art" aria-hidden="true">
          <img src="/assets/sophia.webp" alt="" width="690" height="690" />
        </div>
        {sent ? (
          <div className="popup__body popup__done" role="status">
            <CheckCircleIcon size={44} weight="duotone" aria-hidden="true" />
            <h2 id="popup-title">Thank you, we have it</h2>
            <p>Our ERP team will contact you with ideas for your business.</p>
            <button type="button" className="btn dark" onClick={close}>
              Continue to the website
            </button>
          </div>
        ) : (
          <form className="popup__body" onSubmit={submit} noValidate>
            <h2 id="popup-title">{config.title}</h2>
            <p>{config.text}</p>
            <fieldset className="popup__interests">
              <legend>What takes the most time today?</legend>
              {popup.interests.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip"
                  aria-pressed={form.interest === item}
                  onClick={() => update('interest')(form.interest === item ? '' : item)}
                >
                  {item}
                </button>
              ))}
            </fieldset>
            <div className="field-grid">
              <TextField
                label="Email"
                type="email"
                value={form.email}
                onChange={update('email')}
                autoComplete="email"
                placeholder="name@company.com"
                maxLength={254}
              />
              <TextField
                label="WhatsApp number"
                type="tel"
                value={form.phone}
                onChange={update('phone')}
                autoComplete="tel"
                placeholder="+91 98765 43210"
                maxLength={40}
              />
            </div>
            <label className="consent">
              <input type="checkbox" checked={form.consent} onChange={(event) => update('consent')(event.target.checked)} />
              <span>{popup.consent}</span>
            </label>
            <FormError>{error}</FormError>
            <div className="popup__foot">
              <button type="submit" className="btn dark" disabled={sending}>
                {sending && <CircleNotchIcon className="spin" size={18} weight="bold" aria-hidden="true" />}
                Send me ideas
              </button>
              <button type="button" className="text-btn" onClick={close}>
                Not now
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
